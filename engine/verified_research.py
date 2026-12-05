"""Curated *public* research verified against exact primary source pages.

Unlike a generic discovery search, each claim in the registry has its own link.
The topic rules match only the row title, never arbitrary prose, and attach no
source to an unrelated field or vendor/channel relation.
"""
from __future__ import annotations

import re
from copy import deepcopy
from typing import Any

from .enrichment import merge_field
from .model import canonical, stable_id
from .storage import read_json
from .vendor_claims import VENDOR_RELATION_FIELDS
from .vendor_labels import non_vendor_reason


def _claim_field(field_id: str, claims: list[list[Any]]) -> dict[str, Any]:
    items = []
    for pair in claims:
        value, source = pair
        if not isinstance(value, str) or not isinstance(source, dict):
            continue
        ev = deepcopy(source)
        ev["field"] = field_id
        ev["item_value"] = value
        ev["atomic"] = True
        ev["source_binding"] = "claim-specific"
        items.append({"value": value, "evidence": [ev],
                      "confidence": 0.86, "claim_type": "fact",
                      "assertion_status": "CONFIRMADO"})
    return {"value": [x["value"] for x in items], "items": items,
            "evidence": [], "confidence": 0.86, "claim_type": "fact",
            "assertion_status": "CONFIRMADO"}


def _safe_research_merge(current: dict[str, Any], new: dict[str, Any]) -> dict[str, Any]:
    """Never replace an accredited scalar with a different claim.
    
    The same category can be described by multiple sources, but only list-valued
    fields are additive. A scalar text is immutable unless it is empty.
    """
    old_value = current.get("value")
    new_value = new.get("value")
    if old_value not in (None, "", [], {}) and not isinstance(old_value, list):
        candidates = new_value if isinstance(new_value, list) else [new_value]
        if not any(canonical(old_value) == canonical(value) for value in candidates):
            return current
        return merge_field(current, {**new, "value": old_value})
    return merge_field(current, new)


def _channel_row(data, section, name, aliases=(), *, create=False):
    """Match only explicit names/aliases; do not merge parent and subsidiary."""
    keys = {canonical(n) for n in (name, *aliases)}
    matches = [r for r in data.get(section, []) if canonical(r.get("name")) in keys]
    exact = [r for r in matches if canonical(r.get("name")) == canonical(name)]
    if len(exact) == 1:
        return exact[0]
    if len(matches) == 1:
        return matches[0]
    if matches or not create:
        return None
    kind = "integrator" if section == "integrators" else "distributor"
    row = {"id": stable_id(kind, name), "name": name, "fields": {}, "evidence": []}
    data.setdefault(section, []).append(row)
    return row


def _channel_attach(row, field_id, value, source, confidence):
    """Add exact claim evidence without promoting unrelated legacy items."""
    fields = row.setdefault("fields", {})
    old = fields.get(field_id) or {}
    previous = old.get("value")
    if (field_id == "revenue" and previous not in (None, "", [], {})
            and not isinstance(previous, list)
            and str(previous).strip() != str(value).strip()):
        return _channel_attach(row, "revenue_observations", value, source, confidence)
    values = previous if isinstance(previous, list) else (
        [previous] if previous not in (None, "", [], {}) else [])
    exact = next((v for v in values if canonical(v) == canonical(value)), value)
    if values and not isinstance(previous, list) and field_id == "scope":
        if canonical(previous) != canonical(value):
            return False
    ev = {**source, "field": field_id, "item_value": exact, "atomic": True,
          "source_binding": "claim-specific", "researched_entity": row["name"]}
    existing = [*old.get("evidence", []), *[
        e for item in old.get("items") or [] if canonical(item.get("value")) == canonical(exact)
        for e in item.get("evidence") or []]]
    if any(e.get("url") == ev["url"] and e.get("field") == field_id
           and e.get("item_value") == exact and e.get("researched_entity") == row["name"]
           for e in existing):
        return False
    # Revenue is a period-qualified observation, not a timeless scalar.
    keep_scalar = (field_id == "scope" or
                   (field_id == "revenue" and previous not in (None, "", [], {})))
    new_value = exact if keep_scalar and not isinstance(previous, list) else [exact]
    spec = {"value": new_value, "evidence": [ev], "confidence": confidence,
            "claim_type": "fact", "assertion_status": "CONFIRMADO",
            "items": [{"value": exact, "evidence": [ev], "confidence": confidence,
                       "claim_type": "fact", "assertion_status": "CONFIRMADO"}]}
    merged = merge_field(old, spec)
    # merge_field decorates all items; preserve untouched confidence and provenance.
    original_items = {canonical(it.get("value")): it for it in old.get("items") or []
                      if isinstance(it, dict)}
    for index, item in enumerate(merged.get("items") or []):
        key = canonical(item.get("value"))
        if key != canonical(exact):
            if key in original_items:
                merged["items"][index] = deepcopy(original_items[key])
            else:
                item["confidence"] = old.get("confidence", .5)
                item["fact_confidence"] = old.get("fact_confidence", .5)
                item["confidence_band"] = old.get("confidence_band", "low")
                item["assertion_status"] = old.get("assertion_status", "PENDIENTE_DE_CONTRASTAR_AFIRMACION")
    fields[field_id] = merged
    return True


