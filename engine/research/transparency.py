"""Public, bounded observability of *research*, separate from factual evidence.

No query result, search suggestion, or historical citation is a verified fact.
The report is built from the actual private research ledger and canonical gap
backlog, so the UI never invents execution or source-success statistics.
"""

from __future__ import annotations

from collections import Counter
from typing import Any, Mapping
from urllib.parse import urlsplit

from ..knowledge_provenance import accrediting_evidence
from ..settings import RESEARCH_POLICY
from ..storage import read_json
from .coverage_slo import build_coverage_slo
from .planner import SYSTEMATIC_FIELD_TERMS, systematic_discovery_queries

SECTIONS = {
    "manufacturers": "Fabricantes",
    "distributors": "Mayoristas",
    "integrators": "Integradores",
    "clients_public": "Clientes públicos",
    "clients_private": "Clientes privados",
    "trends": "Tendencias",
    "architectures": "Arquitecturas",
}

LANE_PURPOSES = {
    "spain_channel_press": "Prensa de canal española: pistas de alianzas, cartera y servicios; confirmar en fuente primaria.",
    "portugal_channel_press": "Prensa de canal portuguesa: pistas ES/PT con comprobación de entidad y fecha.",
    "cybersecurity_media": "Noticias sectoriales sobre productos, proyectos y tecnologías de seguridad.",
    "technology_research": "Informes y materiales públicos sobre tendencias y arquitectura; comprobar metodología y fecha.",
    "public_procurement": "Pliegos, anuncios y adjudicaciones de contratación pública estructurada.",
    "procurement_bulletins_and_open_data": "Boletines oficiales y datos abiertos de contratación ES/PT.",
    "financial_filings": "Información financiera publicada por supervisores oficiales de mercados.",
    "cyber_security_public": "Organismos públicos de ciberseguridad para tendencias, riesgos y normativa técnica.",
}


def _safe_source_url(value: Any) -> str:
    url = str(value or "").strip()
    if not url.startswith("https://"):
        return ""
    try:
        parsed = urlsplit(url)
        if parsed.hostname and not parsed.username and not parsed.password:
            return url[:500]
    except ValueError:
        pass
    return ""


def _public_first_party_leads() -> list[dict[str, str]]:
    """Publish the exact first-party URLs the source router is configured for."""
    out: list[dict[str, str]] = []
    seen: set[tuple[str, str, str]] = set()
    for file in (
        "config/current/official_partner_source_leads.json",
        "config/current/linecard_source_leads.json",
        "config/current/official_service_source_leads.json",
    ):
        registry = read_json(file, {})
        for entry in registry.get("entries") or []:
            if not isinstance(entry, dict):
                continue
            section, entity = str(entry.get("section") or ""), str(entry.get("name") or "")
            url = _safe_source_url(entry.get("url"))
            key = (section, entity, url)
            if not url or key in seen:
                continue
            seen.add(key)
            out.append({
                "section": section[:45], "entity": entity[:140], "url": url,
                "scope": str(entry.get("scope") or entry.get("country") or "sin especificar")[:25],
                "reason": str(entry.get("reason") or entry.get("source_kind") or "Fuente primaria para comprobar el campo.")[:260],
                "registry": file.rsplit("/", 1)[-1].removesuffix(".json"),
            })
    return out


