"""Index dated headlines from Iberian technology press, linked to the publisher."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html import unescape
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import urlparse

import requests

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/app/section-news.json"
PUBLISHERS = {"www.channelpartner.es":"Channel Partner", "www.computing.es":"Computing",
              "www.redestelecom.es":"Redes&Telecom"}
SECTIONS = ("manufacturers","distributors","integrators","clients_private")
ALIASES = {"Microsoft Azure":["Azure"],"Akamai / Noname":["Akamai"],"Arrow ECS":["Arrow"],
           "Esprinet / V-Valley":["Esprinet","V-Valley"],"TD SYNNEX":["TD Synnex"],
           "Ericsson Cradlepoint":["Cradlepoint"],"AWS":["Amazon Web Services"],
           "Nunsys Group":["Nunsys"],"NTT Data Spain":["NTT Data"],"Banco Santander":["Santander"]}
TOPICS = {"SASE / SSE":["SASE","SSE","Zero Trust"],"Identidad digital":["MFA","ITDR","identidad digital"],
          "Seguridad de la IA":["IA agéntica","agentes de IA","seguridad de la IA"],
          "Operaciones de seguridad":["XDR","MDR","SecOps","SOC","CTEM"],
          "Campus y redes":["Wi-Fi","switching","redes autónomas","AIOps","NaaS"],
          "Centro de datos y edge":["data center","centro de datos","centros de datos","edge computing"],
          "Observabilidad":["observabilidad","OpenTelemetry"],"Seguridad industrial":["seguridad OT","seguridad IoT"],
          "Nube soberana":["nube soberana","cloud soberana"],"Automatización":["automatización agéntica"]}
def norm(text):
    return "".join(c for c in unicodedata.normalize("NFD", text.casefold()) if not unicodedata.combining(c))

def publish():
    rules = {}
    for section in SECTIONS:
        rows=json.loads((ROOT / f"data/public/sections/{section}.json").read_text(encoding='utf-8'))["rows"]
        display="clients" if section=="clients_private" else section
        rules[display]={r["name"]:[r["name"],*ALIASES.get(r["name"],[])] for r in rows
                        if section!="manufacturers" or any(r["fields"].get(k,{}).get("value") is True
                        for k in ("westcon_spain","westcon_portugal"))}
    rules.update(trends=TOPICS,architectures=TOPICS)
    compiled={s:[(label,re.compile(r"(?<!\w)(?:"+"|".join(re.escape(norm(v)) for v in variants)+r")(?!\w)"))
                 for label,variants in mapping.items()] for s,mapping in rules.items()}
    archive={r["url"]:r for r in json.loads(OUT.read_text(encoding='utf-8'))} if OUT.exists() else {}
    def fetch(args):
        host,page=args
        try:
            resp=requests.get(f"https://{host}/wp-json/wp/v2/posts",params={"per_page":100,"page":page,
                    "_fields":"link,title,date_gmt"},timeout=15)
            resp.raise_for_status()
            return host,resp.json()
        except (requests.RequestException,ValueError) as error:
            print(host,page,type(error).__name__)
            return host,[]
    with ThreadPoolExecutor(max_workers=5) as pool:
        for host,posts in pool.map(fetch,[(host,p) for host in PUBLISHERS for p in (1,2,3)]):
            for post in posts:
                title=unescape(re.sub(r"<[^>]+>","",post["title"]["rendered"])).strip()
                url=post["link"]; date=post.get("date_gmt","")
                if urlparse(url).hostname!=host or not url.startswith("https://") or not date or date[:10]>datetime.now(timezone.utc).date().isoformat():continue
                tags={s:[label for label,pattern in patterns if pattern.search(norm(title))]
                      for s,patterns in compiled.items()}
                if "ENCAMINA" in tags.get("integrators",[]) and "ENCAMINA" not in title:
                    tags["integrators"].remove("ENCAMINA")
                for names in tags.values():
                    for ambiguous in ("Telefónica","NOS"):
                        if ambiguous in names and ambiguous not in title:
                            names.remove(ambiguous)
                tags={s:n for s,n in tags.items() if n}
                if not tags:
                    archive.pop(url,None)
                    continue
                archive[url]=dict(url=url,title=title,date=date+"Z",source=PUBLISHERS[host],tags=tags)
    news=sorted(archive.values(),key=lambda x:x["date"],reverse=True)[:1500]
    OUT.write_text(json.dumps(news,ensure_ascii=False,indent=1)+"\n",encoding="utf-8")
    print({s:sum(s in x["tags"] for x in news) for s in rules})
if __name__=="__main__":
    publish()
