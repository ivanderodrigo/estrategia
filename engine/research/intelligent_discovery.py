"""Evidence-preserving, sector-aware intelligence queries for Westcon Iberia.

These queries are DISCOVERY leads, not facts. Competing in the same segment does
not establish a competitive relationship. The existing extraction/provenance
gates must corroborate a named vendor before populating any field.
"""
from __future__ import annotations
from typing import Any
from urllib.parse import urlsplit

HIGH_VALUE_FIELDS = {
    "competitors": ("competitors alternative vendors", "competidores alternativas fabricantes", "concorrentes fabricantes"),
    "integrators": ("certified partners systems integrators", "integradores partners certificados", "parceiros integradores"),
    "distributors": ("authorized distributors channel", "mayoristas distribución", "distribuidores parceiros"),
    "capabilities": ("product technical datasheet architecture", "soluciones tecnología documentación técnica", "soluções tecnologia"),
    "products_platforms": ("product technical datasheet architecture", "plataformas productos soluciones", "produtos plataformas"),
    "use_cases": ("use cases customer story", "casos de uso caso de éxito", "casos de uso sucesso"),
    "services": ("professional services managed services", "servicios profesionales gestionados", "serviços geridos"),
    "recent_signals": ("latest product announcements press release", "novedades lanzamiento nota de prensa", "notícias lançamento"),
    "vendor_relations": ("lista fabricantes marcas linecard", "vendor brands catalogue partnerships", "fabricantes distribuídos marcas parceiras"),
    "partner_program": ("channel partner program", "programa de partners", "programa de parceiros"),
    "certifications": ("technical certifications partner specializations", "certificaciones especializaciones", "certificações especializações"),
}
SOURCE_VARIANTS = (
    "comparative review independent analyst",
    "competitor comparison alternatives vendor",
    "market landscape networking cybersecurity cloud",
)


def _texts(field: Any, limit: int = 5) -> list[str]:
    if not isinstance(field, dict):
        return []
    value = field.get("value")
    values = value if isinstance(value, list) else [value]
    result = []
    for item in values:
        if not isinstance(item, str):
            continue
        text = " ".join(item.split()).strip()
        if 3 <= len(text) <= 72 and text.casefold() not in {"unknown", "por investigar", "sin dato"}:
            result.append(text)
        if len(result) >= limit:
            break
    return result


def _topics(row: dict[str, Any]) -> list[str]:
    fields = row.get("fields") or {}
    topics: list[str] = []
    for field in ("domain", "subcategories", "technology_domains", "capabilities", "services", "products_platforms", "known_architectures", "use_cases"):
        topics.extend(_texts(fields.get(field), limit=3 if field in {"domain", "subcategories"} else 2))
    # Keep short category/product descriptions only, not sentence-length claims.
    topics = [value for value in topics if len(value.split()) <= 8]
    seen: set[str] = set()
    output: list[str] = []
    for topic in topics:
        key = topic.casefold()
        if key not in seen and key != str(row.get("name") or "").casefold():
            seen.add(key)
            output.append(topic)
    return output[:12]



def _entity_official_hosts(row: dict[str, Any]) -> list[str]:
    """Derive site: restrictions only from entity-owned official evidence."""
    entity = str(row.get("name") or "").lower()
    keywords = [
        token for token in "".join(c if c.isalnum() else " " for c in entity).split()
        if len(token) >= 5 and token not in {"grupo", "group", "iberia", "espana",
                                             "portugal", "distribucion", "distribution"}
    ]
    if not keywords:
        return []
    evidence = list(row.get("evidence") or [])
    for field in (row.get("fields") or {}).values():
        if isinstance(field, dict):
            evidence.extend(field.get("evidence") or [])
            for item in field.get("items") or []:
                if isinstance(item, dict):
                    evidence.extend(item.get("evidence") or [])
    hosts: list[str] = []
    for ev in evidence:
        if not isinstance(ev, dict):
            continue
        source_type = str(ev.get("source_type") or ev.get("type") or "").lower()
        if not (ev.get("official") is True or "official" in source_type):
            continue
        host = (urlsplit(str(ev.get("url") or "")).hostname or "").lower()
        if not host or host in hosts or not any(k in host.replace("-", "") for k in keywords):
            continue
        hosts.append(host)
    return hosts[:2]


