"""First-party sitemap fallback without weakening URL or evidence attribution."""
from __future__ import annotations

import unittest
import ast
import inspect

from engine.research import web_intelligence

from engine.research.documents import parse_document
from engine.research.evidence_routing import prioritize_sources
from engine.research.sources import SourceSeed
from engine.research.web_intelligence import (
    _official_sitemap_leads, _sitemap_source_leads,
    _opportunistic_official_field,
)


class OfficialSitemapDiscoveryTests(unittest.TestCase):
    def test_daily_can_reuse_explicit_official_service_proof_for_empty_adjacent_field(self):
        eligible = dict(section="integrators", target_fields=["services"],
                        field_id="capabilities", official=True, existing_field=None)
        self.assertTrue(_opportunistic_official_field(**eligible))
        self.assertFalse(_opportunistic_official_field(**{**eligible, "official": False}))
        self.assertFalse(_opportunistic_official_field(**{**eligible, "existing_field": {"value": ["Cybersecurity"]}}))
        self.assertFalse(_opportunistic_official_field(**{**eligible, "field_id": "vendor_relations"}))
        self.assertFalse(_opportunistic_official_field(**{**eligible, "section": "clients_public"}))

    def test_entity_owned_official_source_can_propose_sitemap(self):
        official = SourceSeed("https://www.claranet.com/services", "services", True, "A", "official", "Claranet")
        competitor = SourceSeed("https://www.microsoft.com/partners", "partners", True, "A", "official", "Microsoft")
        self.assertEqual([seed.url for seed in _official_sitemap_leads([competitor, official], "Claranet")],
                         ["https://www.claranet.com/sitemap.xml"])
        self.assertEqual(_official_sitemap_leads([competitor], "Claranet"), [])

    def test_sitemap_selects_relevant_same_host_not_external_or_image(self):
        xml = """<urlset>
          <url><loc>https://claranet.com/privacy</loc></url>
          <url><loc>https://malicious.example/partners</loc></url>
          <url><loc>https://claranet.com/assets/logo.png</loc></url>
          <url><loc>https://claranet.com/es/servicios-gestionados</loc></url>
          <url><loc>https://claranet.com/partners</loc></url>
        </urlset>"""
        document = parse_document(xml, "https://claranet.com/sitemap.xml", "fake")
        origin = SourceSeed(document.url, "official", True, "A", "official-site-index", "Claranet")
        urls = [seed.url for seed in _sitemap_source_leads(document, origin, {"services", "partners"})]
        self.assertEqual(set(urls), {
            "https://claranet.com/es/servicios-gestionados", "https://claranet.com/partners",
        })

    def test_research_loop_cannot_bypass_first_party_sitemap_filter(self):
        """The live run must use the host-checked selector, not raw XML locs."""
        run_ast = ast.parse(inspect.getsource(web_intelligence.run))
        called_names = {
            node.func.id for node in ast.walk(run_ast)
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
        }
        self.assertIn("_sitemap_source_leads", called_names)
        self.assertNotIn("sitemap_urls", called_names)

    def test_index_beats_guessed_official_routes_but_not_exact_claim(self):
        sitemap = SourceSeed("https://claranet.com/sitemap.xml", "official", True, "A", "official-site-index", "Claranet")
        guessed = SourceSeed("https://claranet.com/cloud", "services", True, "A", "official-domain", "Claranet")
        exact = SourceSeed("https://claranet.com/alliance", "partners", True, "A", "public-web-revalidated", "Claranet")
        output = prioritize_sources([guessed, sitemap, exact], {"fields": ["services"]})
        self.assertEqual([seed.url for seed in output], [exact.url, sitemap.url, guessed.url])


if __name__ == "__main__":
    unittest.main()
