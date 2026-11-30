"""Backfill TED procedure-title terms and official CPV procurement labels.

No Internet request, AI inference or new buyer/vendor relationship is made.
The process is idempotent and preserves all historical claims and empty fields.
"""

from __future__ import annotations

import json
from collections import Counter
from datetime import datetime, timezone

from engine.research.ted_title_signals import (
    recover_verified_title_signals, derive_verified_westcon_areas,
    derive_verified_lot_areas, derive_verified_procurement_opportunity_areas,
)
from engine.research.ted_cpv_taxonomy import (
    CPV_VOCABULARY_URL, derive_verified_cpv_demand_signals,
)
from engine.storage import atomic_write_json, read_json


def backfill(data: dict, *, checked_date: str) -> dict:
    totals: Counter[str] = Counter()
    cpv_cumulative_buyers = 0
    affected_buyer_names = set()
    for row in data.get("clients_public") or []:
        if not isinstance(row, dict):
            continue
        accredited = recover_verified_title_signals(row, checked_date=checked_date)
        accredited.update(derive_verified_westcon_areas(row, checked_date=checked_date))
        accredited.update(derive_verified_procurement_opportunity_areas(row, checked_date=checked_date))
        accredited.update(derive_verified_lot_areas(row, checked_date=checked_date))
        cpv_signals = derive_verified_cpv_demand_signals(row, checked_date=checked_date)
        totals["cpv_vocabulary_signals"] += cpv_signals.get("technology_signals", 0)
        accredited.update(cpv_signals)
        if accredited:
            affected_buyer_names.add(row.get("name"))
            totals["buyers_with_new_atomic_claims"] += 1
            totals.update(accredited)
        verified_cpv_items = [
            item for item in ((row.get("fields") or {}).get("technology_signals") or {}).get("items") or []
            if isinstance(item, dict) and any(
                isinstance(ev, dict)
                and ev.get("method") == "ted-verified-cpv-taxonomy-v1"
                and ev.get("field") == "technology_signals"
                and ev.get("item_value") == item.get("value")
                and ev.get("atomic") is True
                for ev in item.get("evidence") or []
            )
        ]
        if verified_cpv_items:
            cpv_cumulative_buyers += 1
            totals["cpv_vocabulary_signals_total"] += len(verified_cpv_items)
    totals["cpv_vocabulary_buyers_total"] = cpv_cumulative_buyers
    totals["new_atomic_claims"] = sum(
        totals.get(field_id, 0)
        for field_id in ("technology_signals", "technology_domains", "identified_vendors", "westcon_area", "opportunity_area")
    )
    totals["distinct_buyer_names_enriched"] = len(affected_buyer_names)
    return dict(totals)


def main() -> None:
    prior = read_json("data/current/research_gaps.json", {})
    before = int(prior.get("total_gaps") or len(prior.get("gaps") or []))
    data = read_json("data/current/intelligence.json", {})
    checked_date = datetime.now(timezone.utc).date().isoformat()
    stats = backfill(data, checked_date=checked_date)
    if stats.get("new_atomic_claims"):
        atomic_write_json("data/current/intelligence.json", data)
        from engine.pipeline import run as rebuild
        rebuild()
    after_report = read_json("data/current/research_gaps.json", {})
    after = int(after_report.get("total_gaps") or len(after_report.get("gaps") or []))
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "method": (
            "offline buyer-bound TED title extraction plus exact CPV codes independently "
            "verified against TED and classified using the official EU CPV vocabulary"
        ),
        "cpv_vocabulary_url": CPV_VOCABULARY_URL,
        "gaps_before": before,
        "gaps_after": after,
        "gaps_closed_net": before - after,
        "scope": "mentioned public-procurement demand, not installed technology or contracts won",
        **stats,
    }
    atomic_write_json("data/current/ted_title_backfill.json", report)
    print(json.dumps(report, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
