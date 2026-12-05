"""No unverified claim may reach the public data contract."""
import json
import unittest
from copy import deepcopy

from engine.public_visibility import project_verified_public_rows
from engine.publication import public_payloads


def proof(value, field, entity="Acme", **overrides):
    result = {
        "source": "Acme", "title": "Acme official product details",
        "description": f"Acme explicitly documents {value}", "date": "2026-11-30",
        "url": "https://example.com/official", "official": True,
        "source_type": "official-product", "provenance_origin": "PUBLIC_PRIMARY",
        "source_binding": "claim-specific", "atomic": True,
        "field": field, "item_value": value, "researched_entity": entity,
    }
    result.update(overrides)
    return result


class VerifiedPublicProjectionTest(unittest.TestCase):
    def setUp(self):
        self.raw = {"name": "Acme", "analytics": {"maturity": 98, "momentum": 95},
                    "fields": {
                        "domain": {"value": "Cybersecurity", "evidence": [proof("Cybersecurity", "domain")]},
                        "capabilities": {"value": ["Verified", "Fortanix SASE", "Wrong entity"], "items": [
                            {"value": "Verified", "evidence": [proof("Verified", "capabilities")]},
                            {"value": "Fortanix SASE", "confidence": .99,
                             "evidence": [proof("Some other capability", "capabilities")]},
                            {"value": "Wrong entity", "evidence": [proof("Wrong entity", "capabilities", entity="Different vendor")]},
                        ]},
                        "claims": {"value": "Unproven projection", "confidence": .99,
                                   "evidence": [{"url": "https://example.com/other", "source": "Acme",
                                                 "title": "Unrelated source", "date": "2026-11-30",
                                                 "description": "Does not document the claim"}]},
                    }}

    def test_generic_program_cannot_prove_an_integrator_capability(self):
        entity = "acens / Telefónica Tech"
        common = dict(entity=entity, method="web-evidence:partners", title="Our Trusted Partners",
                      matched_terms=["MSP"], url="https://certesnetworks.com/partners/")
        generic = proof("MSP", "capabilities", **common,
                        description="Whether you are a technology alliance, MSP/MSSP or systems integrator")
        named = dict(generic, description="acens acts as the MSP for the project.")
        row = {"name": entity, "fields": {"capabilities": {"value": ["MSP"],
               "items": [{"value": "MSP", "evidence": [generic, named]}]}}}
        projected, _ = project_verified_public_rows([row], "integrators")
        item = projected[0]["fields"]["capabilities"]["items"][0]
        self.assertEqual(item["evidence"], [named])
        row["fields"]["capabilities"]["items"][0]["evidence"] = [generic]
        self.assertEqual(project_verified_public_rows([row], "integrators")[0], [])

    def test_strict_filter_keeps_canonical_corpus_and_excludes_all_unproven_values(self):
        original = deepcopy(self.raw)
        rows, stats = project_verified_public_rows([self.raw], "manufacturers")
        self.assertEqual(self.raw, original)
        self.assertEqual(rows[0]["fields"]["capabilities"]["value"], ["Verified"])
        self.assertIsNone(rows[0]["fields"]["claims"]["value"])
        self.assertNotIn("analytics", rows[0])
        self.assertEqual(stats["visible"], 2)
        self.assertEqual(stats["hidden"], 3)

    def test_public_payload_does_not_disclose_unproven_values(self):
        files, manifest = public_payloads({"manufacturers": [self.raw], "schemas": {}, "meta": {}})
        payload = json.loads(files["data/public/sections/manufacturers.json"])
        text = json.dumps(payload)
        self.assertIn("Verified", text)
        self.assertNotIn("Fortanix SASE", text)
        self.assertNotIn("Unproven projection", text)
        self.assertNotIn("Wrong entity", text)
        self.assertNotIn('"analytics"', text)
        self.assertEqual(manifest["counts"]["manufacturers"], 1)

    def test_list_taxonomy_keeps_only_surviving_item_proof_at_field_level(self):
        row = {"name": "Acme", "fields": {"domain": {
            "value": ["Cybersecurity", "Unproven SASE"],
            "items": [
                {"value": "Cybersecurity", "evidence": [proof("Cybersecurity", "domain")]},
                {"value": "Unproven SASE", "evidence": []},
            ],
        }}}
        projected, _ = project_verified_public_rows([row], "manufacturers")
        field = projected[0]["fields"]["domain"]
        self.assertEqual(field["value"], ["Cybersecurity"])
        self.assertEqual(len(field["evidence"]), 1)
        self.assertEqual(field["evidence"][0]["item_value"], "Cybersecurity")
        files, _ = public_payloads({"manufacturers": [row], "schemas": {}, "meta": {}})
        payload = json.loads(files["data/public/sections/manufacturers.json"])
        published = payload["rows"][0]["fields"]["domain"]
        self.assertEqual(published["value"], ["Cybersecurity"])
        self.assertEqual(len(published["evidence_ids"]), 1)
        self.assertNotIn("Unproven SASE", json.dumps(payload))

    def test_exact_market_vendor_proof_does_not_require_a_layer_proof(self):
        market_proof = proof("Verified Vendor", "vendors", entity="Campus market",
                             url="https://www.gartner.com/en/documents/7860081",
                             provenance_origin="PUBLIC_ANALYST", official=False,
                             source_type="analyst-market-comparison",
                             verification_method="same-market-explicit-vendor-list",
                             topic_market_match=True)
        direct_architecture_proof = proof(
            "Architecture Vendor", "vendors", entity="Campus market",
            source_type="official-primary-publication",
            verification_method="source-content-crosscheck")
        row = {"name": "Campus market", "fields": {
            "vendors": {"value": ["Verified Vendor", "Architecture Vendor", "Official feature, not architecture", "Unproven Vendor"],
                        "items": [
                            {"value": "Verified Vendor", "evidence": [market_proof]},
                            {"value": "Architecture Vendor", "evidence": [direct_architecture_proof]},
                            {"value": "Official feature, not architecture", "evidence": [proof(
                                "Official feature, not architecture", "vendors", entity="Campus market")]},
                            {"value": "Unproven Vendor", "evidence": []},
                        ]},
            "layers": {"value": [{"layer": "Network access", "vendors": ["Unproven Vendor"],
                                  "vendor_items": [{"value": "Unproven Vendor", "evidence": []}]}]},
        }}
        projected, _ = project_verified_public_rows([row], "architectures")
        self.assertEqual(projected[0]["fields"]["vendors"]["value"],
                         ["Verified Vendor", "Architecture Vendor"])
        self.assertEqual(projected[0]["fields"]["layers"]["value"], [])
        self.assertEqual(len(projected[0]["fields"]["vendors"]["evidence"]), 2)

    def test_unproven_entity_is_not_published(self):
        rows, stats = project_verified_public_rows([{"name": "Invented company", "fields": {
            "market_position": {"value": "Leader", "evidence": []},
        }}], "integrators")
        self.assertEqual(rows, [])
        self.assertEqual(stats["hidden_rows"], 1)

    def test_official_tender_record_supports_direct_procurement_fields_only(self):
        source = {"source": "TED", "title": "816739-2026 · expediente",
                  "description": "Anuncio oficial", "date": "2026-11-24",
                  "official": True, "source_type": "official-procurement-api",
                  "url": "https://ted.europa.eu/en/notice/-/detail/816739-2026",
                  "method": "ted-search-api-v3", "provenance_origin": "PUBLIC_PRIMARY"}
        row = {"name": "Entidad pública", "fields": {
            "notice_id": {"value": "816739-2026", "evidence": [source]},
            "request_or_need": {"value": "Servicio de red", "evidence": [source]},
            "opportunity_area": {"value": "SASE", "evidence": [source]},
        }}
        rows, _ = project_verified_public_rows([row], "clients_public")
        self.assertEqual(rows[0]["fields"]["request_or_need"]["value"], "Servicio de red")
        self.assertIsNone(rows[0]["fields"]["opportunity_area"]["value"])


if __name__ == "__main__":
    unittest.main()
