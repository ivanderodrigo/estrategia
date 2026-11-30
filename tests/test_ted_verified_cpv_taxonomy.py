"""Exact buyer + notice + official CPV vocabulary, with no commercial inference."""
import unittest

from engine.research.ted_cpv_taxonomy import (
    CPV_VOCABULARY_URL, derive_verified_cpv_demand_signals,
)
from engine.model import canonical
from scripts.backfill_ted_title_signals import backfill


def buyer_fixture():
    owner = "Entidad de pruebas"
    url = "https://ted.europa.eu/en/notice/-/detail/123456-2026"
    code = "48730000"
    ev = {
        "source": "TED", "title": "123456-2026", "url": url,
        "date": "2026-11-20", "retrieved_at": "2026-11-30",
        "description": "CPV 48730000 de la Entidad de pruebas",
        "scope": "ES", "source_grade": "A",
        "source_type": "official-procurement-api", "official": True,
        "method": "ted-search-api-v3-exact-cpv", "source_binding": "atomic-item",
        "researched_entity": owner, "field": "cpv_codes", "item_value": code,
        "atomic": True, "accrediting": True, "matched_terms": [code],
    }
    return {
        "name": owner, "fields": {
            "notice_id": {"value": ["123456-2026"]},
            "cpv_codes": {"value": [code], "items": [{"value": code, "evidence": [ev]}]},
            "technology_signals": {"value": []},
        },
    }


class TedVerifiedCpvTaxonomyTest(unittest.TestCase):
    def test_exact_verified_code_produces_one_documentary_signal(self):
        row = buyer_fixture()
        result = derive_verified_cpv_demand_signals(row, checked_date="2026-11-30")
        self.assertEqual(result["technology_signals"], 1)
        claim = row["fields"]["technology_signals"]["items"][0]
        self.assertEqual(claim["value"], "Licitación CPV 48730000: Security software package")
        self.assertEqual(claim["assertion_status"], "SEÑAL")
        proof = claim["evidence"][0]
        self.assertEqual(proof["url"], "https://ted.europa.eu/en/notice/-/detail/123456-2026")
        self.assertEqual(proof["vocabulary_url"], CPV_VOCABULARY_URL)
        self.assertEqual(proof["field"], "technology_signals")
        self.assertEqual(proof["item_value"], claim["value"])
        self.assertEqual(proof["item_key"], canonical(claim["value"]))
        self.assertEqual(proof["derived_from_field"], "cpv_codes")
        self.assertIn("no un despliegue", proof["description"])
        self.assertNotIn("identified_vendors", row["fields"])
        self.assertNotIn("westcon_fit", row["fields"])
        self.assertEqual(derive_verified_cpv_demand_signals(row, checked_date="2026-11-30"), {})

    def test_unrelated_buyer_or_notice_or_unverified_code_are_rejected(self):
        for change in (
            lambda r: r["fields"]["cpv_codes"]["items"][0]["evidence"][0].update(researched_entity="Otra entidad"),
            lambda r: r["fields"]["notice_id"].update(value=["555555-2026"]),
            lambda r: r["fields"]["cpv_codes"]["items"][0]["evidence"][0].update(atomic=False),
            lambda r: r["fields"]["cpv_codes"]["items"][0]["evidence"][0].update(method="search-snippet"),
            lambda r: r["fields"]["cpv_codes"]["items"][0]["evidence"][0].update(official=False),
            lambda r: r["fields"]["cpv_codes"]["items"][0].update(value="48000000"),
        ):
            row = buyer_fixture()
            change(row)
            self.assertEqual(derive_verified_cpv_demand_signals(row, checked_date="2026-11-30"), {})
            self.assertEqual(row["fields"]["technology_signals"]["value"], [])

    def test_generic_non_technology_cpv_remains_unclassified(self):
        row = buyer_fixture()
        row["fields"]["cpv_codes"]["items"][0]["value"] = "79340000"
        row["fields"]["cpv_codes"]["items"][0]["evidence"][0]["item_value"] = "79340000"
        self.assertEqual(derive_verified_cpv_demand_signals(row, checked_date="2026-11-30"), {})

    def test_missing_buyer_identity_rejects_even_a_verified_code(self):
        row = buyer_fixture()
        row["name"] = ""
        row["fields"]["cpv_codes"]["items"][0]["evidence"][0]["researched_entity"] = ""
        self.assertEqual(derive_verified_cpv_demand_signals(row, checked_date="2026-11-30"), {})

    def test_batch_report_separates_cpv_vocabulary_from_title_signals(self):
        dataset = {"clients_public": [buyer_fixture()]}
        report = backfill(dataset, checked_date="2026-11-30")
        self.assertEqual(report["cpv_vocabulary_signals"], 1)
        self.assertEqual(report["cpv_vocabulary_signals_total"], 1)
        self.assertEqual(report["cpv_vocabulary_buyers_total"], 1)
        self.assertEqual(report["technology_signals"], 1)
        self.assertEqual(report["new_atomic_claims"], 1)
        self.assertEqual(report["buyers_with_new_atomic_claims"], 1)
        again = backfill(dataset, checked_date="2026-11-30")
        self.assertEqual(again["new_atomic_claims"], 0)
        self.assertEqual(again["cpv_vocabulary_signals_total"], 1)


if __name__ == "__main__":
    unittest.main()
