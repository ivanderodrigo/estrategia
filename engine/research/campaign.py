"""Budget-aware research campaigns that rotate across *unvisited* entities.

The deep/exhaustive supervisor may stop after a small fraction of the plan.
Always taking the highest score first can repeat the same companies forever.
This selector preserves a critical-priority lane, a manufacturer-revenue lane,
and gives the remaining slots to entities not yet visited or least recently
visited. Visits are persisted separately from gap accreditation/cooldowns.
"""

from __future__ import annotations

from collections import defaultdict
from typing import Any

from .planner import _with_manufacturer_revenue_reserve


def _identity(target: dict[str, Any]) -> tuple[str, str]:
    return (str(target.get("section") or ""),
            str(target.get("task_entity_key") or target.get("entity_id") or target.get("entity") or ""))


def _interleave_before_deadline(
    selected: list[dict[str, Any]], protected: set[tuple[str, str]],
    visited: dict[tuple[str, str], tuple[int, str]],
) -> list[dict[str, Any]]:
    """Interleave within each section; the outer lane scheduler keeps that order.

    This is essential: a supervisor commonly stops at entity 35 of a 520-item
    plan. Appending the exploration reserve after all priority rows would make
    the reserve nominal only and starve it every time.
    """
    grouped: dict[str, dict[str, list[dict[str, Any]]]] = defaultdict(
        lambda: {"priority": [], "coverage": []}
    )
    for item in selected:
        name = str(item.get("section") or "")
        lane = "priority" if _identity(item) in protected else "coverage"
        grouped[name][lane].append(item)
    output = []
    for group in grouped.values():
        critical, coverage = group["priority"], group["coverage"]
        # Rotate the protected lane too: if every run times out before its
        # second critical slot, a fixed high-priority order would still starve
        # that company forever. Its priority breaks equally-aged ties.
        critical.sort(key=lambda item: (
            visited[_identity(item)][0] > 0,
            visited[_identity(item)][1],
            -float(item.get("priority") or 0),
        ))
        while critical or coverage:
            if critical:
                output.append(critical.pop(0))
            for _ in range(3):
                if coverage:
                    output.append(coverage.pop(0))
    return output


def select_campaign_targets(
    pool: list[dict[str, Any]],
    state: Any,
    *,
    limit: int,
    profile: str,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Reserve 30% for highest priorities and rotate the remaining capacity.

    Selection alters research order and admission only. It does not invent
    evidence, lower the accreditation threshold, or change any gap status.
    """
    capacity = max(0, int(limit))
    if capacity == 0:
        return [], {"eligible_entities": len(pool), "selected_entities": 0}
    visited = {
        _identity(item): (
            state.entity_visits(*_identity(item)),
            state.entity_last_visit(*_identity(item)),
        ) for item in pool
    }
    high_priority = sorted(pool, key=lambda item: (
        -float(item.get("priority") or 0),
        str(item.get("section") or ""), str(item.get("entity") or "").casefold(),
    ))
    # New/unvisited subjects first, then the least-recently visited. Priority
    # breaks ties inside an age cohort; it does not erase the coverage reserve.
    coverage = sorted(pool, key=lambda item: (
        visited[_identity(item)][0] > 0,
        visited[_identity(item)][1],
        visited[_identity(item)][0],
        -float(item.get("priority") or 0),
        str(item.get("section") or ""),
    ))
    critical_capacity = max(1, (capacity * 3 + 9) // 10)
    ordered = []
    seen: set[tuple[str, str]] = set()
    for candidate in [*high_priority[:critical_capacity], *coverage, *high_priority]:
        key = _identity(candidate)
        if key not in seen:
            ordered.append(candidate)
            seen.add(key)
    selected = _with_manufacturer_revenue_reserve(ordered, capacity, profile)
    protected_ids = {_identity(item) for item in high_priority[:critical_capacity]}
    selected = _interleave_before_deadline(selected, protected_ids, visited)
    return selected, {
        "eligible_entities": len(pool),
        "selected_entities": len(selected),
        "selected_first_visits": sum(visited[_identity(item)][0] == 0 for item in selected),
        "selected_revisits": sum(visited[_identity(item)][0] > 0 for item in selected),
        "eligible_never_visited": sum(count == 0 for count, _ in visited.values()),
        "protected_priority_slots": min(critical_capacity, len(pool)),
        "strategy": "30% prioridad alta + reserva financiera; resto primera visita/antigüedad, equilibrado por sección",
    }
