"""The public search observatory must never turn leads into facts."""
import unittest

from engine.research.transparency import build_public_research_transparency


class ResearchTransparencyObservatoryTests(unittest.TestCase):
    def setUp(self):
        self.gaps = {
            "total_gaps": 2,
            "coverage": {"integrators": {"expected_fields": 20, "populated_fields": 8, "open_gaps": 2}},
            "debt_breakdown": {"empty_schema_fields": 1, "claims_awaiting_evidence": 1},
            "business_priority": {"tiers": {"P0": 1, "P3": 1}},
            "gaps": [{
                "section": "integrators", "entity": "Ejemplo Iberia", "field": "vendor_relations",
                "priority_tier": "P0", "priority_score": 97,
                "claim_class": "EXTERNAL_FACT", "gap_kind": "evidence-support",
                "research_mode": "public-source-verification", "attempts_completed": 2,
                "public_status": "insufficient-support",
                "source_strategy": {
                    "preferred_families": ["partners"],
                    "source_types": ["official vendor partner locator"],
                    "query_hints": ['"Ejemplo Iberia" "Fabricante X" partner'],
                },
                "revalidation_seeds": [{"url": "https://fabricante.example/partners", "official": False}],
            }, {
                "section": "architectures", "entity": "Arquitectura derivada", "field": "vendors",
                "priority_tier": "P0", "claim_class": "INTERNAL_DERIVED",
                "gap_kind": "derivation-support", "research_mode": "derive-from-supported-inputs",
            }],
        }
        self.ledger = {
            "planned_entities": 20, "processed_sections": {"integrators": 2},
            "search_queries_attempted": 4, "search_queries_succeeded": 3,
            "fetch_attempts": 8, "pages_relevant": 3,
            "accepted_evidences": 1, "values_added": 1,
            "query_audit": [{"section": "integrators", "entity": "Ejemplo Iberia",
                             "query": '"Ejemplo Iberia" partner site:fabricante.example',
                             "providers": ["bing_rss"], "selected_urls": 0,
                             "outcome": "no-subject-bound-results"}],
            "section_source_yield": {"integrators": {"urls_attempted": 8, "pages_relevant": 3,
                                                     "accepted_evidences": 1, "pages_unavailable": 2}},
            "research_campaign": {"eligible_entities": 61, "selected_entities": 20,
                                  "selected_first_visits": 13, "started_first_visits": 2},
            "top_source_hosts": [{"host": "evidence.example", "attempts": 3,
                                  "pages_relevant": 1, "accepted_evidences": 1}],
        }

    def test_report_shows_real_execution_without_conflating_planned_queries(self):
        report = build_public_research_transparency(self.gaps, self.ledger, {}, snapshot_at="2026-11-29T10:00:00Z")
        self.assertEqual(report["funnel"]["entities_planned"], 20)
        self.assertEqual(report["funnel"]["entities_processed"], 2)
        self.assertEqual(report["funnel"]["processing_coverage_pct"], 10)
        self.assertTrue(report["executed_query_log_available"])
        self.assertEqual(report["executed_query_log_count"], 1)
        self.assertEqual(report["executed_query_log"][0]["query"],
                         '"Ejemplo Iberia" partner site:fabricante.example')
        self.assertEqual(report["executed_query_examples"][0]["selected_urls"], 0)
        self.assertEqual(report["priorities"][0]["query_example"], '"Ejemplo Iberia" "Fabricante X" partner')
        self.assertTrue(any("site:channelpartner.es" in q for q in
                            report["priorities"][0]["site_query_examples"]))
        self.assertIn("site:", report["search_strategy"]["query_allocation"])
        self.assertIn("financial_filings", report["search_strategy"]["source_lanes"])
        self.assertIn("parceiro", report["search_strategy"]["field_search_terms"]["vendor_relations"])
        self.assertTrue(any(
            row["entity"] == "SITS Group" and "sits.com/en/partner" in row["url"]
            for row in report["configured_first_party_leads"]
        ))
        ibm = next(row for row in report["configured_first_party_leads"]
                   if row["entity"] == "IBM Consulting" and row["url"].endswith("/consulting/cloud"))
        self.assertEqual(ibm["scope"], "ES")
        self.assertIn("cloud transformation", ibm["reason"])
        self.assertEqual(report["source_attempt_log_total"], 0)
        self.assertEqual(len(report["priorities"]), 1)
        self.assertEqual(report["priorities"][0]["status"], "insufficient-support")
        self.assertFalse(report["section_yield_is_sample_only"])
        self.assertEqual(report["research_campaign"]["selected_first_visits"], 13)
        self.assertEqual(report["top_source_hosts"][0]["accepted_evidences"], 1)
        self.assertEqual(report["coverage_slo"]["status"], "breach")
        self.assertEqual(report["coverage_slo"]["fields_to_research_target"], 10)

    def test_old_ledger_is_truthfully_labelled_uninstrumented_and_sampled(self):
        report = build_public_research_transparency(self.gaps, {"results": [{
            "section": "integrators", "url": "https://example.org/foo", "accepted": 0,
            "status": 200, "relevant": False,
        }]}, {}, snapshot_at="2026-11-29T10:00:00Z")
        self.assertFalse(report["executed_query_log_available"])
        self.assertTrue(report["section_yield_is_sample_only"])
        self.assertEqual(report["section_source_yield"]["integrators"]["urls_attempted"], 1)
        self.assertEqual(report["source_attempt_log"][0]["url"], "https://example.org/foo")
        self.assertEqual(report["source_attempt_log"][0]["accepted_evidences"], 0)

    def test_radar_uses_actual_supported_public_source_not_naked_technology_name(self):
        data = {"trends": [
            {"name": "SASE", "fields": {"drivers": {"value": ["Digitalización"], "items": []}}},
            {"name": "Observabilidad", "fields": {"drivers": {"value": ["Cloud"], "items": [{
                "value": "Cloud", "evidence": [{"source": "Sitio oficial", "title": "Informe",
                    "date": "2026-11-20", "description": "Se publica un informe sobre Cloud",
                    "url": "https://example.org/cloud", "provenance_origin": "PUBLIC_PRIMARY"}]
            }]}}},
        ]}
        radar = build_public_research_transparency(self.gaps, self.ledger, data, snapshot_at="x")["technology_radar"]
        self.assertEqual(radar[0]["technology"], "Observabilidad")
        self.assertEqual(radar[0]["fields_with_public_evidence"], 1)
        self.assertEqual(radar[1]["status"], "needs-research")


if __name__ == "__main__":
    unittest.main()