def _public_priorities(gaps: Mapping[str, Any], *, limit: int = 28) -> list[dict[str, Any]]:
    candidates = [
        row for row in (gaps.get("gaps") or [])
        if isinstance(row, dict)
        and row.get("section") in SECTIONS
        and row.get("priority_tier") in {"P0", "P1"}
        and row.get("research_mode") != "derive-from-supported-inputs"
        and row.get("gap_kind") != "derivation-support"
        and row.get("claim_class") == "EXTERNAL_FACT"
    ]
    candidates.sort(key=lambda row: (
        0 if row.get("priority_tier") == "P0" else 1,
        -float(row.get("priority_score") or 0),
        str(row.get("entity") or "").casefold(),
    ))
    by_section: Counter[str] = Counter()
    chosen: list[dict[str, Any]] = []
    seen: set[tuple[str, str, str]] = set()
    for row in candidates:
        section = str(row["section"])
        key = (section, str(row.get("entity") or ""), str(row.get("field") or ""))
        if key in seen or by_section[section] >= 6:
            continue
        seen.add(key)
        by_section[section] += 1
        strategy = row.get("source_strategy") or {}
        urls = [_safe_source_url(seed.get("url")) for seed in row.get("revalidation_seeds") or [] if isinstance(seed, dict)]
        queries = [str(q).strip()[:240] for q in strategy.get("query_hints") or [] if str(q).strip()]
        chosen.append({
            "section": section,
            "entity": str(row.get("entity") or "")[:140],
            "field": str(row.get("field") or "")[:80],
            "country_context": str(row.get("country_context") or "")[:40],
            "tier": row.get("priority_tier"),
            "status": str(row.get("public_status") or "not-researched")[:50],
            "attempts": max(0, int(row.get("attempts_completed") or 0)),
            "preferred_families": list(strategy.get("preferred_families") or [])[:4],
            "source_types": list(strategy.get("source_types") or [])[:4],
            "query_example": queries[0] if queries else "",
            "site_query_examples": systematic_discovery_queries(
                section, str(row.get("entity") or ""),
                [str(row.get("field") or "")], profile="deep",
                country_context=str(row.get("country_context") or ""),
            )[:4],
            "source_rationale": str(strategy.get("rationale") or "")[:350],
            "historical_source_to_revalidate": next((u for u in urls if u), ""),
        })
        if len(chosen) >= limit:
            break
    return chosen


def _radar(data: Mapping[str, Any]) -> list[dict[str, Any]]:
    observations: list[dict[str, Any]] = []
    for row in data.get("trends") or []:
        fields = row.get("fields") or {}
        urls: set[str] = set()
        supported_fields = 0
        for field in fields.values():
            if not isinstance(field, dict):
                continue
            evidences = list(field.get("evidence") or [])
            for item in field.get("items") or []:
                if isinstance(item, dict):
                    evidences.extend(item.get("evidence") or [])
            source_urls = {
                _safe_source_url(ev.get("url")) for ev in evidences
                if isinstance(ev, dict) and accrediting_evidence(ev)
            }
            source_urls.discard("")
            if source_urls:
                supported_fields += 1
                urls.update(source_urls)
        observations.append({
            "technology": str(row.get("name") or "")[:120],
            "linked_public_sources": len(urls),
            "fields_with_public_evidence": supported_fields,
            "status": "documented" if supported_fields else "needs-research",
        })
    return sorted(observations, key=lambda row: (
        -row["fields_with_public_evidence"], -row["linked_public_sources"], row["technology"].casefold()
    ))[:16]


