"""Contract-level TED records with portfolio manufacturers named by the buyer."""
import re

from ..enrichment import merge_field
from ..model import canonical, stable_id


def local_text(value):
    if isinstance(value, dict):
        value = next((value[k] for k in ("spa", "por", "eng") if value.get(k)), [])
    return [str(x) for x in (value if isinstance(value, list) else [value]) if x]


def select_notice(raw, manufacturers):
    number = raw.get("publication-number", "")
    countries = local_text(raw.get("organisation-country-buyer"))
    if not re.fullmatch(r"\d+-20\d\d", number) or len(countries) != 1 or countries[0] not in {"ESP","PRT"}:
        return
    scope = {"ESP":"ES","PRT":"PT"}[countries[0]]
    buyers = local_text(raw.get("buyer-name"))
    titles = local_text(raw.get("title-proc"))
    if not buyers or not titles:
        return
    context = " ".join(canonical(text) for k in ("title-proc","description-proc","title-lot","description-lot")
                       for text in local_text(raw.get(k)))
    aliases = {"Palo Alto Networks":["palo alto","paloalto"],"Microsoft Azure":["microsoft azure"],
               "Ericsson Cradlepoint":["cradlepoint"],"Akamai / Noname":["akamai","noname security"]}
    matches = []
    for vendor in manufacturers:
        name = vendor["name"]
        region = "westcon_spain" if scope == "ES" else "westcon_portugal"
        if vendor.get("fields", {}).get(region, {}).get("value") is not True:
            continue
        terms = aliases.get(name,[name])
        if any(re.search(r"(?<!\w)" + re.escape(canonical(t)) + r"(?!\w)",context) for t in terms):
            matches.append(name)
    if not matches:
        return
    publication = str(raw.get("publication-date") or "")[:10]
    deadline = max(local_text(raw.get("deadline-receipt-tender-date-lot")), default="")[:10]
    kind = raw.get("notice-type","")
    stage = "Adjudicado" if kind.startswith("can-") else "Anuncio de licitación" if kind.startswith("cn-") else "Anuncio publicado"
    if kind == "can-modif":
        stage = "Modificación de contrato adjudicado"
    fields = {"notice_id":number, "scope":scope, "procurement_stage":stage, "request_or_need":titles[0],
              "milestone_date":deadline if kind.startswith("cn-") and deadline else publication,
              "source_portal":"TED","cpv_codes":list(dict.fromkeys(local_text(raw.get("classification-cpv")))),
              "identified_vendors":matches}
    identifier = local_text(raw.get("internal-identifier-proc"))
    if identifier:
        fields["contract_reference"] = identifier[0]
    value = local_text(raw.get("estimated-value-proc"))
    currency = local_text(raw.get("estimated-value-cur-proc"))
    if value and currency:
        fields["estimated_amount"] = f"{value[0]} {currency[0]} (estimado)"
    return {"buyer":" / ".join(dict.fromkeys(buyers)),"published":publication,"fields":fields}


def apply_notices(data, records):
    rows = data.setdefault("clients_public", [])
    index = {str(r.get("fields",{}).get("notice_id",{}).get("value")):r for r in rows}
    added = 0
    for record in records:
        if not record:
            continue
        fields = record["fields"]
        number, buyer = fields["notice_id"], record["buyer"]
        row = index.get(number)
        if row is None:
            row = {"id":stable_id("client",f"{buyer}|{number}"),"name":buyer,"fields":{}}
            rows.append(row)
            index[number] = row
            added += 1
        source = {"source":"TED · Tenders Electronic Daily","title":number+" · "+fields["request_or_need"],
                  "url":"https://ted.europa.eu/en/notice/-/detail/"+number,"date":record["published"],
                  "scope":fields["scope"],"official":True,"classification":"public","source_grade":"A",
                  "source_type":"official-procurement-api","method":"ted-search-api-v3-portfolio",
                  "provenance_origin":"PUBLIC_PRIMARY","freshness_status":"current"}
        for k,value in fields.items():
            items = [{"value":v,"evidence":[dict(source,field=k,item_value=v,atomic=True,
                      source_binding="claim-specific",researched_entity=row["name"])]}
                     for v in (value if isinstance(value,list) else [value])]
            proof = [i["evidence"][0] for i in items]
            if not proof:
                continue
            row["fields"][k] = merge_field(row["fields"].get(k), {"value":value,"items":items,
                "evidence":proof,"confidence":.97,"claim_type":"fact"})
        row.setdefault("evidence",[source])
    return added
