import unittest

from engine.buyer_master import reuse_organization_facts
from engine.research.planner import _research_subject_key


def buyer(record, *, name="Organismo Uno", scope="ES", field=None):
    return {"id": record, "name": name, "fields": {
        "scope": {"value": scope},
        **({"hiring_signals": field} if field else {}),
    }}


def proof(*, source_type="public-company-website", entity="Organismo Uno"):
    return {
        "source": "Organismo Uno", "title": "Bolsa de empleo",
        "date": "2026-11-30", "description": "Convocatoria de perfiles informáticos",
        "url": "https://organismo-uno.example/empleo",
        "source_grade": "A", "official": True,
        "source_type": source_type, "provenance_origin": "PUBLIC_PRIMARY",
        "source_binding": "claim-specific", "researched_entity": entity,
        "field": "hiring_signals", "item_value": "Ingenieros de redes",
    }


class BuyerMasterTests(unittest.TestCase):
    def test_one_buyer_query_covers_multiple_notice_ids(self):
        a = _research_subject_key("clients_public", "Organismo Uno", "hiring_signals",
                                  {"entity_id": "notice-1", "country_context": "ES"})
        b = _research_subject_key("clients_public", "Organismo Uno", "hiring_signals",
                                  {"entity_id": "notice-2", "country_context": "ES"})
        c = _research_subject_key("clients_public", "Organismo Uno", "cpv_codes",
                                  {"entity_id": "notice-2", "country_context": "ES"})
        self.assertEqual(a, b)
        self.assertEqual(c, "notice-2")

    def test_verified_organisation_fact_is_shared(self):
        field = {"value": ["Ingenieros de redes"], "items": [
            {"value": "Ingenieros de redes", "evidence": [proof()]}
        ]}
        rows = [buyer("notice-1", field=field), buyer("notice-2")]
        stats = reuse_organization_facts({"clients_public": rows})
        self.assertEqual(stats["filled_from_verified_buyer_master"], 1)
        self.assertEqual(rows[1]["fields"]["hiring_signals"]["value"], ["Ingenieros de redes"])
        self.assertEqual(rows[0]["fields"]["hiring_signals"]["value"], ["Ingenieros de redes"])
        self.assertEqual(reuse_organization_facts({"clients_public": rows}).get("filled_from_verified_buyer_master", 0), 0)

    def test_tender_proof_and_cross_buyer_proof_are_not_shared(self):
        for invalid in (proof(source_type="official-procurement-api"), proof(entity="Otro Organismo")):
            with self.subTest(invalid=invalid):
                rows = [buyer("notice-1", field={"value": ["Ingenieros de redes"], "items": [
                    {"value": "Ingenieros de redes", "evidence": [invalid]}
                ]}), buyer("notice-2")]
                self.assertEqual(reuse_organization_facts({"clients_public": rows}).get("filled_from_verified_buyer_master", 0), 0)

    def test_different_country_does_not_share(self):
        rows = [buyer("notice-1", field={"value": ["Ingenieros de redes"], "items": [
            {"value": "Ingenieros de redes", "evidence": [proof()]}
        ]}), buyer("notice-2", scope="PT")]
        reuse_organization_facts({"clients_public": rows})
        self.assertNotIn("hiring_signals", rows[1]["fields"])


if __name__ == "__main__":
    unittest.main()
