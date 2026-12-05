"""Fail-closed, claim-level public projection.

Internal research keeps every candidate and historical lead.  The static
publication only receives values supported by a *matching* current source.
Consequently the browser, exports and downstream charts cannot accidentally
promote an unverified claim by rendering a different component.
"""
from __future__ import annotations

from copy import deepcopy
from typing import Any
import unicodedata

from .web_claim_context import web_claim_in_context
from .knowledge_provenance import accrediting_evidence, provenance_kind


EXACT_BINDINGS = {"claim-specific", "atomic-item", "entity-owned-item"}
PROCUREMENT_DIRECT_FIELDS = {
    "scope", "entity_type", "notice_id", "request_or_need", "milestone_date",
    "procurement_stage", "source_portal", "estimated_amount", "country",
}


def _norm(value: Any) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    return " ".join(unicodedata.normalize("NFKC", str(value or "")).casefold().split())


def _supports(ev: Any, *, section: str, entity: str, field: str, value: Any,
              architecture: str = "", layer: str = "",
              notice_id: str = "") -> bool:
    if not isinstance(ev, dict) or not accrediting_evidence(ev):
        return False
    if ev.get("contradicted") or ev.get("accrediting") is False:
        return False
    if str(ev.get("freshness_status") or "").casefold() in {
        "stale", "rejected", "contradicted",
    }:
        return False
    if ev.get("researched_entity") and _norm(ev["researched_entity"]) != _norm(entity):
        return False
    if (ev.get("atomic") is True
            and _norm(ev.get("source_binding")) in EXACT_BINDINGS
            and _norm(ev.get("field")) == _norm(field)
            and "item_value" in ev and _norm(ev["item_value"]) == _norm(value)):
        if not web_claim_in_context(ev, entity, section):
            return False
        if architecture:
            return (_norm(ev.get("architecture")) == _norm(architecture)
                    and _norm(ev.get("layer")) == _norm(layer))
        # A vendor-layer source cannot be reused as a whole-architecture claim.
        return not ev.get("layer")
    # TED/other authoritative structured procurement records expose all of
    # these scalar fields as a single official notice, not separate HTML links.
    # Permit the original notice only: never derived fit, vendor or opportunity
    # fields, and never an arbitrary page from the same portal.
    if (section == "clients_public" and field in PROCUREMENT_DIRECT_FIELDS
            and ev.get("official") is True
            and str(ev.get("source_type") or "") == "official-procurement-api"
            and str(ev.get("method") or "").startswith("ted-search-api-v3")
            and str(ev.get("url") or "").startswith("https://ted.europa.eu/en/notice/-/detail/")
            and notice_id
            and str(ev.get("url") or "").split("/")[-1] == notice_id
            and notice_id in str(ev.get("title") or "")):
        return True
    return False


def _retain_field(field: dict[str, Any], section: str, entity: str,
                  field_name: str, counts: dict[str, int],
                  notice_id: str = "") -> dict[str, Any]:
    f = deepcopy(field)
    value = f.get("value")
    items = f.get("items") or []
    field_sources = f.get("evidence") or []
    if isinstance(value, list):
        kept_values: list[Any] = []
        kept_items: list[dict[str, Any]] = []
        for val in value:
            # Compound architecture mapping: only proven vendor-layer pairs.
            if isinstance(val, dict) and "layer" in val:
                layer = str(val.get("layer") or "")
                valid_vendors: list[str] = []
                valid_vendor_items: list[dict[str, Any]] = []
                for vendor in val.get("vendors") or []:
                    item = next((it for it in val.get("vendor_items") or []
                                 if _norm(it.get("value")) == _norm(vendor)), {})
                    exact = [ev for ev in item.get("evidence") or []
                             if _supports(ev, section=section, entity=entity,
                                          field=field_name, value=vendor,
                                          architecture=entity, layer=layer,
                                          notice_id=notice_id)]
                    if exact:
                        valid_vendors.append(vendor)
                        valid_vendor_items.append({**deepcopy(item), "evidence": exact})
                        counts["visible"] += 1
                    else:
                        counts["hidden"] += 1
                if valid_vendors:
                    kept_values.append({**deepcopy(val), "vendors": valid_vendors,
                                        "vendor_items": valid_vendor_items,
                                        # Legacy explanatory notes are not
                                        # independently bound to a source.
                                        "note": ""})
                else:
                    counts["hidden"] += 1
                continue
            item = next((it for it in items if isinstance(it, dict)
                         and _norm(it.get("value")) == _norm(val)), {})
            exact = [ev for ev in [*(item.get("evidence") or []), *field_sources]
                     if _supports(ev, section=section, entity=entity,
                                  field=field_name, value=val,
                                  notice_id=notice_id)]
            if exact:
                kept_values.append(deepcopy(val))
                kept_items.append({**deepcopy(item), "value": deepcopy(val),
                                   "evidence": exact})
                counts["visible"] += 1
            else:
                counts["hidden"] += 1
        f["value"] = kept_values
        # Nested architecture items duplicate the full layer dictionary.
        # Reconstruct them from the already-filtered values, not the raw list.
        if kept_values and isinstance(kept_values[0], dict) and "layer" in kept_values[0]:
            f["items"] = []
            f["evidence"] = []
        else:
            f["items"] = kept_items
            # The field-level provenance must be the union of the exact
            # *surviving* item proofs.  Portfolio release checks and the
            # browser read field.evidence_ids for list-valued taxonomies.
            # Clearing it incorrectly made verified Cloudflare/Sonar domains
            # look unsourced.  Never carry evidence for rejected candidates.
            f["evidence"] = [deepcopy(ev) for item in kept_items
                             for ev in item.get("evidence") or []]
        return f

    exact = [ev for ev in [*field_sources,
                          *(ev for it in items if isinstance(it, dict)
                            and _norm(it.get("value")) == _norm(value)
                            for ev in it.get("evidence") or [])]
             if _supports(ev, section=section, entity=entity,
                          field=field_name, value=value,
                          notice_id=notice_id)]
    if exact:
        f["evidence"] = exact
        f["items"] = [{**deepcopy(it), "evidence": exact}
                      for it in items if isinstance(it, dict)
                      and _norm(it.get("value")) == _norm(value)]
        counts["visible"] += 1
    elif value is not None and value != "":
        f["value"] = None
        f["items"] = []
        f["evidence"] = []
        counts["hidden"] += 1
    else:
        f["items"] = []
        f["evidence"] = []
    return f


