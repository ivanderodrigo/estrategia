"""Rebuild only the transparent public research report from canonical inputs.

This does not perform web research or alter intelligence, evidence, gap counts,
verification status or the private research ledger. It is useful after a
source-routing policy change while a full canonical rebuild has already run.
"""

from __future__ import annotations

from engine.intelligence_store import load_intelligence
from engine.research.transparency import build_public_research_transparency
from engine.storage import atomic_write_json, read_json


def main() -> None:
    gaps = read_json("data/current/research_gaps.json", {})
    ledger = read_json("data/current/research_ledger.json", {})
    last_run = read_json("data/current/last_run.json", {})
    data = load_intelligence({})
    snapshot_at = str(last_run.get("generated_at") or "")
    if not snapshot_at:
        raise ValueError("No canonical snapshot date; refusing an undated transparency rebuild")
    report = build_public_research_transparency(gaps, ledger, data, snapshot_at=snapshot_at)
    atomic_write_json("data/public/research_transparency.json", report)
    print({
        "snapshot_generated_at": snapshot_at,
        "configured_first_party_leads": len(report["configured_first_party_leads"]),
        "executed_queries": report["executed_query_log_count"],
        "source_attempt_urls": len(report["source_attempt_log"]),
        "open_gap_tasks": report["coverage_slo"]["open_gap_tasks"],
    })


if __name__ == "__main__":
    main()
