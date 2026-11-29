"""The ten-percent target cannot be met by relabelling unverified debt."""

import unittest

from engine.research.coverage_slo import build_coverage_slo


class ResearchCoverageSloTests(unittest.TestCase):
    def test_breach_counts_all_declared_fields_and_keeps_other_gap_tasks(self):
        gaps = {
            "total_gaps": 12,
            "coverage": {
                "integrators": {"expected_fields": 50, "populated_fields": 25, "open_gaps": 8},
                "clients_public": {"expected_fields": 50, "populated_fields": 24, "open_gaps": 4},
            },
            "debt_breakdown": {"empty_schema_fields": 5, "claims_awaiting_evidence": 4, "derived_support": 3},
            "gaps": [
                {"section": "integrators", "entity_id": "x", "field": "services"},
                {"section": "integrators", "entity_id": "x", "field": "services"},
                {"section": "clients_public", "entity_id": "y", "field": "westcon_fit"},
            ],
        }
        report = build_coverage_slo(gaps)
        self.assertEqual(report["status"], "breach")
        self.assertEqual(report["empty_fields"], 51)
        self.assertEqual(report["empty_pct"], 51.0)
        self.assertEqual(report["allowed_empty_fields"], 10)
        self.assertEqual(report["fields_to_research_target"], 41)
        self.assertEqual(report["open_gap_tasks"], 12)
        self.assertEqual(report["allowed_open_tasks"], 10)
        self.assertEqual(report["tasks_to_research_target"], 2)
        self.assertEqual(report["open_tasks_per_declared_field_pct"], 12.0)
        self.assertEqual(report["distinct_incomplete_entity_fields"], 2)
        self.assertEqual(report["additional_claim_level_tasks"], 1)
        self.assertEqual(report["claims_awaiting_evidence"], 4)
        self.assertEqual(report["derived_support_tasks"], 3)

    def test_exactly_ten_percent_is_allowed_but_not_public_accreditation(self):
        report = build_coverage_slo({"coverage": {
            "manufacturers": {"expected_fields": 10, "populated_fields": 9}
        }})
        self.assertEqual(report["status"], "met")
        self.assertEqual(report["fields_to_research_target"], 0)
        self.assertIn("no", report["definition"])

    def test_populated_fields_do_not_hide_unverified_claim_backlog(self):
        report = build_coverage_slo({
            "total_gaps": 23,
            "coverage": {"manufacturers": {
                "expected_fields": 100, "populated_fields": 99, "open_gaps": 23,
            }},
            "debt_breakdown": {"claims_awaiting_evidence": 23},
        })
        self.assertEqual(report["empty_pct"], 1.0)
        self.assertEqual(report["status"], "breach")
        self.assertEqual(report["tasks_to_research_target"], 13)


if __name__ == "__main__":
    unittest.main()
