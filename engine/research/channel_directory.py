"""Conservative structured adapter for official channel directories.

The first adapter targets AudioCodes' documented EMEA card format. A generic
partner mention, technology alliance, global directory title or nearby country
is not sufficient. Every accepted row has a vendor-owned detail link and the
same visible card contains the exact name, role and Spanish/Portuguese location.
"""
from __future__ import annotations

import re
from urllib.parse import urlsplit

from ..model import canonical
from ..verified_research import _channel_attach
from .documents import Document

AUDIOCODES_PATH = "/partners/locators/channel-partner-locator/europe-middle-east-africa"
ROLE = r"(?:(?:platinum|gold|silver|authorized|certified)\s+(?:partner|distributor|reseller)|distributor|reseller|system integrator|managed service provider)"


def ingest_channel_directory(data, manufacturer, document: Document, observed_on: str):
    counts = {"records": 0, "bindings": 0, "values_added": 0}
    parsed = urlsplit(document.url)
    # Never infer official ownership from a redirect or a source label alone.
    if (canonical(manufacturer.get("name")) != "audiocodes"
            or parsed.scheme != "https"
            or parsed.hostname not in {"www.audiocodes.com", "audiocodes.com"}
            or parsed.path.rstrip("/") != AUDIOCODES_PATH):
        return counts
    known = {}
    for section in ("distributors", "integrators"):
        for row in data.get(section, []):
            key = canonical(row.get("name"))
            if key:
                known.setdefault(key, []).append((section, row))
    body = document.text
    for link in document.links:
        detail = urlsplit(link.url)
        label = link.label.strip()
        key = canonical(label)
        choices = known.get(key, [])
        if (len(choices) != 1 or len(label) < 3
                or detail.scheme != "https" or detail.hostname != parsed.hostname
                or not detail.path.startswith(AUDIOCODES_PATH + "/")):
            continue
        name_pattern = r"\s+".join(re.escape(part) for part in label.split())
        match = re.search(
            rf"\b(?P<role>{ROLE})\s+{name_pattern}\s+(?:{name_pattern}\s+)?"
            rf"(?P<city>[\w'’.-]+(?:\s+[\w'’.-]+){{0,4}}),\s*(?P<country>Spain|Portugal)\b",
            body, re.IGNORECASE,
        )
        if not match:
            continue
        role = match.group("role").casefold()
        section, row = choices[0]
        # An unspecified partner tier does not turn a known distributor into
        # an authorized distributor. Conversely, never classify a distributor
        # as an integrator merely because it appears in the directory.
        if (section == "distributors") != ("distributor" in role):
            continue
        scope = "ES" if match.group("country").casefold() == "spain" else "PT"
        evidence = {
            "source": "AudioCodes", "title": document.title or "AudioCodes EMEA channel directory",
            "url": document.url, "date": observed_on, "retrieved_at": observed_on,
            "description": match.group(0), "scope": scope, "scope_provenance": "claim-specific",
            "official": True, "source_grade": "A", "source_type": "official-partner-directory",
            "provenance_origin": "PUBLIC_PRIMARY", "classification": "public",
            "freshness_status": "current", "content_digest": document.content_digest,
            "verification_method": "official-directory-exact-card",
        }
        counts["records"] += 1
        for owner, field, value in ((manufacturer, section, row["name"]),
                                    (row, "vendor_relations", manufacturer["name"])):
            old = (owner.get("fields") or {}).get(field, {}).get("value")
            old = old if isinstance(old, list) else ([old] if old else [])
            if _channel_attach(owner, field, value, evidence, .9):
                counts["bindings"] += 1
                counts["values_added"] += int(canonical(value) not in {canonical(x) for x in old})
    return counts
