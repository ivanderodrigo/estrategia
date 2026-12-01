"""The public FY27 slide library is a traceable *first-party* source only."""

import json
import shutil
import subprocess
import unittest
from pathlib import Path

from engine.knowledge_provenance import sync_document_sources
from engine.presentation_sources import (
    CORPORATE_EXPLICIT_CAPABILITIES, PRESENTATIONS_APP_URL, PRESENTATIONS_SOURCE_REVISION,
    corporate_claim_slide_url, corporate_slide_permalink, corporate_slide_url,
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
            document, field="capabilities", value="Cloud Security", slides=fact["slides"])
        self.assertTrue(evidence["url"].endswith("slide-13.png"))
        self.assertEqual(evidence["field"], "capabilities")
        self.assertEqual(evidence["item_value"], "Cloud Security")
        self.assertTrue(_supports(evidence, section="manufacturers", entity="CrowdStrike",
                                  field="capabilities", value="Cloud Security"))
        self.assertFalse(_supports(evidence, section="manufacturers", entity="CrowdStrike",
                                   field="capabilities", value="SASE"))

    def test_slide_link_requires_literal_claim_support(self):
        root = Path(__file__).resolve().parents[1]
        config = json.loads((root / "config/current/westcon_fy27_document_facts.json").read_text(encoding="utf-8"))
        document = config["document"]
        fortanix = config["portfolio_spain"]["Fortanix"]
        unsupported = _document_evidence(document, field="capabilities", value="Tokenization",
                                         slides=fortanix["slides"])
        self.assertNotIn("url", unsupported)
        self.assertNotIn("source_permalink", unsupported)
        supported = _document_evidence(document, field="capabilities", value="Runtime Encryption",
                                       slides=fortanix["slides"])
        self.assertTrue(supported["url"].endswith("slide-16.png"))
        cisco = config["portfolio_spain"]["Cisco"]
        self.assertNotIn("url", _document_evidence(document, field="capabilities", value="Wi-Fi",
                                                   slides=cisco["slides"]))
        self.assertTrue(_document_evidence(document, field="westcon_spain", value=True,
                                           slides=fortanix["slides"])["url"].endswith("slide-16.png"))
        self.assertNotIn("url", _document_evidence(document, field="market_share", value="42%",
                                                  slides=fortanix["slides"]))

    def test_explicit_capability_allowlist_is_grounded_in_current_config(self):
        root = Path(__file__).resolve().parents[1]
        config = json.loads((root / "config/current/westcon_fy27_document_facts.json").read_text(encoding="utf-8"))
        for slide, labels in CORPORATE_EXPLICIT_CAPABILITIES.items():
            with self.subTest(slide=slide):
                self.assertTrue(corporate_slide_url(slide))
                allowed = {str(label) for vendor in config["portfolio_spain"].values()
                           if slide == vendor["slides"][0] for label in vendor["capabilities"]}
                self.assertTrue(labels.issubset(allowed), labels - allowed)
                for label in labels:
                    self.assertTrue(corporate_claim_slide_url(slide, field="capabilities", value=label))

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

    def test_presentation_is_visible_in_methodology_and_sources_modal(self):
        root = Path(__file__).resolve().parents[1]
        html = (root / "index.html").read_text(encoding="utf-8")
        self.assertEqual(html.count(f'href="{PRESENTATIONS_APP_URL}"'), 2)
        self.assertIn("Fuente corporativa aportada", html)
        self.assertIn("Las capacidades se vinculan a la diapositiva concreta", html)


    @unittest.skipUnless(shutil.which("node"), "Node.js required for frontend regression")
    def test_manufacturer_name_uses_exact_published_membership_proof(self):
        root = Path(__file__).resolve().parents[1]
        js = (root / "assets/app/intelligence.js").read_text(encoding="utf-8")
        proof = js[js.index("  function atomicCurrentProof("):js.index("  function sourcedScalarForTable(")]
        selection = js[js.index("const membershipEvidence="):js.index("const identity={value:row.name")]
        script = """
const assert=require('node:assert/strict');
const norm=v=>String(v??'').toLowerCase();
""" + proof + """
function identity(row,view='manufacturers'){
  const baseIdentityEvidence=[], westconProof=[], linkedEvidence=[];
""" + selection + """
  return identityEvidence;
}
const ev={provenance_origin:'WESTCON_DOCUMENT_CURRENT',document_id:'westcon-corporate-fy27',
  field:'westcon_spain',item_value:true,atomic:true,accrediting:true,source_binding:'claim-specific',
  freshness_status:'current',url:'https://example.test/slide-16.png'};
const row={name:'Fortanix',evidence:[],fields:{westcon_spain:{value:true,evidence:[ev]}}};
assert.deepEqual(identity(row),[ev]);
assert.equal(identity({...row,fields:{westcon_spain:{value:true,evidence:[{...ev,item_value:false}]}}}).length,0);
assert.equal(identity({...row,fields:{westcon_spain:{value:false,evidence:[ev]}}}).length,0);
assert.equal(identity({...row,fields:{westcon_spain:{value:true,evidence:[{...ev,provenance_origin:'WESTCON_DOCUMENT'}]}}}).length,0);
assert.equal(identity({...row,fields:{westcon_spain:{value:true,evidence:[{...ev,field:'capabilities'}]}}}).length,0);
assert.equal(identity({...row,fields:{westcon_spain:{value:true,evidence:[{...ev,researched_entity:'Other vendor'}]}}}).length,0);
const pt={...ev,provenance_origin:'WESTCON_FIRST_PARTY_CURRENT',field:'westcon_portugal',
  statement_id:'current-rule',westcon_claim_scope:'portfolio-membership'};
assert.deepEqual(identity({name:'Check Point',evidence:[],fields:{westcon_portugal:{value:true,evidence:[pt]}}}),[pt]);
"""
        subprocess.run(["node", "-e", script], check=True)


if __name__ == "__main__":
    unittest.main()