def intelligent_discovery_queries(
    row: dict[str, Any],
    target_fields: list[str],
    *,
    section: str = "manufacturers",
    rotation: int = 0,
    limit: int = 8,
    market_rows: list[dict[str, Any]] | None = None,
) -> list[str]:
    """Generate context-aware, multilingual, cross-field discovery instructions.

    Seeded from the entity's existing technology taxonomy and historical leads.
    Contextual topics are not promoted or labeled as verified relationships.
    Rotate vocabulary across daily runs so the search does not get stuck.
    """
    entity = str(row.get("name") or "").strip()
    if not entity or limit <= 0:
        return []
    topics = _topics(row)
    if not topics:
        topics = ["cybersecurity", "networking", "cloud"]
    topics = topics[rotation % len(topics):] + topics[:rotation % len(topics)]
    targets = list(dict.fromkeys(target_fields))
    queries: list[str] = []
    def add(value: str) -> None:
        if value and value not in queries:
            queries.append(value)

    # Same-taxonomy vendors generate research hypotheses, never confirmed rivals.
    market_rows = market_rows or []
    own_topics = {topic.casefold() for topic in topics[:8]}
    peer_rows = []
    for candidate in market_rows:
        other = str(candidate.get("name") or "").strip()
        if not other or other.casefold() == entity.casefold():
            continue
        overlap = own_topics.intersection(topic.casefold() for topic in _topics(candidate))
        if overlap:
            peer_rows.append((len(overlap), other))
    peer_rows.sort(key=lambda item: (-item[0], item[1].casefold()))

    if "revenue" in targets and section in {"manufacturers", "distributors"}:
        add(f'"{entity}" ("full year financial results" OR "informe anual" OR "relatório e contas")')
        add(f'"{entity}" (facturación OR faturação) (España OR Portugal) ejercicio')
    if section == "manufacturers" and "integrators" in targets:
        country = ("España", "Portugal")[rotation % 2]
        add(f'"{entity}" ("partner locator" OR "find a partner" OR "partner directory") {country}')
    if section == "manufacturers" and "products_platforms" in targets:
        for host in _entity_official_hosts(row)[:1]:
            add(f'site:{host} (products OR plataformas OR datasheet) "{entity}"')

    if section == "manufacturers" and "competitors" in targets:
        if peer_rows:
            candidates = [name for _, name in peer_rows]
            for offset in range(min(2, len(candidates))):
                peer = candidates[(rotation + offset) % len(candidates)]
                add(f'"{entity}" vs "{peer}" independent comparison competitors')

        # Reserve dedicated vendor-discovery routes, even if the field is empty.
        topic = topics[0]
        add(f'"{entity}" "{topic}" competing vendors alternatives')
        add(f'"{entity}" "{topic}" competidores fabricantes alternativas')
        add(f'"{entity}" "{topic}" concorrentes fornecedores comparativo')
        for candidate in _texts((row.get("fields") or {}).get("competitors"), limit=3):
            if candidate.casefold() != entity.casefold():
                add(f'"{entity}" vs "{candidate}" "{topic}" comparison')
        for offset, context in enumerate(SOURCE_VARIANTS):
            add(f'"{entity}" "{topics[offset % len(topics)]}" {context}')

    if section in {"distributors", "integrators"} and {"vendor_relations", "westcon_overlap"}.intersection(targets):
        local_catalogues = (("fabricantes", "marcas distribuídas") if section == "distributors"
                            else ("partners tecnológicos", "parceiros tecnológicos"))
        for country, catalogue in zip(("España", "Portugal"), local_catalogues):
            add(f'"{entity}" "{catalogue}" {country}')
        for host in _entity_official_hosts(row):
            add(f'site:{host} (fabricantes OR parceiros OR alianzas OR fornecedores)')

    if section in {"distributors", "integrators"} and "vendor_relations" in targets and market_rows:
        # Rotate all indexed manufacturers through official linecards, ES and PT.
        known = sorted({str(v.get("name") or "").strip() for v in market_rows
                        if str(v.get("name") or "").strip()})
        for offset in range(min(2, len(known))):
            vendor = known[(rotation + offset) % len(known)]
            for host in _entity_official_hosts(row)[:1]:
                add(f'site:{host} "{vendor}" fabricante partner marca')
            add(f'"{entity}" "{vendor}" official distributor partner linecard')

    if section == "distributors" and any(
        field in targets for field in ("vendor_relations", "westcon_overlap", "competitor_vendor_overlap")
    ):
        # Put first-party linecards ahead of incidental co-mentions in industry press.
        for host in _entity_official_hosts(row):
            add(f'site:{host} fabricantes marcas vendors linecard portfolio')
            add(f'site:{host} cybersecurity networking cloud fabricantes distribuidor')
        add(f'"{entity}" "fabricantes" "marcas" distribuidor')
        add(f'"{entity}" "line card" "vendors" partner')
        add(f'"{entity}" "fabricantes" "ciberseguridad" "networking"')
        add(f'"{entity}" "fabricantes" "cloud" "data center"')
        for vendor in _texts((row.get("fields") or {}).get("vendor_relations"), limit=3):
            if vendor.casefold() != entity.casefold():
                add(f'"{entity}" "{vendor}" distribución autorizada marcas')

    if section in {"distributors", "integrators"} and "vendor_relations" in targets:
        # Use the entity's own official domains and technology footprint to
        # find linecards and alliance directories. A search result is still only
        # a URL lead; the canonical source/relationship gate remains mandatory.
        for host in _entity_official_hosts(row):
            add(f'site:{host} marcas fabricantes partners vendors')
            add(f'site:{host} linecard brand catalogue tecnologia networking cybersecurity')
        for context in topics[:2]:
            add(f'"{entity}" "{context}" marcas fabricantes alianzas')
            add(f'"{entity}" "{context}" certified partner vendors integrator')
        for known in _texts((row.get("fields") or {}).get("vendor_relations"), limit=2):
            add(f'"{entity}" "{known}" distribuidor integrador partner oficial')

    if section in {"trends", "architectures"}:
        # Analyst and standards publications are discovery leads, never automatic proof.
        # Search for the exact topic in specialist primary sources, not generic news.
        for host in ("gartner.com", "idc.com", "forrester.com",
                     "nist.gov", "enisa.europa.eu", "cisa.gov", "cloudsecurityalliance.org"):
            add(f'site:{host} "{entity}" research report architecture trends')
        add(f'"{entity}" 2026 2027 research adoption technology market')
        add(f'"{entity}" reference architecture technical guidance standards')

    if section in {"distributors", "integrators"} and any(
        field in targets for field in ("vendor_relations", "competitor_vendor_overlap", "westcon_overlap")
    ):
        # Query the FULL ecosystem and both ES/PT scopes. Do not infer relationships
        # from a category match: attribution requires the verified local linecard.
        add(f'"{entity}" fabricantes marcas catálogo completo listado')
        add(f'"{entity}" vendor linecard all brands partners')
        add(f'"{entity}" fabricantes parceiros marcas Portugal')
        add(f'"{entity}" manufacturer partner directory cybersecurity networking cloud')
        for host in _entity_official_hosts(row):
            add(f'site:{host} ("fabricantes" OR "marcas" OR "partners")')
            add(f'site:{host} ("vendors" OR "linecard" OR "brand")')

    if section in {"distributors", "integrators", "clients_private", "clients_public", "trends", "architectures"} and "recent_signals" in targets:
        add(f'"{entity}" actualidad tecnología ciberseguridad cloud networking')
        add(f'"{entity}" noticias proyectos transformación digital comunicado')
        add(f'"{entity}" press release technology infrastructure partnership')

    for idx, field in enumerate(targets):
        intents = HIGH_VALUE_FIELDS.get(field)
        if not intents:
            continue
        context = topics[(idx + rotation) % len(topics)]
        for offset, intent in enumerate(intents):
            add(f'"{entity}" "{context}" {intent}')
    return queries[:limit]
