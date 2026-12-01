"""Persistent, bounded provider health for discovery-only search.

Only repeated transport failures trigger a provider-wide circuit breaker.
An empty result for a narrow, subject-bound query does not prove that the
search index is unavailable to other entities. This memory controls *search
routing*, never a factual evidence decision.
"""

from __future__ import annotations

from typing import Any

FAILURE_THRESHOLD = 3


def available(health: dict[str, Any], provider: str, *, now: float) -> bool:
    record = health.get(provider) or {}
    # Older snapshots lack a circuit reason and could have been paused after
    # eight empty result-card responses. Do not perpetuate those false pauses.
    if record.get("circuit_reason") != "failure" and int(record.get("consecutive_failures") or 0) < FAILURE_THRESHOLD:
        return True
    return float(record.get("circuit_until_ts") or 0) <= now


def observe(
    health: dict[str, Any], provider: str, outcome: str, *, now: float,
) -> None:
    """Update one attempt after its actual response; never credit cache hits."""
    if outcome not in {"yield", "empty", "failure"}:
        raise ValueError("unsupported provider observation")
    item = health.setdefault(provider, {})
    item["attempts"] = max(0, int(item.get("attempts") or 0)) + 1
    item["last_attempt_ts"] = int(now)
    if outcome == "failure":
        misses = max(0, int(item.get("consecutive_failures") or 0)) + 1
        item["consecutive_failures"] = misses
        item["consecutive_empty"] = 0
        item["failures_total"] = max(0, int(item.get("failures_total") or 0)) + 1
        if misses >= FAILURE_THRESHOLD:
            # 15 minutes initially; exponential backoff capped at six hours.
            item["circuit_until_ts"] = int(now + min(21_600, 900 * 2 ** min(5, misses - FAILURE_THRESHOLD)))
            item["circuit_reason"] = "failure"
    elif outcome == "empty":
        empty = max(0, int(item.get("consecutive_empty") or 0)) + 1
        item["consecutive_empty"] = empty
        item["consecutive_failures"] = 0
        item["empty_total"] = max(0, int(item.get("empty_total") or 0)) + 1
        # A query may legitimately find no subject-matched URLs. Such an
        # outcome must not silence an entire index for other entities.
        item.pop("circuit_until_ts", None)
        item.pop("circuit_reason", None)
    else:
        item["consecutive_failures"] = 0
        item["consecutive_empty"] = 0
        item["yield_total"] = max(0, int(item.get("yield_total") or 0)) + 1
        item["last_yield_ts"] = int(now)
        item.pop("circuit_until_ts", None)
        item.pop("circuit_reason", None)


def public_summary(health: dict[str, Any], *, now: float) -> dict[str, dict[str, Any]]:
    """An operational diagnosis; response success is never claim accreditation."""
    return {
        str(provider)[:60]: {
            "attempts": max(0, int(row.get("attempts") or 0)),
            "failures_total": max(0, int(row.get("failures_total") or 0)),
            "empty_total": max(0, int(row.get("empty_total") or 0)),
            "yield_total": max(0, int(row.get("yield_total") or 0)),
            "circuit_open": not available(health, provider, now=now),
            "retry_after_ts": int(row.get("circuit_until_ts") or 0) if not available(health, provider, now=now) else None,
        }
        for provider, row in sorted(health.items())
        if isinstance(row, dict)
    }


def ranked_providers(configured: list[str], health: dict[str, Any]) -> list[str]:
    """Prefer productive indexes, but retain every configured fallback.

    Candidate URL yield is a routing signal only. Smoothing prevents a single
    non-empty response from dominating; the order never accredits claims.
    """
    def score(name: str) -> float:
        item = health.get(name) or {}
        attempts = max(0, int(item.get("attempts") or 0))
        if attempts < 4:
            return 0.5
        yield_total = min(attempts, max(0, int(item.get("yield_total") or 0)))
        return (yield_total + 2.0) / (attempts + 4.0)
    return sorted(dict.fromkeys(configured), key=lambda name: -score(name))
