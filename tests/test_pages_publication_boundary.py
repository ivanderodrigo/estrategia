"""The Pages artifact must never distribute the unaccredited research corpus."""

import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from scripts.build_pages_artifact import (
    AGGREGATE_HISTORICAL_REPORTS, PUBLIC_REPORTS, PUBLIC_SECTIONS, ROOT, build,
)


class PagesPublicationBoundaryTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = TemporaryDirectory(prefix="westcon-pages-boundary-")
        cls.output = Path(cls.temp.name) / "site"
        cls.stats = build(cls.output)

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_only_accredited_data_and_aggregate_reports_are_shipped(self):
        published = {
            path.relative_to(self.output / "data/public").as_posix()
            for path in (self.output / "data/public").rglob("*") if path.is_file()
        }
        expected = (
            set(PUBLIC_REPORTS)
            | {f"sections/{section}.json" for section in PUBLIC_SECTIONS}
            | {f"historical/current/{name}" for name in AGGREGATE_HISTORICAL_REPORTS}
        )
        self.assertEqual(published, expected)
        self.assertEqual(self.stats["historical_research_files_exposed"], 0)
        self.assertFalse((self.output / "data/current").exists())
        self.assertFalse((self.output / "data/public/historical/gap_matches.json").exists())
        self.assertFalse((self.output / "data/public/historical/current/pending_review_queue.json").exists())

    def test_verification_summary_does_not_expose_unproven_claim_examples(self):
        original = json.loads((ROOT / "data/public/source_verification_status.json").read_text(encoding="utf-8"))
        deployed = json.loads((self.output / "data/public/source_verification_status.json").read_text(encoding="utf-8"))
        self.assertEqual(deployed.get("generated_at"), original.get("generated_at"))
        self.assertEqual(deployed.get("live_claim_review", {}).get("by_section"),
                         original.get("live_claim_review", {}).get("by_section"))
        self.assertNotIn("review_examples", deployed.get("live_claim_review", {}))

    def test_public_application_still_has_core_routes_and_live_data(self):
        for path in ("index.html", "404.html", "memoria-historica.html",
                     "assets/app/intelligence.js", "assets/app/simulador/index.html",
                     "data/public/manifest.json", "data/public/sections/architectures.json",
                     "data/public/debt_overview.json"):
            self.assertTrue((self.output / path).is_file(), path)
        self.assertTrue((self.output / "config/current/non_vendor_labels.json").is_file())

    def test_destination_must_be_empty(self):
        with self.assertRaisesRegex(ValueError, "must be empty"):
            build(self.output)

    def test_artifact_builder_updates_trigger_pages_deployment(self):
        workflow = (ROOT / ".github/workflows/pages-deploy.yml").read_text(encoding="utf-8")
        self.assertIn("- 'scripts/build_pages_artifact.py'", workflow)
        self.assertIn("- 'tests/test_pages_publication_boundary.py'", workflow)

    def test_standard_site_directory_inside_checkout_is_allowed(self):
        # GitHub Actions runs the build in <checkout>/_site, not /tmp.
        with TemporaryDirectory(prefix="pages-checkout-", dir=ROOT) as folder:
            output = Path(folder) / "_site"
            build(output)
            self.assertTrue((output / "data/public/manifest.json").is_file())


if __name__ == "__main__":
    unittest.main()
