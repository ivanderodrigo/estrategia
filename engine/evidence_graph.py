"""Source-bound, reproducible derivations over the canonical intelligence graph.

An observed external fact and an internal classification are different claims.
This module only certifies a *pre-existing* Westcon area when a separate,
accredited client technology signal entails that area under a fixed taxonomy.
It never certifies a vendor relationship or an inferred sale, and cannot turn
a historic clue, a search result or an unattributed URL into evidence.

The source record is copied with its exact originating claim, then a new
atomic, auditable derivation edge is added for the target item. Reruns are
idempotent, including after all normalisation and confidence passes.
"""

from __future__ import annotations

import re
from collections import Counter
from copy import deepcopy
from datetime import datetime, timezone
from typing import Any, Mapping

from .client_intelligence import AREA_TERMS
from .knowledge_provenance import accrediting_evidence, dedupe_evidence
from .model import canonical


RULE_ID = "client-area-evidence-graph-v1"
INPUT_FIELDS = ("technology_domains", "technology_signals", "evidenced_needs", "request_or_need")

# These generic words have no unambiguous technology meaning on their own.
# Evidence that a notice mentions "security" can mean physical security;
# "red" in Spanish can also refer to non-IT networks.
AMBIGUOUS_TERMS = {
    "red", "security", "seguridad", "seguranca", "infrastructure",
    "infraestructura", "edge", "visibility", "marketplace", "workflow",
    "monitoring", "analytics", "data", "cloud platform", "voice",
}


def _matching_term(value: object, area: str, source_field: str) -> str:
    """Return the precise, bounded taxonomy term (or empty string)."""
    normalized = canonical(value)
    if not normalized:
        return ""
    if source_field == "technology_domains" and normalized == canonical(area):
        return str(value)
    for term in AREA_TERMS.get(area, ()):
        keyword = canonical(term)
        if keyword in AMBIGUOUS_TERMS or len(keyword) < 3:
            continue
        if re.search(rf"(?<![a-z0-9]){re.escape(keyword)}(?![a-z0-9])", normalized):
            return term
    return ""


def _source_claims(field: Mapping[str, Any]):
    """Yield only specifically evidenced input items, not field-wide citations."""
    items = [item for item in field.get("items") or [] if isinstance(item, Mapping)]
    if items:
        for item in items:
            yield item.get("value"), item.get("evidence") or []
    else:
        value = field.get("value")
        # A generic field source cannot certify each member of a list.
        if not isinstance(value, list):
            yield value, field.get("evidence") or []


def _is_bound_source(source: Mapping[str, Any], row_name: str, field_id: str, value: object) -> bool:
    if not accrediting_evidence(source):
        return False
    if source.get("researched_entity") and canonical(source["researched_entity"]) != canonical(row_name):
        return False
    if source.get("field") and source["field"] != field_id:
        return False
    if source.get("item_value") and canonical(source["item_value"]) != canonical(value):
        return False
    if source.get("source_binding") == "discovery-only":
        return False
    return True


def derive_client_domains_from_evidence(data: dict[str, Any], *, checked_date: str | None = None) -> dict[str, int]:
    """Populate missing technology domains from exact, accredited source claims.

    A domain is an internal taxonomy of what a verified notice/statement says,
    not a claim that the buyer has already implemented that technology.
    Never replace an existing domain or derive from an unsupported field.
    """
    date = checked_date or datetime.now(timezone.utc).date().isoformat()
    stats: Counter[str] = Counter()
    for section in ("clients_public", "clients_private"):
        for row in data.get(section) or []:
            fields = row.get("fields") or {}
            if (fields.get("technology_domains") or {}).get("value"):
                existing = fields.get("technology_domains") or {}
                if any(
                    source.get("method") == RULE_ID + ":domain"
                    for item in existing.get("items") or [] if isinstance(item, Mapping)
                    for source in item.get("evidence") or [] if isinstance(source, Mapping)
                ):
                    stats["existing_evidence_derived_domain_fields"] += 1
                continue
            name = str(row.get("name") or "")
            derived: dict[str, dict[str, Any]] = {}
            for field_id in ("technology_signals", "evidenced_needs", "request_or_need"):
                field = fields.get(field_id) or {}
                if not isinstance(field, Mapping):
                    continue
                for value, sources in _source_claims(field):
                    for source in sources:
                        if not isinstance(source, Mapping) or not _is_bound_source(source, name, field_id, value):
                            continue
                        for area in AREA_TERMS:
                            matched = _matching_term(value, area, field_id)
                            if not matched:
                                continue
                            proof = deepcopy(dict(source))
                            proof.update({
                                "retrieved_at": date,
                                "description": (
                                    f"«{area}» es la categoría técnica del dato acreditado "
                                    f"«{value}» ({field_id}; término «{matched}»). "
                                    "Clasifica el documento; no acredita tecnología instalada ni adjudicación."
                                ),
                                "method": RULE_ID + ":domain",
                                "derivation_rule": "accredited-technology-claim ∩ exact-bounded-AREA_TERMS",
                                "derived_from_field": field_id,
                                "derived_from_value": value,
                                "derived_from_url": source.get("url"),
                                "matched_terms": [matched],
                                "source_binding": "claim-specific",
                                "researched_entity": name,
                                "field": "technology_domains",
                                "item_value": area,
                                "claim_class": "INTERNAL_CLASSIFICATION",
                                "atomic": True,
                                "accrediting": True,
                            })
                            record = derived.setdefault(area, {"value": area, "evidence": [],
                                "claim_type": "interpretation", "assertion_status": "DERIVADO"})
                            record["evidence"].append(proof)
            if derived:
                items = list(derived.values())
                for item in items:
                    item["evidence"] = dedupe_evidence(item["evidence"])
                fields["technology_domains"] = {
                    "value": list(derived),
                    "items": items,
                    "evidence": dedupe_evidence(e for item in items for e in item["evidence"]),
                    "claim_type": "interpretation", "assertion_status": "DERIVADO",
                    "qualifier": (
                        "Áreas temáticas derivadas de afirmaciones verificadas del cliente. "
                        "No indican implantación, compra ni relación con Westcon."
                    ),
                }
                stats["new_domain_fields"] += 1
                stats["new_domain_items"] += len(items)
                stats[f"new_domain_fields_{section}"] += 1
    return dict(stats)