def build_public_research_transparency(
    gaps: Mapping[str, Any],
    ledger: Mapping[str, Any],
    data: Mapping[str, Any],
    *,
    snapshot_at: str,
) -> dict[str, Any]:
    """A truthfully labelled operational report, never a claim accreditation."""
    query_rows = [r for r in ledger.get("query_audit") or [] if isinstance(r, dict)]
    result_rows = [r for r in ledger.get("results") or [] if isinstance(r, dict)]
    public_source_attempts = []
    for row in result_rows[:300]:
        url = _safe_source_url(row.get("url"))
        if not url:
            continue
        public_source_attempts.append({
            "section": str(row.get("section") or "")[:40],
            "entity": str(row.get("entity") or "")[:140],
            "url": url,
            "host": (urlsplit(url).hostname or "").casefold()[:120],
            "source_family": str(row.get("family") or "")[:40],
            "status": int(row.get("status") or 0),
            "relevant": bool(row.get("relevant")),
            "accepted_evidences": max(0, int(row.get("accepted") or 0)),
            "error": str(row.get("error") or "")[:100],
        })
    source_yield = ledger.get("section_source_yield") or {}
    sample_only = not bool(source_yield)
    if sample_only:
        source_yield = {}
        for row in result_rows:
            section = str(row.get("section") or "unknown")
            item = source_yield.setdefault(section, {"urls_attempted": 0, "pages_relevant": 0, "accepted_evidences": 0, "pages_unavailable": 0})
            item["urls_attempted"] += 1
            item["pages_relevant"] += int(bool(row.get("relevant")))
            item["accepted_evidences"] += max(0, int(row.get("accepted") or 0))
            item["pages_unavailable"] += int(bool(row.get("error")))

    planned = int(ledger.get("planned_entities") or 0)
    processed = sum(int(x or 0) for x in (ledger.get("processed_sections") or {}).values())
    actual_queries = []
    # Expose the genuine executed query records (bounded), not merely a vague
    # list of possible websites. The private ledger remains the source of truth.
    public_query_log = []
    for row in query_rows[:900]:
        public_query_log.append({
            "section": str(row.get("section") or "")[:40],
            "entity": str(row.get("entity") or "")[:140],
            "fields": [str(v)[:80] for v in (row.get("fields") or [])[:4]],
            "query": str(row.get("query") or "")[:240],
            "providers": [str(v)[:40] for v in (row.get("providers") or [])[:3]],
            "providers_skipped": [str(v)[:40] for v in (row.get("providers_skipped") or [])[:3]],
            "selected_hosts": [str(v)[:100] for v in (row.get("selected_hosts") or [])[:5]],
            "selected_urls": max(0, int(row.get("selected_urls") or 0)),
            "outcome": str(row.get("outcome") or "unknown")[:60],
            "cache_hits": max(0, int(row.get("cache_hits") or 0)),
        })
    # Sample different entities/families; this is not an exhaustive public log.
    seen: set[tuple[str, str]] = set()
    for row in query_rows:
        key = (str(row.get("section") or ""), str(row.get("entity") or ""))
        if key in seen or len(actual_queries) >= 18:
            continue
        seen.add(key)
        actual_queries.append({
            "section": key[0], "entity": key[1][:140],
            "query": str(row.get("query") or "")[:240],
            "fields": [str(v)[:80] for v in (row.get("fields") or [])[:4]],
            "providers": list(row.get("providers") or [])[:3],
            "providers_skipped": list(row.get("providers_skipped") or [])[:3],
            "selected_hosts": list(row.get("selected_hosts") or [])[:5],
            "selected_urls": int(row.get("selected_urls") or 0),
            "outcome": str(row.get("outcome") or "unknown"),
        })
    query_policy = RESEARCH_POLICY.get("query_discovery") or {}
    systematic = RESEARCH_POLICY.get("systematic_discovery") or {}
    return {
        "version": 1,
        "snapshot_generated_at": snapshot_at,
        "research_started_at": ledger.get("started_at"),
        "research_finished_at": ledger.get("finished_at"),
        "profile": ledger.get("profile"),
        "stop_reason": ledger.get("stop_reason"),
        "principle": "Las búsquedas producen candidatos; solo las páginas recuperadas y asociadas a un dato concreto pueden acreditarlo.",
        "funnel": {
            "entities_planned": planned,
            "entities_processed": processed,
            "processing_coverage_pct": round(100 * processed / planned, 1) if planned else None,
            "entities_timeboxed": int(ledger.get("entities_timeboxed") or 0),
            "entity_time_budget_s": int(ledger.get("entity_time_budget_s") or 0),
            "search_queries_attempted": int(ledger.get("search_queries_attempted") or 0),
            "search_queries_succeeded": int(ledger.get("search_queries_succeeded") or 0),
            "search_provider_failures": int(ledger.get("search_provider_failures") or 0),
            "search_provider_circuit_skips": int(ledger.get("search_provider_circuit_skips") or 0),
            "search_targets_skipped_all_providers_unavailable": int(ledger.get("search_discovery_skipped_all_providers_unavailable") or 0),
            "official_sitemaps_queued": int(ledger.get("official_sitemaps_queued") or 0),
            "official_sitemap_urls_selected": int(ledger.get("official_sitemap_urls_selected") or 0),
            "opportunistic_official_fields_enriched": int(ledger.get("opportunistic_official_fields_enriched") or 0),
            "urls_discovered": int(ledger.get("search_urls_discovered") or 0),
            "url_fetch_attempts": int(ledger.get("fetch_attempts") or 0),
            "pages_relevant": int(ledger.get("pages_relevant") or 0),
            "accepted_evidences": int(ledger.get("accepted_evidences") or 0),
            "values_added": int(ledger.get("values_added") or 0),
        },
        "section_source_yield": source_yield,
        "section_yield_is_sample_only": sample_only,
        "processed_sections": dict(ledger.get("processed_sections") or {}),
        "planned_sections": dict(ledger.get("planned_sections") or {}),
        "source_hosts_attempted_unique": ledger.get("source_hosts_attempted_unique"),
        "top_source_hosts": list(ledger.get("top_source_hosts") or [])[:15],
        "research_campaign": dict(ledger.get("research_campaign") or {}),
        "search_strategy": {
            "providers": list(query_policy.get("providers") or []),
            "profile_budgets": query_policy.get("budgets") or {},
            "source_lanes": systematic.get("lanes") or {},
            "field_search_terms": {
                field: list(terms) for field, terms in sorted(SYSTEMATIC_FIELD_TERMS.items())
            },
            "source_lane_purposes": LANE_PURPOSES,
            "query_allocation": (
                "Por entidad se intercalan búsquedas de valores exactos, consultas con site:dominio "
                "de canales especializados, contexto y búsquedas generales. Se limita el número "
                "real por perfil y plazo; generar una consulta no significa ejecutarla."
            ),
            "acceptance_criteria": [
                "El documento es recuperable y su URL supera controles de seguridad.",
                "La fuente se atribuye a la entidad correcta (sin confundir homónimos ni países).",
                "El contenido sostiene explícitamente el valor y campo concretos de la afirmación.",
                "La evidencia conserva URL y contexto; una mención aislada, noticia de empleo o resultado de buscador no confirma una alianza.",
            ],
            "rejection_criteria": [
                "Resultado de búsqueda sin página recuperada o sin contexto suficiente.",
                "Página de entidad homónima, geografía equivocada o fuente ajena al dato.",
                "Relación inferida únicamente por coincidencia de tecnologías o palabras clave.",
                "Documento inaccesible, fecha o unidad económica no sustentada.",
            ],
            "verification_steps": [
                "Priorizar el hueco por valor y posibilidad de verificación",
                "Abrir fuentes oficiales y referencias históricas en su contexto",
                "Buscar la entidad en directorios, licitaciones y publicaciones específicas",
                "Descartar resultados fuera de tema y fuentes no atribuibles",
                "Extraer afirmaciones literales y comprobar entidad, campo y valor",
                "Conservar solo acreditaciones; mantener aparte los indicios y fallos",
            ],
        },
        "coverage_slo": build_coverage_slo(gaps),
        "search_provider_health": dict(ledger.get("search_provider_health") or {}),
        "configured_first_party_leads": _public_first_party_leads(),
        "executed_query_examples": actual_queries,
        "executed_query_log": public_query_log,
        "executed_query_log_count": len(query_rows),
        "executed_query_log_truncated": len(query_rows) > len(public_query_log),
        "executed_query_log_available": bool(query_rows),
        "source_attempt_log": public_source_attempts,
        "source_attempt_log_total": int(ledger.get("result_rows_total") or len(result_rows)),
        "source_attempt_log_truncated": bool(ledger.get("results_truncated")) or int(ledger.get("result_rows_total") or len(result_rows)) > len(public_source_attempts),
        "priorities": _public_priorities(gaps),
        "technology_radar": _radar(data),
        "backlog": {
            "total": int(gaps.get("total_gaps") or 0),
            "debt_breakdown": dict(gaps.get("debt_breakdown") or {}),
            "tiers": dict((gaps.get("business_priority") or {}).get("tiers") or {}),
        },
        "disclaimer": "Los resultados de búsqueda, rutas, prioridades y temas vigilados no son hechos acreditados ni previsiones de mercado.",
    }
