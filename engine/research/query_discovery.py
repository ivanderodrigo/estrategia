"""Discovery-only public web search for research targets.

Search engines are used only to discover candidate URLs. A search result never
accredits a claim: discovered pages still pass URL safety, entity/subject
binding, semantic extraction, typed provenance and atomic evidence promotion.
"""
from __future__ import annotations

import hashlib
import re
import time
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from typing import Any, Iterable
from collections import Counter
from urllib.parse import parse_qs, unquote, urlparse

import requests

from ..model import canonical
from .provider_health import (
    available as provider_available, observe as observe_provider, ranked_providers,
)
from .security import UnsafeUrl, validate_public_url
from .sources import SourceSeed, family_from_url

BING_RSS = "https://www.bing.com/search"
DUCKDUCKGO_HTML = "https://html.duckduckgo.com/html/"

SEARCH_HOSTS = {
    "bing.com", "www.bing.com",
    "duckduckgo.com", "www.duckduckgo.com", "html.duckduckgo.com",
}
IGNORED_RESULT_HOSTS = {
    "facebook.com", "www.facebook.com", "instagram.com", "www.instagram.com",
    "linkedin.com", "www.linkedin.com", "x.com", "www.x.com", "twitter.com",
    "www.twitter.com", "youtube.com", "www.youtube.com",
}
DISCOVERY_FILTER_VERSION = "subject-bound-results-v2"
SUBJECT_STOPWORDS = {
    "de", "del", "do", "da", "dos", "das", "la", "el", "los", "las",
    "and", "the", "for", "of", "sa", "sl", "sau", "ltd", "inc",
    "spain", "espana", "portugal", "iberia", "servicios", "servicos",
    "ministerio", "ministry",
    "grupo", "group", "empresa", "company", "services", "solutions",
}


class _LinkParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.hrefs: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.casefold() != "a":
            return
        href = next((value for key, value in attrs if key.casefold() == "href" and value), None)
        if href:
            self.hrefs.append(href)


