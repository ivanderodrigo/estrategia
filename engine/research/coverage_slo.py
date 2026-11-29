"""Honest ten-percent coverage objective for the technology observatory.

An open evidence task is not necessarily an empty field. Report BOTH the
field denominator and the full claim/derivation backlog, without renaming or
discarding debt to manufacture compliance. Value presence is only a necessary
condition; a supported-claim audit remains separate.
"""

from __future__ import annotations

from math import floor
from typing import Any, Mapping


def build_coverage_slo(gaps: Mapping[str, Any], *, target_max_empty_pct: float = 10.0) -> dict[str, Any]:
    coverage = gaps.get("coverage") or {}
    sections: dict[str, dict[str, Any]] = {}
    for section, raw in sorted(coverage.items()):
        expected = max(0, int(raw.get("expected_fields") or 0))
        populated = min(expected, max(0, int(raw.get("populated_fields") or 0)))
        empty = expected - populated
        max_empty = floor(expected * target_max_empty_pct / 100)
        sections[str(section)] = {
            "expected_fields": expected,
            "populated_fields": populated,
            "empty_fields": empty,
            "empty_pct": round(empty * 100 / expected, 2) if expected else None,
            "fields_to_research_target": max(0, empty - max_empty),
            "open_gap_tasks": max(0, int(raw.get("open_gaps") or 0)),
            "open_tasks_per_declared_field_pct": round(
                max(0, int(raw.get("open_gaps") or 0)) * 100 / expected, 2,
            ) if expected else None,
        }
    expected = sum(item["expected_fields"] for item in sections.values())
    populated = sum(item["populated_fields"] for item in sections.values())
    empty = expected - populated
    allowed_empty = floor(expected * target_max_empty_pct / 100)
    # A second, stricter gate prevents empty-field completeness from hiding
    # unverified claims and derivations. Several tasks may concern one field:
    # this is a normalized workload intensity, not a percentage of distinct fields.
    open_tasks = max(0, int(gaps.get("total_gaps") or 0))
    allowed_tasks = floor(expected * target_max_empty_pct / 100)
    tasks = [row for row in gaps.get("gaps") or [] if isinstance(row, dict)]
    unique_fields = {
        (str(item.get("section") or ""),
         str(item.get("entity_id") or item.get("entity") or ""),
         str(item.get("field") or ""))
        for item in tasks
    }
    breakdown = gaps.get("debt_breakdown") or {}
    return {
        "target_max_empty_pct": target_max_empty_pct,
        "status": "met" if expected and empty <= allowed_empty and open_tasks <= allowed_tasks else "breach" if expected else "unknown",
        "expected_fields": expected,
        "populated_fields": populated,
        "empty_fields": empty,
        "empty_pct": round(empty * 100 / expected, 2) if expected else None,
        "allowed_empty_fields": allowed_empty,
        "fields_to_research_target": max(0, empty - allowed_empty),
        "open_gap_tasks": open_tasks,
        "allowed_open_tasks": allowed_tasks,
        "tasks_to_research_target": max(0, open_tasks - allowed_tasks),
        "open_tasks_per_declared_field_pct": round(open_tasks * 100 / expected, 2) if expected else None,
        "distinct_incomplete_entity_fields": len(unique_fields),
        "additional_claim_level_tasks": max(0, len(tasks) - len(unique_fields)),
        "claims_awaiting_evidence": int(breakdown.get("claims_awaiting_evidence") or 0),
        "derived_support_tasks": int(breakdown.get("derived_support") or 0),
        "sections": sections,
        "definition": (
            "La tasa usa campos declarados en el esquema canónico: vacío/previsto. "
            "El objetivo requiere simultáneamente un máximo del 10 % de campos vacíos y "
            "un máximo de 10 tareas abiertas por cada 100 campos declarados; esta segunda "
            "tasa es intensidad de deuda, no porcentaje de campos distintos. Los campos con "
            "valor pueden seguir sin acreditación; las tareas de verificación y derivación "
            "se conservan íntegramente y no se eliminan del backlog."
        ),
    }
