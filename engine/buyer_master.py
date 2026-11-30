"""Buyer/notice two-level model for public procurement research.

Several TED notices can belong to the same authority. Organisation-level
facts may be reused across its notices ONLY after a claim-specific source has
proved the fact about that authority; notice-level evidence is never reused.
The original notice records and every unresolved gap are preserved.
"""

from __future__ import annotations

from collections import Counter, defaultdict
from copy import deepcopy
from typing import Any, Mapping
from urllib.parse import urlsplit

from .knowledge_provenance import accrediting_evidence, dedupe_evidence
from .model import canonical
from .research.planner import BUYER_MASTER_FIELDS


def _is_organization_proof(source: Mapping[str, Any], buyer: str, field: str, value: Any) -> bool:
    if not accrediting_evidence(source):
        return False
    if source.get("researched_entity") and canonical(source["researched_entity"]) != canonical(buyer):
        return False
    if source.get("field") and source["field"] != field:
        return False
    if source.get("item_value") and canonical(source["item_value"]) != canonical(value):
        return False
    # A contract notice can show a project, but not an enduring fact about
    # staff size, hiring or the organisation's permanent technology partners.
    url = str(source.get("url") or "")
    host = (urlsplit(url).hostname or "").lower()
    if host == "ted.europa.eu" or source.get("source_type") == "official-procurement-api":
        return False
    if source.get("notice_id") or source.get("publication_number"):
        return False
    return True


def _supported_value_only(field: Mapping[str, Any], buyer: str, field_id: str) -> dict[str, Any] | None:
    raw = field.get("value")
    if raw in (None, "", [], {}):
        return None
    selected = deepcopy(dict(field))
    if isinstance(raw, list):
        items = []
        for item in field.get("items") or []:
            if not isinstance(item, Mapping):
                continue
            value = item.get("value")
            proof = [dict(ev) for ev in item.get("evidence") or [] if isinstance(ev, Mapping)
                     and _is_organization_proof(ev, buyer, field_id, value)]
            if proof:
                record = deepcopy(dict(item))
                record["evidence"] = proof
                items.append(record)
        if not items:
            return None
        selected["value"] = [item["value"] for item in items]
        selected["items"] = items
        selected["evidence"] = dedupe_evidence(ev for item in items for ev in item["evidence"])
    else:
        proof = [dict(ev) for ev in field.get("evidence") or [] if isinstance(ev, Mapping)
                 and _is_organization_proof(ev, buyer, field_id, raw)]
        if not proof:
            return None
        selected["evidence"] = proof
    selected["qualifier"] = (
        "Dato acreditado del organismo, compartido entre sus expedientes. "
        "No acredita que este hecho corresponda específicamente a una licitación."
    )
    return selected


def reuse_organization_facts(data: dict[str, Any]) -> dict[str, int]:
    """Fill missing buyer-level cells from the same evidenced buyer master."""
    groups: dict[tuple[str, str], list[dict[str, Any]]] = defaultdict(list)
    for row in data.get("clients_public") or []:
        if not isinstance(row, dict):
            continue
        fields = row.get("fields") or {}
        raw_scope = (fields.get("scope") or {}).get("value") or ""
        scope = " ".join(map(str, raw_scope)) if isinstance(raw_scope, list) else str(raw_scope)
        groups[(canonical(row.get("name")), canonical(scope))].append(row)
    stats: Counter[str] = Counter()
    stats["unique_buyers"] = len(groups)
    stats["duplicate_notice_records"] = sum(len(rows) - 1 for rows in groups.values())
    for rows in groups.values():
        if len(rows) < 2:
            continue
        buyer = str(rows[0].get("name") or "")
        for field_id in BUYER_MASTER_FIELDS:
            candidates = [
                verified for row in rows
                if (verified := _supported_value_only(
                    (row.get("fields") or {}).get(field_id) or {}, buyer, field_id
                )) is not None
            ]
            if not candidates:
                continue
            # Two distinct supported assertions about the same scalar could
            # conflict. No automatic pick: flag for manual reconciliation.
            if any(not isinstance(candidate["value"], list) for candidate in candidates):
                unique = {canonical(str(candidate["value"])) for candidate in candidates}
                if len(unique) > 1:
                    stats["conflicting_organization_facts"] += 1
                    continue
            master = candidates[0]
            for row in rows:
                fields = row.setdefault("fields", {})
                if (fields.get(field_id) or {}).get("value") not in (None, "", [], {}):
                    continue
                fields[field_id] = deepcopy(master)
                stats["filled_from_verified_buyer_master"] += 1
    return dict(stats)