def apply_iberian_channel_sources(data: dict[str, Any]) -> dict[str, int]:
    """Bind reviewed Spanish channel facts in both directions, independently."""
    registry = read_json("config/current/iberian_channel_sources.json", {})
    stats = {"channel_revenue_observations": 0, "channel_relation_bindings": 0}
    for fact in registry.get("financial", []):
        section = fact["section"]
        if section not in {"distributors", "integrators"}:
            continue
        row = _channel_row(data, section, fact["name"], fact.get("aliases", []))
        if row is not None:
            stats["channel_revenue_observations"] += _channel_attach(
                row, "revenue", fact["value"], fact["source"], .76)
    for fact in registry.get("relations", []):
        section = fact["section"]
        if section not in {"distributors", "integrators"}:
            continue
        vendor = _channel_row(data, "manufacturers", fact["vendor"])
        if vendor is None:
            continue
        if non_vendor_reason(vendor["name"]):
            continue
        row = _channel_row(data, section, fact["name"], fact.get("aliases", []), create=True)
        if row is None:
            continue
        source = {**fact["source"], "scope_provenance": "claim-specific"}
        confidence = .9 if source.get("official") else .73
        if fact["scope"] == "ES + PT":
            source["scope"] = "IBERIA"
        stats["channel_relation_bindings"] += _channel_attach(
            row, "vendor_relations", vendor["name"], source, confidence)
        stats["channel_relation_bindings"] += _channel_attach(
            vendor, section, row["name"], source, confidence)
        if not (row.get("fields") or {}).get("scope", {}).get("value"):
            _channel_attach(row, "scope", fact["scope"], source, confidence)
    return stats


def apply_reviewed_section_facts(data):
    from .research.portfolio_notices import apply_notices
    apply_notices(data, read_json("config/current/portfolio_notices.json", []))
    for catalogue in read_json("config/current/reviewed_catalogues.json", []):
        row = _channel_row(data,"distributors",catalogue["name"])
        if row is None:
            continue
        official = catalogue.get("official",False)
        source = {"source":row["name"] if official else "IT Channel Portugal",
                  "title":row["name"]+" · catálogo de distribuição em Portugal",
                  "url":catalogue["url"], "scope":"PT", "scope_provenance":"claim-specific",
                  "retrieved_at":"2026-12-03","official":official,"classification":"public",
                  "source_grade":"A" if official else "B","source_type":"regional-channel-directory",
                  "provenance_origin":"PUBLIC_PRIMARY" if official else "PUBLIC_SECONDARY",
                  "freshness_status":"current"}
        for brand in catalogue["brands"]:
            _channel_attach(row,"vendor_relations",brand,source,.9 if official else .78)
            vendor = _channel_row(data,"manufacturers",brand)
            if vendor and vendor["fields"].get("westcon_portugal",{}).get("value") is True:
                _channel_attach(row,"westcon_overlap",brand,source,.9 if official else .78)
                _channel_attach(vendor,"distributors",row["name"],source,.9 if official else .78)
    registry = read_json("config/current/reviewed_section_facts.json", {})
    by_name = {(section, canonical(row["name"])): row for section in
               ("manufacturers", "integrators", "trends", "architectures", "clients_private")
               for row in data.get(section, [])}
    for record in registry.get("records", []):
        row = by_name.get((record["section"], canonical(record["name"])))
        if row is None:
            continue
        for field, claims in record["fields"].items():
            for value in claims:
                source = {"source": record["source"], "url": record["url"],
                          "title": f'{record["source"]} · {value}', "description": record.get("description", value),
                          "retrieved_at": record.get("reviewed_on", registry["reviewed_on"]), "official": True,
                          "provenance_origin": "PUBLIC_PRIMARY", "source_grade": "A",
                          "source_type": "reviewed-primary-document", "classification": "public",
                          "freshness_status": "current", "scope": record.get("scope", "GLOBAL")}
                if record.get("scope"):
                    source["scope_provenance"] = "claim-specific"
                if field == "vendors" and record["section"] == "architectures" and "reviewed_layers" in record["fields"]:
                    source["verification_method"] = "documented-product-capability-in-named-layer"
                _channel_attach(row, field, value, source, .9)


