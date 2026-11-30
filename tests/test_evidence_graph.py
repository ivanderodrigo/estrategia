"""Actual accreditation must follow an exact public source and a repeatable rule."""

import unittest

from engine.evidence_graph import RULE_ID, certify_client_area_derivations, derive_client_domains_from_evidence


def evidence(*, item="Wi-Fi", field="technology_signals", entity="Comprador A", **changes):
    result = {
        "source": "TED", "title": "Compra de Wi-Fi", "date": "2026-11-30",
        "description": "Compra de infraestructura Wi-Fi verificada en TED",
        "url": "https://ted.europa.eu/en/notice/-/detail/123-2026",
        "source_grade": "A", "official": True, "source_type": "official-procurement-api",
        "provenance_origin": "PUBLIC_PRIMARY", "atomic": True,
        "source_binding": "claim-specific", "researched_entity": entity,
        "field": field, "item_value": item,
    }
    result.update(changes)
    return result


def client(antecedent=None, *, area="Networking", name="Comprador A"):
    return {
        "name": name, "id": "notice-123", "fields": {
            "technology_signals": {"value": ["Wi-Fi"], "items": [
                {"value": "Wi-Fi", "evidence": [antecedent] if antecedent else []}
            ]},
            "westcon_area": {"value": [area], "items": [
                {"value": area, "evidence": []}
            ]},
        },
    }


class EvidenceGraphTests(unittest.TestCase):
    def test_derives_area_with_claim_bound_ted_source(self):
        row = client(evidence())
        data = {"clients_public": [row], "clients_private": []}
        first = certify_client_area_derivations(data, checked_date="2026-11-30")
        self.assertEqual(first["certified_items"], 1)
        proof = row["fields"]["westcon_area"]["items"][0]["evidence"][0]
        self.assertEqual(proof["method"], RULE_ID)
        self.assertEqual(proof["derived_from_field"], "technology_signals")
        self.assertEqual(proof["item_value"], "Networking")
        self.assertEqual(proof["derived_from_url"], evidence()["url"])
        repeat = certify_client_area_derivations(data)
        self.assertEqual(repeat.get("certified_items", 0), 0)
        self.assertEqual(repeat["total_items_certified_by_rule"], 1)

    def test_never_borrows_evidence_from_another_buyer(self):
        data = {"clients_public": [client(evidence(entity="Comprador B"))]}
        self.assertEqual(certify_client_area_derivations(data).get("certified_items", 0), 0)

    def test_historical_seed_and_discovery_cannot_certify(self):
        for rejected in [
            evidence(provenance_origin="HISTORICAL_RECOVERED"),
            evidence(source_binding="discovery-only"),
            evidence(item_value="Firewalls"),
        ]:
            with self.subTest(rejected=rejected):
                data = {"clients_public": [client(rejected)]}
                self.assertEqual(certify_client_area_derivations(data).get("certified_items", 0), 0)

    def test_does_not_infer_an_unrelated_area(self):
        data = {"clients_public": [client(evidence(), area="Cybersecurity")]}
        self.assertEqual(certify_client_area_derivations(data).get("certified_items", 0), 0)

    def test_never_invents_a_new_area_value_or_vendor_fit(self):
        row = client(evidence())
        row["fields"]["westcon_area"] = {"value": [], "items": []}
        data = {"clients_public": [row]}
        certify_client_area_derivations(data)
        self.assertEqual(row["fields"]["westcon_area"]["value"], [])
        self.assertNotIn("westcon_fit", row["fields"])

    def test_empty_domain_is_derived_from_accredited_wifi(self):
        row = client(evidence())
        row["fields"]["technology_domains"] = {"value": []}
        data = {"clients_public": [row]}
        self.assertEqual(derive_client_domains_from_evidence(data)["new_domain_fields"], 1)
        domain = row["fields"]["technology_domains"]
        self.assertEqual(domain["value"], ["Networking"])
        self.assertEqual(domain["items"][0]["evidence"][0]["derived_from_value"], "Wi-Fi")
        self.assertEqual(derive_client_domains_from_evidence(data).get("new_domain_fields", 0), 0)
        self.assertEqual(derive_client_domains_from_evidence(data)["existing_evidence_derived_domain_fields"], 1)

    def test_domain_is_not_derived_from_unsourced_claim(self):
        row = client(None)
        data = {"clients_public": [row]}
        self.assertEqual(derive_client_domains_from_evidence(data).get("new_domain_fields", 0), 0)
        self.assertNotIn("technology_domains", row["fields"])


if __name__ == "__main__":
    unittest.main()
