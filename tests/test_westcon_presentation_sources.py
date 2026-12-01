"""The public FY27 slide library is a traceable *first-party* source only."""

import json
import unittest
from pathlib import Path

from engine.knowledge_provenance import sync_document_sources
from engine.presentation_sources import (
    PRESENTATIONS_APP_URL, PRESENTATIONS_SOURCE_REVISION,
    corporate_slide_permalink, corporate_slide_url,
)
from engine.public_visibility import _supports
from engine.westcon_current_evidence import _document_evidence


class WestconPresentationSourcesTests(unittest.TestCase):
    def test_exact_published_corporate_slide_and_immutable_provenance(self):
        self.assertEqual(corporate_slide_url(13),
                         PRESENTATIONS_APP_URL + "assets/source-slides/corporate/slide-13.png")
        self.assertIn(PRESENTATIONS_SOURCE_REVISION, corporate_slide_permalink(13))
        self.assertTrue(corporate_slide_permalink(13).endswith("/slide-13.png"))
        for absent in (None, 0, 45, 47, 85, True, "13"):
            with self.subTest(absent=absent):
                self.assertEqual(corporate_slide_url(absent), "")
                self.assertEqual(corporate_slide_permalink(absent), "")

    def test_current_claim_gets_its_own_slide_not_an_unbound_homepage(self):
        root = Path(__file__).resolve().parents[1]
        config = json.loads((root / "config/current/westcon_fy27_document_facts.json").read_text(encoding="utf-8"))
        document = config["document"]
        fact = config["portfolio_spain"]["CrowdStrike"]
        evidence = _document_evidence(
            document, field="capabilities", value="Endpoint Security", slides=fact["slides"])
        self.assertTrue(evidence["url"].endswith("slide-13.png"))
        self.assertEqual(evidence["field"], "capabilities")
        self.assertEqual(evidence["item_value"], "Endpoint Security")
        self.assertTrue(_supports(evidence, section="manufacturers", entity="CrowdStrike",
                                  field="capabilities", value="Endpoint Security"))
        self.assertFalse(_supports(evidence, section="manufacturers", entity="CrowdStrike",
                                   field="capabilities", value="SASE"))

    def test_only_superseded_vendor_pages_are_missing_from_documented_portfolio(self):
        root = Path(__file__).resolve().parents[1]
        config = json.loads((root / "config/current/westcon_fy27_document_facts.json").read_text(encoding="utf-8"))
        excluded = set(config["portfolio_override_2026_11"]["excluded"])
        for vendor, details in config["portfolio_spain"].items():
            with self.subTest(vendor=vendor):
                url = corporate_slide_url(details["slides"][0])
                self.assertEqual(bool(url), vendor not in excluded)

    def test_source_catalog_upgrades_previous_urlless_entry_idempotently(self):
        data = {"source_catalog": [{"document_id": "westcon-corporate-fy27",
                                    "name": "Westcon Comstor España - Presentación Corporativa FY2027",
                                    "class": "WESTCON_DOCUMENT", "url": ""}]}
        sync_document_sources(data)
        sync_document_sources(data)
        rows = [r for r in data["source_catalog"] if r.get("document_id") == "westcon-corporate-fy27"]
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["url"], PRESENTATIONS_APP_URL)
        self.assertEqual(rows[0]["source_revision"], PRESENTATIONS_SOURCE_REVISION)


if __name__ == "__main__":
    unittest.main()