def apply_verified_research(data: dict[str, Any]) -> dict[str, int]:
    registry = read_json("config/current/verified_research_20261113.json", {})
    stats = {"manufacturer_values_added": 0, "trend_values_added": 0,
             "architecture_values_added": 0, "rows_enriched": 0,
             "existing_claims_accredited": 0}
    if not isinstance(registry, dict):
        return stats
    by_section = registry.get("entities") or {}
    for section, names in by_section.items():
        if section != "manufacturers":
            continue
        for row in data.get(section) or []:
            specs = names.get(row.get("name")) or {}
            if not specs:
                continue
            fields = row.setdefault("fields", {})
            touched = False
            for field_id, claims in specs.items():
                existing = fields.get(field_id) or {}
                old = {canonical(x) for x in (
                    existing.get("value") if isinstance(existing.get("value"), list)
                    else ([existing.get("value")] if existing.get("value") else [])
                )}
                facts = _claim_field(field_id, claims)
                fields[field_id] = _safe_research_merge(existing, facts)
                result_value = fields[field_id].get("value")
                actual = result_value if isinstance(result_value, list) else ([result_value] if result_value else [])
                newly = sum(1 for value in actual if canonical(value) not in old)
                stats["manufacturer_values_added"] += newly
                touched |= bool(newly)
            stats["rows_enriched"] += int(touched)

    # Topic evidence is attached to one *exact* field and claim; a report about
    # Zero Trust cannot substantiate an unrelated revenue, market-share or linecard.
    for section, counter in (("trends", "trend_values_added"),
                             ("architectures", "architecture_values_added")):
        rules = [rule for rule in registry.get("topic_rules") or []
                 if rule.get("section") == section]
        for row in data.get(section) or []:
            name = str(row.get("name") or "")
            fields = row.setdefault("fields", {})
            touched = False
            for rule in rules:
                pattern = str(rule.get("pattern") or "")
                if not pattern or not re.search(pattern, name, re.IGNORECASE):
                    continue
                field_id = str(rule.get("field") or "")
                if field_id not in (("sources", "drivers", "observed") if section == "trends"
                                    else ("analyst_basis", "principles", "context")):
                    continue
                claims = rule.get("values") or []
                old_field = fields.get(field_id) or {}
                old = {canonical(x) for x in (
                    old_field.get("value") if isinstance(old_field.get("value"), list)
                    else ([old_field.get("value")] if old_field.get("value") else [])
                )}
                fields[field_id] = _safe_research_merge(old_field, _claim_field(field_id, claims))
                result_value = fields[field_id].get("value")
                actual = result_value if isinstance(result_value, list) else ([result_value] if result_value else [])
                added = sum(1 for value in actual if canonical(value) not in old)
                stats[counter] += added
                touched |= bool(added)
            stats["rows_enriched"] += int(touched)
    # Backfill the source for an ALREADY present, exact vendor assertion.
    # This is not category similarity, a discovered partner or a generated
    # competitor. The official page must name the product/vendor's role.
    # Do not fabricate new layer memberships or missing market participants.
    structured = read_json("config/current/historical_structured_verified.json", {})
    exact_sources = list(registry.get("existing_claim_sources") or [])
    exact_sources.extend(structured.get("existing_claim_sources") or [])
    historical_market = read_json("config/current/verified_historical_market_20261114.json", {})
    exact_sources.extend(historical_market.get("existing_claim_sources") or [])
    historical_peers = read_json("config/current/verified_historical_peer_20261114.json", {})
    exact_sources.extend(historical_peers.get("existing_claim_sources") or [])
    issuer_competitors = read_json("config/current/verified_issuer_competitors_20261114.json", {})
    exact_sources.extend(issuer_competitors.get("existing_claim_sources") or [])
    topic_market = read_json("config/current/verified_historical_topic_markets_20261114.json", {})
    exact_sources.extend(topic_market.get("existing_claim_sources") or [])
    semantic_history = read_json("config/current/historical_semantic_verified.json", {})
    exact_sources.extend(semantic_history.get("existing_claim_sources") or [])
    for claim in exact_sources:
        section = str(claim.get("section") or "")
        field_id = str(claim.get("field") or "")
        # Historic source registries can contain an individually fetched URL
        # for a product category or menu text. Preserve the registry record,
        # but never resurrect it as a manufacturer relationship in canonical.
        if (section in {"distributors", "integrators"}
                and field_id in VENDOR_RELATION_FIELDS
                and non_vendor_reason(claim.get("value"))):
            continue
        # The semantic registry is a separately reviewed, exact historical
        # URL/excerpt assertion. All other registries retain their narrow scope.
        semantic_fields = {
            "manufacturers": {"capabilities", "distributors", "competitors", "recent_signals"},
            "distributors": {"services", "capabilities", "specializations", "technology_domains",
                             "training", "marketplace", "logistics", "financing", "verticals",
                             "vendor_relations", "linecard_remainder", "differential_capabilities",
                             "recent_signals", "public_cases"},
            "integrators": {"vendor_relations", "manufacturer_relations", "vendor_partnerships",
                            "partnerships", "capabilities", "specializations", "services",
                            "technology_domains", "technology_specializations", "service_portfolio",
                            "alliances", "recent_signals", "public_cases"},
            # The semantic checker also accredits exact first-party news.
            # Omitting recent_signals here made historical integration fail
            # after successfully verifying official Altri press releases.
            "clients_private": {"technology_signals", "hiring_signals", "recent_signals"},
            "trends": {"sources"},
            "architectures": {"analyst_basis"},
        }
        source = claim.get("source") or {}
        exact_semantic = (
            isinstance(source, dict)
            and source.get("source_type") == "historical-verified-excerpt"
            and str(source.get("verification_method") or "").startswith("VERIFIED_")
            and field_id in semantic_fields.get(section, set())
            and str(source.get("description") or "").startswith("Extracto de evidencia:")
        )
        if not exact_semantic and (section, field_id) not in {
            ("manufacturers", "competitors"),
            ("architectures", "vendors"),
            ("architectures", "context"),
            ("architectures", "principles"),
            ("trends", "market_players"),
        }:
            continue
        entity = str(claim.get("entity") or "")
        value = str(claim.get("value") or "")
        source = claim.get("source") or {}
        if not entity or not value or not isinstance(source, dict):
            continue
        for row in data.get(section) or []:
            if canonical(row.get("name")) != canonical(entity):
                continue
            field = (row.get("fields") or {}).get(field_id) or {}
            old_values = field.get("value") if isinstance(field.get("value"), list) else ([field.get("value")] if field.get("value") not in (None, "", []) else [])
            match = next((v for v in old_values if canonical(v) == canonical(value)), None)
            if match is None:
                # A manually audited product-alternative citation may recover a
                # missing historical competitor value. All other relationship
                # fields still require an existing exact assertion.
                url = str(source.get("url") or "")
                exact_historical = (
                    section == "manufacturers" and field_id == "competitors"
                    and (
                        (source.get("source_type") == "analyst-peer-review"
                         and url.startswith("https://www.gartner.com/reviews/product/")
                         and url.rstrip("/").endswith("/alternatives"))
                        or (source.get("source_type") == "analyst-market-comparison"
                            and source.get("verification_method") == "same-market-explicit-vendor-list"
                            and url.startswith("https://www.gartner.com/en/documents/"))
                        or (source.get("source_type") == "official-regulatory-filing"
                            and source.get("verification_method") == "issuer-identified-direct-competitor"
                            and (
                                (canonical(entity) == "audiocodes"
                                 and url.startswith("https://www.otcmarkets.com/filing/html"))
                                or (canonical(entity) == "ciena"
                                    and canonical(source.get("issuer")) == "ciena"
                                    and url == "https://www.sec.gov/Archives/edgar/data/936395/000162828025056698/cien-20251101.htm")
                            ))
                    )
                )
                if not exact_historical and not exact_semantic:
                    continue
                match = value
            # Preserve the exact published spelling and all existing support.
            new = _claim_field(field_id, [[match, source]])
            if "value" in field and not isinstance(field.get("value"), list):
                # Scalar architecture assertions have field-level, not item-level,
                # provenance. Keep the original scalar and attach the exact proof.
                new = {**new, "value": match,
                       "evidence": list(new["items"][0]["evidence"])}
            row["fields"][field_id] = merge_field(field, new)
            stats["existing_claims_accredited"] += 1
            break
    return stats
