"""Independent vendor-directory search before generic unrelated media hits."""
import unittest

from engine.research.evidence_routing import reciprocal_vendor_queries


class ReciprocalVendorQueriesTests(unittest.TestCase):
    def test_known_vendor_domain_yields_counterparty_official_search(self):
        target = {
            "section": "distributors", "entity": "Mayorista Ejemplo",
            "target_values_by_field": {"vendor_relations": ["CrowdStrike"]},
        }
        vendors = [{"name": "CrowdStrike", "evidence": [{
            "source": "crowdstrike.com", "url": "https://www.crowdstrike.com/partners/"
        }]}]
        result = reciprocal_vendor_queries(target, vendors)
        self.assertEqual(len(result), 1)
        self.assertIn('"Mayorista Ejemplo" "CrowdStrike"', result[0])
        self.assertIn('site:crowdstrike.com', result[0])
        self.assertIn('distribuidor', result[0])

    def test_unrelated_publisher_is_not_mistaken_for_vendor_official_host(self):
        target = {"section": "integrators", "entity": "Integrador X",
                  "target_values": {"vendor_relations": ["Zscaler"]}}
        vendors = [{"name": "Zscaler", "evidence": [{
            "url": "https://news.example.org/articles/zscaler-market"
        }]}]
        result = reciprocal_vendor_queries(target, vendors)
        self.assertEqual(len(result), 1)
        self.assertNotIn('site:news.example.org', result[0])
        self.assertIn('certified partner', result[0])

    def test_unknown_navigation_label_and_other_fields_do_not_consume_budget(self):
        target = {"section": "distributors", "entity": "Mayorista X",
                  "target_values": {"vendor_relations": ["Marketing", "Cisco"]}}
        vendors = [{"name": "Cisco", "evidence": []}]
        self.assertEqual(len(reciprocal_vendor_queries(target, vendors)), 1)
        self.assertEqual(reciprocal_vendor_queries({**target, "section": "clients_public"}, vendors), [])


if __name__ == "__main__":
    unittest.main()
