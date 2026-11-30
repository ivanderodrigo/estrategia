"""Buyer-bound, official TED CPV classification for public demand signals.

The procedure's CPV code is verified independently against the original TED
Search API result. The exact human-readable label comes from the European
Commission's published CPV code list. This does not describe the buyer's
installed stack, an award to Westcon, a live opportunity or a vendor relation.
"""

from __future__ import annotations

import re
from collections import Counter
from typing import Any

from engine.enrichment import merge_field
from engine.knowledge_provenance import typed_evidence_sufficient
from engine.model import canonical


CPV_VOCABULARY_URL = "https://docs.ted.europa.eu/eforms/latest/reference/code-lists/cpv.html"

# Exact eight-digit codes and labels checked against TED's first-party code
# list, not estimated from a prefix. Deliberately exclude non-IT and ambiguous
# CPVs, and never translate broad IT services into cloud/cyber/AI deployment.
IT_CPV_LABELS: dict[str, str] = {
    "30200000": "Computer equipment and supplies",
    "30210000": "Data-processing machines (hardware)",
    "30213000": "Personal computers",
    "30213100": "Portable computers",
    "30213300": "Desktop computer",
    "30230000": "Computer-related equipment",
    "30231000": "Computer screens and consoles",
    "32420000": "Network equipment",
    "32500000": "Telecommunications equipment and supplies",
    "48000000": "Software package and information systems",
    "48200000": "Networking, Internet and intranet software package",
    "48218000": "License management software package",
    "48730000": "Security software package",
    "48800000": "Information systems and servers",
    "48900000": "Miscellaneous software package and computer systems",
    "72000000": "IT services: consulting, software development, Internet and support",
    "72200000": "Software programming and consultancy services",
    "72220000": "Systems and technical consultancy services",
    "72222300": "Information technology services",
    "72224000": "Project management consultancy services",
    "72246000": "Systems consultancy services",
    "72253200": "Systems support services",
    "72260000": "Software-related services",
    "72263000": "Software implementation services",
    "72267000": "Software maintenance and repair services",
    "72267100": "Maintenance of information technology software",
    "72268000": "Software supply services",
    "72317000": "Data storage services",
    "72400000": "Internet services",
    "72416000": "Application service providers",
    "72500000": "Computer-related services",
    "72514000": "Computer facilities management services",
    "72600000": "Computer support and consultancy services",
    "72610000": "Computer support services",
    "72611000": "Technical computer support services",
    "72710000": "Local area network services",
}

_TED_URL = re.compile(r"^https://ted\.europa\.eu/en/notice/-/detail/([0-9]{1,8}-20[0-9]{2})$")


def _verified_cpv_items(row: dict[str, Any]):
    fields = row.get("fields") or {}
    numbers = (fields.get("notice_id") or {}).get("value") or []
    numbers = numbers if isinstance(numbers, list) else [numbers]
    valid_numbers = {str(number) for number in numbers if re.fullmatch(r"[0-9]{1,8}-20[0-9]{2}", str(number))}
    owner = str(row.get("name") or "")
    if not owner.strip():
        return
    for item in (fields.get("cpv_codes") or {}).get("items") or []:
        if not isinstance(item, dict):
            continue
        code = str(item.get("value") or "")
        if code not in IT_CPV_LABELS:
            continue
        for ev in item.get("evidence") or []:
            if not isinstance(ev, dict):
                continue
            match = _TED_URL.fullmatch(str(ev.get("url") or ""))
            if not match or match.group(1) not in valid_numbers:
                continue
            if not (
                ev.get("official") is True
                and ev.get("method") == "ted-search-api-v3-exact-cpv"
                and ev.get("source_type") == "official-procurement-api"
                and ev.get("source_binding") == "atomic-item"
                and ev.get("atomic") is True
                and ev.get("field") == "cpv_codes"
                and ev.get("item_value") == code
                and canonical(ev.get("researched_entity")) == canonical(owner)
                and typed_evidence_sufficient(ev)
            ):
                continue
            yield code, ev
            break


def derive_verified_cpv_demand_signals(row: dict[str, Any], *, checked_date: str) -> Counter[str]:
    """Add only documentary CPV demand signals, with exact double provenance.

    Existing technology signals are kept; a second invocation changes nothing.
    Each code produces one narrowly worded, non-commercial signal.
    """
    fields = row.setdefault("fields", {})
    accepted: Counter[str] = Counter()
    for code, original in _verified_cpv_items(row):
        label = IT_CPV_LABELS[code]
        value = f"Licitación CPV {code}: {label}"
        current = fields.get("technology_signals") or {}
        if any(canonical(item.get("value")) == canonical(value) for item in current.get("items") or [] if isinstance(item, dict)):
            continue
        evidence = dict(original)
        evidence.update({
            "retrieved_at": checked_date,
            "description": (
                f"{row['name']} · anuncio TED {original['url'].rsplit('/', 1)[-1]} "
                f"· CPV verificado {code} · denominación oficial «{label}». "
                "Describe el objeto clasificado de la contratación, no un despliegue, "
                "fabricante implantado, adjudicación ni oportunidad comercial vigente."
            ),
            "method": "ted-verified-cpv-taxonomy-v1",
            "vocabulary_url": CPV_VOCABULARY_URL,
            "derivation_rule": "exact-TED-CPV-code ∩ official-TED-CPV-vocabulary",
            "derived_from_field": "cpv_codes",
            "derived_from_value": code,
            "researched_entity": row["name"],
            "field": "technology_signals",
            "item_value": value,
            "item_key": canonical(value),
            "matched_terms": [code, label],
            "source_binding": "claim-specific",
            "atomic": True,
            "accrediting": True,
        })
        fields["technology_signals"] = merge_field(current, {
            "value": [value],
            "items": [{"value": value, "evidence": [evidence], "confidence": 0.91,
                       "claim_type": "signal", "assertion_status": "SEÑAL"}],
            "confidence": 0.91,
            "claim_type": "signal",
            "assertion_status": "SEÑAL",
            "qualifier": (
                "Clasificación CPV de una contratación pública publicada en TED; "
                "no prueba tecnología instalada, venta ni participación de Westcon."
            ),
        })
        accepted["technology_signals"] += 1
    return accepted