def certify_client_area_derivations(data: dict[str, Any], *, checked_date: str | None = None) -> dict[str, int]:
    """Attach exact evidence edges to justified existing area classifications.

    Never add a new classification: unknown areas remain unknown, unsupported
    historical values stay visible as pending, and evidence is never inherited
    across unrelated clients or procurement notices.
    """
    date = checked_date or datetime.now(timezone.utc).date().isoformat()
    counts: Counter[str] = Counter()
    for section in ("clients_public", "clients_private"):
        for row in data.get(section) or []:
            fields = row.get("fields") or {}
            area_field = fields.get("westcon_area") or {}
            if not isinstance(area_field, dict):
                continue
            values = area_field.get("value") or []
            if not isinstance(values, list):
                values = [values] if values else []
            if not values:
                continue
            name = str(row.get("name") or "")
            # Collect approved antecedents once per client/notice. No external
            # request is necessary: every candidate source is already stored.
            antecedents: list[tuple[str, object, dict[str, Any]]] = []
            for field_id in INPUT_FIELDS:
                input_field = fields.get(field_id) or {}
                if not isinstance(input_field, Mapping):
                    continue
                for value, evidence_rows in _source_claims(input_field):
                    for source in evidence_rows:
                        if (isinstance(source, Mapping)
                                and _is_bound_source(source, name, field_id, value)):
                            antecedents.append((field_id, value, dict(source)))

            items = [dict(item) for item in area_field.get("items") or [] if isinstance(item, Mapping)]
            indexed = {canonical(item.get("value")): item for item in items}
            changed = False
            for area in values:
                counts["existing_area_values"] += 1
                key = canonical(area)
                target = indexed.get(key)
                if target is None:
                    target = {"value": area, "evidence": []}
                    items.append(target)
                    indexed[key] = target
                existing = [e for e in target.get("evidence") or [] if isinstance(e, Mapping)]
                if any(e.get("method") == RULE_ID and accrediting_evidence(e) for e in existing):
                    counts["previously_certified_items"] += 1
                    continue
                if any(accrediting_evidence(e) for e in existing):
                    continue
                proof = None
                for input_field, source_value, source in antecedents:
                    matched = _matching_term(source_value, str(area), input_field)
                    if not matched:
                        continue
                    proof = deepcopy(source)
                    proof.update({
                        "date": str(source.get("date") or date),
                        "retrieved_at": date,
                        "description": (
                            f"Clasificación funcional «{area}» derivada de «{source_value}» "
                            f"({input_field}); término de la regla: «{matched}». "
                            "No acredita contratación, uso de un fabricante ni relación comercial. "
                            f"Fuente antecedente: {source.get('url')}."
                        ),
                        "method": RULE_ID,
                        "derivation_rule": "accredited-client-technology-claim ∩ exact-bounded-AREA_TERMS",
                        "derived_from_field": input_field,
                        "derived_from_value": source_value,
                        "derived_from_url": source.get("url"),
                        "matched_terms": [matched],
                        "source_binding": "claim-specific",
                        "researched_entity": name,
                        "field": "westcon_area",
                        "item_value": area,
                        "claim_class": "INTERNAL_CLASSIFICATION",
                        "atomic": True,
                        "accrediting": True,
                    })
                    break
                if proof is None:
                    counts["unsupported_after_check"] += 1
                    continue
                target["evidence"] = dedupe_evidence([*existing, proof])
                target["assertion_status"] = "DERIVADO"
                target["claim_type"] = "interpretation"
                counts["certified_items"] += 1
                counts[f"certified_{section}"] += 1
                changed = True
            if changed:
                area_field["items"] = items
                area_field["evidence"] = dedupe_evidence([
                    *(area_field.get("evidence") or []),
                    *(e for item in items for e in item.get("evidence") or []),
                ])
                area_field["claim_type"] = "interpretation"
                area_field["assertion_status"] = "DERIVADO"
    counts["total_items_certified_by_rule"] = (
        counts["certified_items"] + counts["previously_certified_items"]
    )
    return dict(counts)
