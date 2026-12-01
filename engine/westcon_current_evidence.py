"""Current first-party Westcon evidence for v4.2.2.

This module is deliberately narrow. It lets *current* Westcon first-party material
accredit Westcon-owned facts (portfolio membership and the portfolio/capability taxonomy
that Westcon is actively presenting), while historical decks and recovered lineage remain
research seeds only.

It never uses the FY27 deck to accredit third-party relationships, market share, customer
usage, revenue, partner status, awards, or other facts that the deck does not establish.
"""
from __future__ import annotations

from copy import deepcopy
from typing import Any, Mapping

from .model import canonical
from .presentation_sources import (PRESENTATIONS_APP_URL, PRESENTATIONS_SOURCE_REVISION,
                                   corporate_slide_permalink, corporate_slide_url)

CURRENT_KINDS = {"WESTCON_DOCUMENT_CURRENT", "WESTCON_FIRST_PARTY_CURRENT"}


def _has_value(value: Any) -> bool:
    return value not in (None, "", [], {})


def _dedupe_evidence(rows: list[Mapping[str, Any]]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    seen: set[tuple[str, ...]] = set()
    for raw in rows:
        if not isinstance(raw, Mapping):
            continue
        ev = deepcopy(dict(raw))
        key = tuple(str(ev.get(k) or "") for k in (
            "provenance_origin", "document_id", "statement_id", "slide", "field", "item_value", "title", "url"
        ))
        if key in seen:
            continue
        seen.add(key)
        out.append(ev)
    return out


def _slug(name: str) -> str:
    value = canonical(name).replace(" ", "-")
    return "mfr-" + (value or "westcon-vendor")


def _norm_capability(value: Any) -> str:
    text = canonical(value or "")
    replacements = {
        "waap waf": "waf waap",
        "sse sase": "sase sse",
        "xdr edr": "edr xdr",
        "wifi": "wi fi",
        "high density wifi": "high density wi fi",
        "ai driven threat detection": "ai threat detection",
        "ai driven ndr xdr threat detection": "ai threat detection",
    }
    return replacements.get(text, text)


def _document_evidence(document: Mapping[str, Any], *, field: str, value: Any, slides: list[int]) -> dict[str, Any]:
    ev = deepcopy(dict(document))
    ev["field"] = field
    ev["item_value"] = value
    ev["atomic"] = True
    ev["slide"] = int(slides[0]) if slides else None
    # The FY27 first-party deck now has inspectable public slide facsimiles.
    # The slide is a specific proof of what *Westcon says*, not independent
    # corroboration of third-party relationships or marketing assertions.
    if slide_url := corporate_slide_url(ev["slide"]):
        ev["url"] = slide_url
        ev["source_permalink"] = corporate_slide_permalink(ev["slide"])
        ev["source_revision"] = PRESENTATIONS_SOURCE_REVISION
        ev["presentation_app_url"] = PRESENTATIONS_APP_URL
    if len(slides) > 1:
        ev["supporting_slides"] = [int(x) for x in slides]
    ev["title"] = f"{document.get('title')} · slide {ev.get('slide')}"
    ev["description"] = (
        f"Documentación corporativa Westcon FY2027 vigente que acredita de forma atómica "
        f"el dato «{value}» en {field}."
    )
    ev["source_role"] = "Fuente documental Westcon vigente"
    ev["intelligence_tier"] = "A1"
    return ev


def _rule_evidence(rule: Mapping[str, Any], *, field: str, value: Any) -> dict[str, Any]:
    ev = deepcopy(dict(rule))
    ev["field"] = field
    ev["item_value"] = value
    ev["atomic"] = True
    ev["source_role"] = "Fuente Westcon vigente"
    ev["intelligence_tier"] = "A1"
    return ev


def _catalog_evidence(details: Mapping[str, Any], fallback_rule: Mapping[str, Any], *,
                      field: str, value: Any) -> dict[str, Any]:
    """Document product characteristics with the vendor's website, not a Westcon claim.

    Membership in Westcon is first-party. A public product page separately proves
    the manufacturer's category and capabilities, never the channel relationship.
    """
    catalog = details.get("catalog_source") or {}
    if not isinstance(catalog, Mapping) or not str(catalog.get("url") or "").startswith("https://"):
        return _rule_evidence(fallback_rule, field=field, value=value)
    ev = deepcopy(dict(catalog))
    ev.update({
        "field": field, "item_value": value, "atomic": True,
        "source_binding": "claim-specific",
        "source_type": "vendor-official-product",
        "provenance_origin": "PUBLIC_PRIMARY",
        "classification": "public", "official": True,
        "source_grade": "A", "scope": "GLOBAL", "freshness_status": "current",
        "source_role": "Fuente pública oficial del fabricante",
        "description": f"Capacidad/categoría «{value}» documentada en el portfolio oficial del fabricante. "
                       "No acredita relación de distribución con Westcon.",
    })
    return ev


def _attach_catalog_capabilities(row, details, rule):
    existing_caps = (row.get("fields") or {}).get("capabilities") or {}
    values = existing_caps.get("value") if isinstance(existing_caps.get("value"), list) else (
        [existing_caps.get("value")] if _has_value(existing_caps.get("value")) else []
    )
    items = list(existing_caps.get("items") or [])
    for capability in details.get("capabilities") or []:
        actual = next((v for v in values if canonical(v) == canonical(capability)), None)
        if actual is None:
            actual = capability
            values.append(actual)
        item = next((v for v in items if canonical(v.get("value")) == canonical(actual)), None)
        if item is None:
            item = {"value": actual, "evidence": []}
            items.append(item)
        ev = _catalog_evidence(details, rule, field="capabilities", value=actual)
        item["evidence"] = _dedupe_evidence(list(item.get("evidence") or []) + [ev])
    row.setdefault("fields", {})["capabilities"] = {
        **existing_caps, "value": values, "items": items,
        "evidence": _dedupe_evidence(list(existing_caps.get("evidence") or []) + [
            ev for item in items for ev in item.get("evidence") or []
        ]),
    }


def _field(row: dict[str, Any], field_id: str, value: Any) -> dict[str, Any]:
    fields = row.setdefault("fields", {})
    target = fields.get(field_id)
    if not isinstance(target, dict):
        target = {"value": deepcopy(value), "evidence": []}
        fields[field_id] = target
    else:
        target["value"] = deepcopy(value)
        target.setdefault("evidence", [])
    return target


def _attach_scalar(row: dict[str, Any], field_id: str, value: Any, evidence: Mapping[str, Any]) -> None:
    target = _field(row, field_id, value)
    target["evidence"] = _dedupe_evidence(list(target.get("evidence") or []) + [evidence])


def _attach_portfolio_domain(row: dict[str, Any], value: Any, evidence: Mapping[str, Any]) -> None:
    """Accredit the FY27 domain without collapsing previously researched atomic lists.

    Research can represent 'domain' as a multi-valued, item-supported field.
    Replacing that list with a scalar silently discards its atomic accreditation,
    even when the same value survives. Preserve both representation and support.
    """
    field = (row.get("fields") or {}).get("domain")
    if not isinstance(field, dict) or not isinstance(field.get("value"), list):
        _attach_scalar(row, "domain", value, evidence)
        return
    values = field["value"]
    matching = next((existing for existing in values if canonical(existing) == canonical(value)), None)
    actual = matching if matching is not None else deepcopy(value)
    if matching is None:
        values.append(actual)
    items = [dict(item) for item in (field.get("items") or []) if isinstance(item, Mapping)]
    item = next((item for item in items if canonical(item.get("value")) == canonical(actual)), None)
    if item is None:
        item = {"value": actual, "evidence": []}
        items.append(item)
    specific_evidence = dict(evidence)
    specific_evidence["field"] = "domain"
    specific_evidence["item_value"] = actual
    specific_evidence["atomic"] = True
    item["evidence"] = _dedupe_evidence(list(item.get("evidence") or []) + [specific_evidence])
    field["items"] = items
    field["evidence"] = _dedupe_evidence(list(field.get("evidence") or []) + [specific_evidence])


def _ensure_capabilities(row: dict[str, Any], capabilities: list[str], document: Mapping[str, Any], slides: list[int]) -> tuple[int, int]:
    fields = row.setdefault("fields", {})
    field = fields.get("capabilities")
    if not isinstance(field, dict):
        field = {"value": [], "evidence": [], "items": []}
        fields["capabilities"] = field
    value = field.get("value")
    if not isinstance(value, list):
        value = [] if not _has_value(value) else [value]
    items = [dict(x) for x in (field.get("items") or []) if isinstance(x, Mapping)]

    # v4.3.0 · current Westcon capability atomicity guard
    # Aggregate capability evidence may list every documented item, but an atomic
    # item may retain current-Westcon evidence only when that item is documented
    # for this manufacturer and evidence.item_value matches it exactly.
    documented_keys = {_norm_capability(capability) for capability in capabilities}
    for item in items:
        item_key = _norm_capability(item.get("value"))
        clean_evidence: list[dict[str, Any]] = []
        for raw_ev in item.get("evidence") or []:
            if not isinstance(raw_ev, Mapping):
                continue
            ev = dict(raw_ev)
            origin = str(ev.get("provenance_origin") or "")
            if origin in CURRENT_KINDS and str(ev.get("field") or "") == "capabilities":
                evidence_key = _norm_capability(ev.get("item_value"))
                if item_key not in documented_keys or evidence_key != item_key:
                    continue
            clean_evidence.append(ev)
        item["evidence"] = _dedupe_evidence(clean_evidence)

    value_index = {_norm_capability(v): i for i, v in enumerate(value)}
    item_index = {_norm_capability(item.get("value")): item for item in items if _has_value(item.get("value"))}
    added = 0
    supported = 0
    aggregate: list[dict[str, Any]] = list(field.get("evidence") or [])

    for documented in capabilities:
        key = _norm_capability(documented)
        if key in value_index:
            actual = value[value_index[key]]
        else:
            value.append(documented)
            value_index[key] = len(value) - 1
            actual = documented
            added += 1
        ev = _document_evidence(document, field="capabilities", value=actual, slides=slides)
        item = item_index.get(key)
        if item is None:
            item = {"value": actual, "evidence": []}
            items.append(item)
            item_index[key] = item
        before = len(item.get("evidence") or [])
        item["evidence"] = _dedupe_evidence(list(item.get("evidence") or []) + [ev])
        if len(item["evidence"]) > before:
            supported += 1
        aggregate.append(ev)

    field["value"] = value
    field["items"] = items
    field["evidence"] = _dedupe_evidence(aggregate)
    return added, supported


def _find_row(rows: list[dict[str, Any]], names: list[str]) -> dict[str, Any] | None:
    wanted = {canonical(name) for name in names if name}
    for row in rows:
        if canonical(row.get("name") or "") in wanted:
            return row
    return None


def _correct_legacy_portfolio_clues(data: dict[str, Any]) -> int:
    changed = 0
    old_phrases = (
        "Portugal incorpora además Proofpoint y Check Point",
        "Portugal incorpora ademas Proofpoint y Check Point",
    )

    def visit(obj: Any) -> None:
        nonlocal changed
        if isinstance(obj, list):
            for value in obj:
                visit(value)
            return
        if not isinstance(obj, dict):
            return
        for key, value in list(obj.items()):
            if isinstance(value, str):
                new = value
                for old in old_phrases:
                    new = new.replace(old, "Portugal incorpora además Check Point")
                if new != value:
                    obj[key] = new
                    changed += 1
            elif isinstance(value, (dict, list)):
                visit(value)

    visit(data)
    return changed


def apply_westcon_current_evidence(data: dict[str, Any], config: Mapping[str, Any]) -> dict[str, int]:
    portfolio = config.get("portfolio_spain") or {}
    document = config.get("document") or {}
    portugal_rule = config.get("portugal_rule") or {}
    portugal_additional = [str(x) for x in (config.get("portugal_additional") or [])]
    explicit_non_spain = {canonical(x) for x in (config.get("explicit_non_spain") or [])}
    rows = [row for row in (data.get("manufacturers") or []) if isinstance(row, dict)]
    data["manufacturers"] = rows

    stats = {
        "portfolio_spain_rows": 0,
        "portfolio_portugal_rows": 0,
        "rows_created": 0,
        "capability_values_added": 0,
        "capability_items_documented": 0,
        "portfolio_fields_documented": 0,
        "legacy_clues_corrected": 0,
    }

    for canonical_name, raw_fact in portfolio.items():
        fact = dict(raw_fact or {})
        aliases = [canonical_name] + [str(x) for x in (fact.get("aliases") or [])]
        row = _find_row(rows, aliases)
        if row is None:
            row = {"id": _slug(canonical_name), "name": canonical_name, "evidence": [], "fields": {}}
            rows.append(row)
            stats["rows_created"] += 1
        slides = [int(x) for x in (fact.get("slides") or [])]
        portfolio_ev = _document_evidence(document, field="westcon_spain", value=True, slides=slides)
        _attach_scalar(row, "westcon_spain", True, portfolio_ev)
        _attach_scalar(row, "westcon_portugal", True, _rule_evidence(portugal_rule, field="westcon_portugal", value=True))
        _attach_scalar(row, "scope", "ES + PT", portfolio_ev)
        row["fields"]["scope"]["evidence"] = _dedupe_evidence(
            list(row["fields"]["scope"].get("evidence") or []) + [_rule_evidence(portugal_rule, field="scope", value="ES + PT")]
        )
        if fact.get("domain"):
            _attach_portfolio_domain(row, fact["domain"], _document_evidence(document, field="domain", value=fact["domain"], slides=slides))
        added, supported = _ensure_capabilities(row, [str(x) for x in (fact.get("capabilities") or [])], document, slides)
        stats["capability_values_added"] += added
        stats["capability_items_documented"] += supported
        stats["portfolio_fields_documented"] += 4
        stats["portfolio_spain_rows"] += 1
        stats["portfolio_portugal_rows"] += 1
        row["evidence"] = _dedupe_evidence(list(row.get("evidence") or []) + [portfolio_ev])

    for name in portugal_additional:
        row = _find_row(rows, [name])
        if row is None:
            row = {"id": _slug(name), "name": name, "evidence": [], "fields": {}}
            rows.append(row)
            stats["rows_created"] += 1
        _attach_scalar(row, "westcon_portugal", True, _rule_evidence(portugal_rule, field="westcon_portugal", value=True))
        _attach_scalar(row, "scope", "PT", _rule_evidence(portugal_rule, field="scope", value="PT"))
        if canonical(name) in explicit_non_spain:
            _attach_scalar(row, "westcon_spain", False, _rule_evidence(portugal_rule, field="westcon_spain", value=False))
        # The territorial relationship is a Westcon first-party fact. Technical
        # categories are independently documented by the vendor's own catalogue.
        # Do not use the Portugal membership statement to accredit a product category.
        details = (config.get("portugal_additional_details") or {}).get(name) or {}
        if details.get("domain"):
            domain = str(details["domain"])
            current_domain = (row.get("fields") or {}).get("domain") or {}
            current_value = current_domain.get("value")
            matches = (not _has_value(current_value) or
                       canonical(domain) in {canonical(x) for x in (
                           current_value if isinstance(current_value, list) else [current_value]
                       )})
            if matches:
                domain_ev = _catalog_evidence(details, portugal_rule, field="domain", value=domain)
                if not _has_value(current_value):
                    _attach_scalar(row, "domain", domain, domain_ev)
                elif isinstance(current_value, list):
                    _attach_portfolio_domain(row, domain, domain_ev)
                else:
                    _attach_scalar(row, "domain", current_value, domain_ev)
        if details.get("capabilities"):
            _attach_catalog_capabilities(row, details, portugal_rule)
        row["evidence"] = _dedupe_evidence(list(row.get("evidence") or []) + [_rule_evidence(portugal_rule, field="portfolio", value=name)])
        stats["portfolio_portugal_rows"] += 1

    # A dated first-party portfolio change supersedes membership in the FY27 deck.
    # The deck remains available for historical provenance, not active membership.
    override = config.get("portfolio_override_2026_11") or {}
    if override:
        for name in override.get("excluded") or []:
            row = _find_row(rows, [str(name)])
            if row is None:
                continue
            for field_id in ("westcon_spain", "westcon_portugal"):
                ev = _rule_evidence(override, field=field_id, value=False)
                _attach_scalar(row, field_id, False, ev)
                row["fields"][field_id]["evidence"] = [ev]
            _attach_scalar(row, "scope", "No pertenece al portfolio Westcon Iberia vigente",
                           _rule_evidence(override, field="scope", value="No pertenece al portfolio Westcon Iberia vigente"))
            row["fields"]["scope"]["evidence"] = [_rule_evidence(
                override, field="scope", value="No pertenece al portfolio Westcon Iberia vigente")]
        for name, details in (override.get("included") or {}).items():
            details = details or {}
            row = _find_row(rows, [name] + list(details.get("aliases") or []))
            if row is None:
                row = {"id": _slug(name), "name": name, "evidence": [], "fields": {}}
                rows.append(row)
                stats["rows_created"] += 1
            for field_id, value in (("westcon_spain", True),
                                    ("westcon_portugal", True), ("scope", "ES + PT")):
                ev = _rule_evidence(override, field=field_id, value=value)
                _attach_scalar(row, field_id, value, ev)
                row["fields"][field_id]["evidence"] = [ev]
            if details.get("domain"):
                # Do not rewrite the already-accredited scalar or its provenance.
                # The portfolio update only supplies a taxonomy when it was
                # previously empty. A separate research cycle can add corroboration.
                existing_domain = (row.get("fields") or {}).get("domain") or {}
                if not _has_value(existing_domain.get("value")):
                    domain_ev = _catalog_evidence(details, override, field="domain", value=details["domain"])
                    _attach_scalar(row, "domain", details["domain"], domain_ev)
            if details.get("capabilities"):
                _attach_catalog_capabilities(row, details, override)
            row["evidence"] = _dedupe_evidence(list(row.get("evidence") or []) + [
                _rule_evidence(override, field="portfolio", value=name)])
            stats["portfolio_spain_rows"] += 1
            stats["portfolio_portugal_rows"] += 1
        stats["portfolio_spain_rows"] -= sum(
            1 for name in (override.get("excluded") or [])
            if canonical(name) in {canonical(key) for key in portfolio})
        stats["portfolio_portugal_rows"] -= sum(
            1 for name in (override.get("excluded") or [])
            if canonical(name) in {canonical(key) for key in portfolio})

    # Do not silently keep the superseded "Proofpoint + Check Point" PT-only rule anywhere.
    stats["legacy_clues_corrected"] = _correct_legacy_portfolio_clues(data)

    services = config.get("westcon_services") or {}
    data.setdefault("meta", {})["portfolio_contract_fy27"] = {
        "spain": "Portfolio documentado en Westcon Comstor España FY2027",
        "portugal": "Mismo portfolio de España + Check Point",
        "spain_documented_rows": stats["portfolio_spain_rows"],
        "portugal_documented_rows": stats["portfolio_portugal_rows"],
        "document_id": document.get("document_id"),
        "document_sha256": document.get("sha256"),
    }
    data["meta"]["westcon_services_fy27"] = {
        "capabilities": list(services.get("capabilities") or []),
        "slides": list(services.get("slides") or []),
        "source": document.get("title"),
    }
    return stats
