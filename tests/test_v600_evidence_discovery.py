from __future__ import annotations

import json
import unittest
from pathlib import Path

from engine.research.planner import (
    _balanced_limit, _with_manufacturer_revenue_reserve,
    balanced_search_queries, systematic_discovery_queries,
)
from engine.research.ted import notice_is_relevant


ROOT = Path(__file__).resolve().parents[1]


class V600EvidenceDiscoveryTests(unittest.TestCase):
    def test_systematic_discovery_samples_independent_domains(self):
        queries = systematic_discovery_queries(
            "integrators",
            "Example Integrator",
            ["vendor_relations", "services", "capabilities"],
            profile="daily",
        )
        self.assertGreaterEqual(len(queries), 3)
        self.assertLessEqual(len(queries), 3)
        self.assertTrue(any("site:channelpartner.es" in query for query in queries))
        self.assertTrue(any("site:itchannel.pt" in query for query in queries))
        self.assertTrue(any("site:revistasic.es" in query for query in queries))
        self.assertEqual(len(queries), len(set(queries)))

    def test_public_procurement_uses_procurement_lane(self):
        queries = systematic_discovery_queries(
            "clients_public",
            "Ayuntamiento de Ejemplo",
            ["request_or_need", "technology_signals"],
            profile="deep",
        )
        self.assertTrue(any("site:contrataciondelestado.es" in query for query in queries))
        self.assertTrue(any("site:base.gov.pt" in query for query in queries))
        self.assertTrue(any("site:ted.europa.eu" in query for query in queries))
        self.assertTrue(any("site:boe.es" in query for query in queries))

    def test_financial_gap_uses_primary_financial_registries(self):
        queries = systematic_discovery_queries(
            "manufacturers", "Ejemplo Ibérico", ["revenue"], profile="deep",
        )
        self.assertTrue(any("site:cnmv.es" in query for query in queries))
        self.assertTrue(any("site:cmvm.pt" in query for query in queries))

    def test_public_search_domains_follow_explicit_country_scope(self):
        spanish = systematic_discovery_queries(
            "clients_public", "Ayuntamiento de Prueba", ["technology_signals"],
            profile="deep", country_context="ES",
        )
        portuguese = systematic_discovery_queries(
            "clients_public", "Município de Exemplo", ["technology_signals"],
            profile="deep", country_context="PT",
        )
        self.assertTrue(any("site:contrataciondelestado.es" in q for q in spanish))
        self.assertFalse(any("site:base.gov.pt" in q for q in spanish))
        self.assertTrue(any("site:base.gov.pt" in q for q in portuguese))
        self.assertFalse(any("site:contrataciondelestado.es" in q for q in portuguese))
        self.assertTrue(any("site:ted.europa.eu" in q for q in spanish))
        self.assertTrue(any("site:ted.europa.eu" in q for q in portuguese))

    def test_first_eight_slots_do_not_starve_authoritative_sites(self):
        exact = [f'"Example" "historic claim {i}"' for i in range(25)]
        official = [f'"Example" site:portal{i}.gov.pt' for i in range(5)]
        queries = balanced_search_queries(
            exact, official, ['"Example" partner'], ['"Example" solutions'], limit=72,
        )
        self.assertEqual(len(queries), 32)
        self.assertGreaterEqual(sum('site:' in q for q in queries[:8]), 3)
        self.assertIn('"Example" solutions', queries[:8])
        self.assertEqual(len(queries), len(set(queries)))

    def test_short_recovery_campaign_is_not_only_manufacturer_revenue(self):
        items = ([{
            "section": "manufacturers", "entity": f"Vendor {i}",
            "fields": ["revenue"],
        } for i in range(24)] + [{
            "section": "integrators", "entity": f"Integrator {i}",
            "fields": ["vendor_relations"],
        } for i in range(24)])
        selected = _with_manufacturer_revenue_reserve(items, 12, "deep")
        self.assertEqual(len(selected), 12)
        self.assertGreaterEqual(sum(x["section"] == "integrators" for x in selected), 4)
        balanced = _balanced_limit(items, 12)
        self.assertGreaterEqual(sum(x["section"] == "integrators" for x in balanced), 4)

    def test_generic_commodity_it_notice_is_rejected(self):
        notice = {
            "classification-cpv": ["30200000"],
            "notice-title": {"spa": "Suministro de ordenadores personales y portátiles"},
        }
        self.assertFalse(notice_is_relevant(notice))

    def test_cloud_security_notice_is_kept(self):
        notice = {
            "classification-cpv": ["72000000"],
            "notice-title": {"spa": "Servicios cloud de ciberseguridad, identidad y zero trust"},
        }
        self.assertTrue(notice_is_relevant(notice))

    def test_networking_cpv_is_kept(self):
        notice = {
            "classification-cpv": ["32420000"],
            "notice-title": {"spa": "Renovación de infraestructura LAN"},
        }
        self.assertTrue(notice_is_relevant(notice))

    def test_debt_policy_prevents_new_schema_backlog_while_evidence_debt_is_critical(self):
        policy = json.loads((ROOT / "config/current/research_policy.json").read_text(encoding="utf-8"))
        floors = policy["debt_aware_growth"]["minimum_growth_under_debt"]
        self.assertEqual(floors, {"daily": 0, "deep": 0, "exhaustive": 0})
        self.assertGreater(policy["structured_growth_limits"]["daily"], 0)
        self.assertIn("portfolio_procurement_relevance_gate", policy["source_cascade"])


if __name__ == "__main__":
    unittest.main()
