"""Check the published excerpt before accepting an automatically mined web claim."""
import re
from functools import lru_cache
from urllib.parse import urlsplit

from .model import canonical
from .storage import read_json


@lru_cache(maxsize=1)
def _official_sites():
    sites = {}
    for registry in ("official_service_source_leads", "official_partner_source_leads"):
        for entry in read_json(f"config/current/{registry}.json")["entries"]:
            host = urlsplit(entry["url"]).hostname
            if host:
                sites.setdefault((entry["section"], canonical(entry["name"])), set()).add(host.removeprefix("www."))
    return sites


@lru_cache(maxsize=4096)
def _subject_names(entity, section):
    parts = re.split(r"\s+/\s+|\s+&\s+", entity) if section in {"architectures", "trends"} else entity.split(" / ")
    names = {canonical(part) for part in parts}
    for name in tuple(names):
        names.add(re.sub(r" (?:spain|espana|portugal|iberia)$", "", name))
    return {name for name in names if len(name) >= 2}


def web_claim_in_context(ev, entity, section=""):
    if not str(ev.get("method") or "").startswith("web-evidence:"):
        return True
    url = urlsplit(ev.get("url") or "")
    host = (url.hostname or "").lower()
    field = ev.get("field")
    if field in {"services", "capabilities", "managed_services", "differential_capabilities", "msp_mssp", "vendor_relations"}:
        if re.search(r"(?:^|[./-])(?:jobs|careers|empleo|carreiras)(?:[./-]|$)", host + url.path):
            return False
    if host.startswith("news.google.") or host in {"www.google.com", "www.bing.com"}:
        return False
    names = _subject_names(entity, section)
    # Compare the site's brand label, never a path or a third-party subdomain.
    labels = host.split(".")
    suffix = 3 if len(labels) >= 3 and labels[-2] in {"com", "co", "org", "gov"} else 2
    brand = labels[-suffix] if len(labels) >= suffix else ""
    own_site = section not in {"architectures", "trends"} and any(
        name.replace(" ", "") == brand for name in names
    )
    own_site = own_site or any(host == site or host.endswith("." + site) for site in
                                   _official_sites().get((section, canonical(entity)), ()))
    terms = {canonical(term) for term in [ev.get("item_value"), *(ev.get("matched_terms") or [])] if term}
    terms.discard("")
    for passage in (ev.get("description"), ev.get("title")):
        for sentence in re.split(r"(?<=[.!?;])\s+|[\r\n]+", str(passage or "")):
            words = " " + canonical(sentence) + " "
            if not any(" " + term + " " in words for term in terms):
                continue
            if re.search(r"\b(?:whether you are|if you are|si eres|se voce e)\b", words):
                continue
            if own_site or any(" " + name + " " in words for name in names):
                return True
    return False
