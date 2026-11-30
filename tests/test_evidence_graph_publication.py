"""The evidence-graph status sidecar is part of the atomic public release."""

import unittest

from scripts.publish_research_update import ALLOWED


class EvidenceGraphPublicationTest(unittest.TestCase):
    def test_evidence_graph_sidecar_is_staged_with_canonical_snapshot(self):
        self.assertIn("data/public/evidence_graph_status.json", ALLOWED)
        self.assertIn("data/public/debt_overview.json", ALLOWED)
        self.assertIn("data/public/last_run.json", ALLOWED)


if __name__ == "__main__":
    unittest.main()