def project_verified_public_rows(
    rows: list[dict[str, Any]], section: str,
) -> tuple[list[dict[str, Any]], dict[str, int]]:
    """Keep verified claims only; no destructive write to the source records."""
    result: list[dict[str, Any]] = []
    counts = {"visible": 0, "hidden": 0, "hidden_rows": 0}
    for raw in rows:
        entity = str(raw.get("name") or "")
        notice_id = str((raw.get("fields") or {}).get("notice_id", {}).get("value") or "").strip()
        # A whitelist also prevents free-form top-level derived assertions
        # from bypassing the per-field evidence gate.
        row = {"id": raw.get("id"), "name": entity, "fields": {}, "evidence": []}
        row["fields"] = {
            name: _retain_field(field, section, entity, name, counts, notice_id)
            for name, field in (raw.get("fields") or {}).items()
            if isinstance(field, dict)
        }
        if section == "architectures" and "vendors" in row["fields"]:
            # An architecture-wide vendor badge needs either an evidenced
            # layer or explicit membership in a vetted analyst market roster.
            # A product page about SOC operations alone cannot infer a Modern
            # SOC architecture fit. Conversely, Gartner's seven precise
            # same-market memberships are *market* facts, not layer proofs.
            layers = row["fields"].get("layers", {}).get("value") or []
            covered = {_norm(v) for lay in layers for v in lay.get("vendors") or []}
            vendors = row["fields"]["vendors"]
            previous = list(vendors.get("value") or [])
            items = vendors.get("items") or []
            allowed = set(covered)
            for item in items:
                if any(
                    (provenance_kind(ev) == "PUBLIC_ANALYST"
                     and ev.get("topic_market_match") is True
                     and ev.get("verification_method") == "same-market-explicit-vendor-list")
                    or (provenance_kind(ev) == "PUBLIC_PRIMARY"
                        and ev.get("official") is True
                        and _norm(ev.get("researched_entity")) == _norm(entity)
                        and bool(ev.get("verification_method"))
                        and _supports(ev, section=section, entity=entity,
                                      field="vendors", value=item.get("value")))
                    for ev in item.get("evidence") or []
                ):
                    allowed.add(_norm(item.get("value")))
            vendors["value"] = [v for v in previous if _norm(v) in allowed]
            vendors["items"] = [item for item in items
                                if _norm(item.get("value")) in allowed]
            vendors["evidence"] = [deepcopy(ev) for item in vendors["items"]
                                   for ev in item.get("evidence") or []]
            removed = len(previous) - len(vendors["value"])
            counts["visible"] -= removed
            counts["hidden"] += removed
        # Never publish a card/row whose fields have no substantiated value.
        if not any((f.get("value") is True or f.get("value") is False
                    or f.get("value") not in (None, "", [], {}))
                   for f in row["fields"].values()):
            counts["hidden_rows"] += 1
            continue
        result.append(row)
    return result, counts