class _DuckResultParser(HTMLParser):
    """Read only real search-result cards, never navigation/sidebar anchors."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.results: list[dict[str, str]] = []
        self._result_anchor = False
        self._snippet_tag = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        classes = (values.get("class") or "").split()
        if tag == "a" and ("result__a" in classes or "result-link" in classes):
            self.results.append({"url": str(values.get("href") or ""), "title": "", "snippet": ""})
            self._result_anchor = True
        elif tag in {"a", "div", "span"} and "result__snippet" in classes and self.results:
            self._snippet_tag = tag

    def handle_data(self, data: str) -> None:
        if not self.results:
            return
        if self._result_anchor:
            self.results[-1]["title"] += data + " "
        elif self._snippet_tag:
            self.results[-1]["snippet"] += data + " "

    def handle_endtag(self, tag: str) -> None:
        if tag == "a" and self._result_anchor:
            self._result_anchor = False
        if tag == self._snippet_tag:
            self._snippet_tag = ""


def _query_subject(query: str) -> str:
    """The first quoted term in our planned searches is the target entity."""
    match = re.search(r'"([^"\n]{2,140})"', query)
    return canonical(match.group(1)) if match else ""


def _result_matches_subject(query: str, title: str, description: str, url: str) -> bool:
    """Reject irrelevant search hits before they consume an entity's page budget.

    Exact names and distinctive multi-token forms are accepted, or an exact
    entity-owned hostname. Search result labels are routing clues only and
    never graduate to factual evidence.
    """
    subject = _query_subject(query)
    if not subject:
        return True
    text = f" {canonical(title + ' ' + description)} "
    if f" {subject} " in text:
        return True
    tokens = [word for word in subject.split() if len(word) >= 4 and word not in SUBJECT_STOPWORDS]
    if len(tokens) >= 2 and sum(f" {word} " in text for word in tokens[:5]) >= 2:
        return True
    if len(tokens) == 1 and len(tokens[0]) >= 5 and f" {tokens[0]} " in text:
        return True
    host = (urlparse(url).hostname or "").casefold().removeprefix("www.")
    joined = "".join(subject.split())
    if len(joined) >= 5 and joined in host.replace("-", ""):
        return True
    acronym_tokens = [word for word in subject.split() if word not in {
        "de", "del", "do", "da", "dos", "das", "la", "el", "the", "of",
        "sa", "sl", "epe", "ltd", "inc", "spain", "portugal",
    }]
    acronym = "".join(word[0] for word in acronym_tokens)
    if 3 <= len(acronym) <= 8 and (
        f" {acronym} " in text or host.split(".")[0] == acronym
    ):
        return True
    return False


def _unwrap_duckduckgo(raw: str) -> str:
    if raw.startswith("//"):
        raw = "https:" + raw
    parsed = urlparse(raw)
    if "duckduckgo.com" not in (parsed.hostname or "").casefold():
        return raw
    query = parse_qs(parsed.query)
    wrapped = (query.get("uddg") or [""])[0]
    return unquote(wrapped) if wrapped else ""


def _safe_result_url(raw: str) -> str:
    raw = _unwrap_duckduckgo(str(raw or "").strip())
    if not raw.startswith(("http://", "https://")):
        return ""
    try:
        url = validate_public_url(raw)
    except UnsafeUrl:
        return ""
    host = (urlparse(url).hostname or "").casefold()
    if not host or host in SEARCH_HOSTS or host in IGNORED_RESULT_HOSTS:
        return ""
    return url


def _parse_bing_rss(raw: str, query: str = "") -> list[str]:
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        return []
    output: list[str] = []
    for item in root.findall(".//item"):
        link = item.findtext("link") or ""
        safe = _safe_result_url(link)
        if safe and _result_matches_subject(
            query, item.findtext("title") or "", item.findtext("description") or "", safe
        ):
            output.append(safe)
    return output


def _parse_duckduckgo_html(raw: str, query: str = "") -> list[str]:
    parser = _DuckResultParser() if query else _LinkParser()
    try:
        parser.feed(raw)
    except Exception:
        return []
    output: list[str] = []
    results = (
        parser.results if query else [{"url": url, "title": "", "snippet": ""} for url in parser.hrefs]
    )
    for result in results:
        href = result["url"]
        safe = _safe_result_url(href)
        if safe and _result_matches_subject(
            query, result["title"], result["snippet"], safe
        ):
            output.append(safe)
    return output


def _unique(values: Iterable[str], limit: int) -> list[str]:
    output: list[str] = []
    seen: set[str] = set()
    for value in values:
        key = value.casefold().rstrip("/")
        if not value or key in seen:
            continue
        seen.add(key)
        output.append(value)
        if len(output) >= limit:
            break
    return output


def _search_provider(
    session: requests.Session,
    provider: str,
    query: str,
    *,
    timeout_s: float,
    result_limit: int,
) -> list[str]:
    timeout = (min(4.0, timeout_s), timeout_s)
    if provider == "bing_rss":
        response = session.get(
            BING_RSS,
            params={"q": query, "format": "rss", "count": result_limit},
            timeout=timeout,
        )
        response.raise_for_status()
        return _unique(_parse_bing_rss(response.text, query), result_limit)
    if provider == "duckduckgo_html":
        response = session.get(
            DUCKDUCKGO_HTML,
            params={"q": query, "kl": "pt-pt" if any(word in query.casefold() for word in ("parceiro", "serviços", "soluções", "especialização", "caso de sucesso")) else "es-es"},
            timeout=timeout,
        )
        response.raise_for_status()
        return _unique(_parse_duckduckgo_html(response.text, query), result_limit)
    return []


def _disambiguate_technical_query(query: str) -> str:
    """Prefer unambiguous industry concepts to overloaded acronym headings.

    OT/CPS is operational-technology / cyber-physical security, not
    entertainment or generic transport operators. This only changes search
    discovery hints; evidence gates remain unchanged.
    """
    return re.sub(
        r'(?i)"?\bOT\s*/\s*CPS\s+Security\b"?',
        '"operational technology" "industrial control systems" cybersecurity',
        query,
    )


def discover(
    session: requests.Session,
    queries: Iterable[str],
    *,
    fallback_family: str,
    providers: Iterable[str],
    timeout_s: float,
    max_queries: int,
    results_per_query: int,
    deadline: float | None = None,
    query_cache: dict[str, Any] | None = None,
    cache_ttl_s: int = 43_200,
    provider_health: dict[str, Any] | None = None,
) -> tuple[list[SourceSeed], dict[str, Any]]:
    """Return safe candidate URLs plus diagnostics.

    Results are deliberately grade C/discovery-only. The caller may upgrade a
    result to official only after proving that the result host belongs to the
    researched entity.
    """
    diagnostics = {
        "queries_attempted": 0,
        "queries_succeeded": 0,
        "provider_failures": 0,
        "urls_discovered": 0,
    }
    output: list[SourceSeed] = []
    seen: set[tuple[str, str]] = set()
    hosts_seen: Counter[str] = Counter()
    diagnostics["duplicate_urls_skipped"] = 0
    diagnostics["host_saturation_skipped"] = 0
    diagnostics["empty_result_queries"] = 0
    diagnostics["provider_attempts"] = {}
    diagnostics["provider_urls"] = {}
    diagnostics["provider_cache_hits"] = 0
    diagnostics["provider_circuit_skips"] = 0
    diagnostics["query_records"] = []
    health = provider_health if provider_health is not None else {}

    clean_queries = _unique((_disambiguate_technical_query(str(value).strip()) for value in queries), max(0, max_queries))
    configured_providers = [str(provider).strip() for provider in providers if str(provider).strip()]
    for query in clean_queries:
        if not query:
            continue
        query_start = len(output)
        attempted = 0
        cache_hits = 0
        providers_used: list[str] = []
        providers_skipped: list[str] = []
        for provider in ranked_providers(configured_providers, health):
            remaining = timeout_s if deadline is None else min(timeout_s, deadline - time.monotonic())
            if remaining < 2:
                diagnostics["query_records"].append({
                    "query": query, "provider_attempts": attempted,
                    "cache_hits": cache_hits, "providers": providers_used,
                    "providers_skipped": providers_skipped,
                    "selected_urls": len(output) - query_start,
                    "selected_hosts": list(dict.fromkeys(
                        (urlparse(seed.url).hostname or "").casefold()
                        for seed in output[query_start:]
                    ))[:5],
                    "outcome": "deadline",
                })
                diagnostics["urls_discovered"] = len(output)
                return output, diagnostics
            provider = str(provider or "").strip()
            if not provider:
                continue
            cache_key = hashlib.sha256(
                f"{DISCOVERY_FILTER_VERSION}\x00{provider}\x00{max(1, results_per_query)}\x00{query}".encode("utf-8")
            ).hexdigest()
            cached = (query_cache or {}).get(cache_key) if query_cache is not None else None
            now = time.time()
            try:
                cached_at = float(cached.get("ts") or 0) if isinstance(cached, dict) else 0.0
            except (TypeError, ValueError):
                cached_at = 0.0
            cache_valid = (
                isinstance(cached, dict)
                and 0 <= now - cached_at < cache_ttl_s
                and isinstance(cached.get("urls"), list)
                and bool(cached["urls"])
            )
            cached_urls = (
                [_safe_result_url(url) for url in cached["urls"][:max(1, results_per_query)]]
                if cache_valid else []
            )
            cache_valid = bool(cache_valid and any(cached_urls))
            if cache_valid:
                # A cached search hit is still just an unverified lead. Check
                # its URL safety again on every consumption.
                urls = [url for url in cached_urls if url]
                diagnostics["provider_cache_hits"] += 1
                cache_hits += 1
            else:
                # A provider in backoff still contributes safely cached leads,
                # but no new HTTP request. Try the independent provider next.
                if not provider_available(health, provider, now=now):
                    diagnostics["provider_circuit_skips"] += 1
                    providers_skipped.append(provider)
                    continue
                diagnostics["queries_attempted"] += 1
                attempted += 1
                providers_used.append(provider)
                diagnostics["provider_attempts"][provider] = diagnostics["provider_attempts"].get(provider, 0) + 1
                try:
                    urls = _search_provider(
                        session,
                        provider,
                        query,
                        timeout_s=remaining,
                        result_limit=max(1, results_per_query),
                    )
                    diagnostics["queries_succeeded"] += 1
                    observe_provider(health, provider, "yield" if urls else "empty", now=time.time())
                    diagnostics["provider_urls"][provider] = diagnostics["provider_urls"].get(provider, 0) + len(urls)
                    if query_cache is not None and urls:
                        query_cache[cache_key] = {"ts": now, "urls": urls}
                except (requests.RequestException, ValueError, UnicodeError):
                    diagnostics["provider_failures"] += 1
                    observe_provider(health, provider, "failure", now=time.time())
                    continue
            for url in urls:
                inferred_family = family_from_url(url, fallback=fallback_family)
                # Preserve the query intent for generic home/news URLs; explicit
                # partner/service/case/technology paths may still refine it.
                family = (
                    fallback_family
                    if inferred_family in {"official", "news", "signals"}
                    else inferred_family
                )
                key = (url.casefold().rstrip("/"), family)
                if key in seen:
                    diagnostics["duplicate_urls_skipped"] += 1
                    continue
                host = (urlparse(url).hostname or "").casefold()
                # Search ranking can otherwise flood each target with one
                # domain's generic pages and waste the bounded crawl budget.
                if hosts_seen[host] >= 2:
                    diagnostics["host_saturation_skipped"] += 1
                    continue
                seen.add(key)
                hosts_seen[host] += 1
                output.append(SourceSeed(
                    url=url,
                    family=family,
                    official=False,
                    source_grade="C",
                    source_type=f"search-discovery:{provider}",
                    source_name=f"Descubrimiento web · {provider}",
                ))
            # One URL is a fragile result for cross-checking historical claims.
            # Consult another independent index unless at least two distinct
            # hosts were found for this query (never turn hits into evidence).
            query_hosts = {
                (urlparse(seed.url).hostname or "").casefold().removeprefix("www.")
                for seed in output[query_start:]
            }
            if len(query_hosts) >= 2:
                break
        if len(output) == query_start:
            diagnostics["empty_result_queries"] += 1
        diagnostics["query_records"].append({
            "query": query, "provider_attempts": attempted,
            "cache_hits": cache_hits, "providers": providers_used,
            "providers_skipped": providers_skipped,
            "selected_urls": len(output) - query_start,
            "selected_hosts": list(dict.fromkeys(
                (urlparse(seed.url).hostname or "").casefold()
                for seed in output[query_start:]
            ))[:5],
            "outcome": (
                "found" if len(output) > query_start
                else "provider-unavailable" if providers_skipped and attempted == 0 and cache_hits == 0
                else "no-subject-bound-results"
            ),
        })

    diagnostics["urls_discovered"] = len(output)
    return output, diagnostics
