"""Official service source registry is routing only and never fabricates services."""
import unittest

from engine.research.sources import seeds_for
from engine.research.web_intelligence import _filter_entity_seeds
from engine.research.evidence_routing import prioritize_sources


class FirstPartyServiceResearch(unittest.TestCase):
    def test_new_official_service_leads_are_entity_bound_and_discovery_only(self):
        expected = {
            "Accenture Spain": "https://www.accenture.com/es-es/services/cybersecurity",
            "Capgemini Spain": "https://www.capgemini.com/es-es/servicios/cloud/",
            "HIBERUS": "https://www.hiberus.com/sistemas/servicios-gestionados",
            "GMV": "https://www.gmv.com/es/sectores/ciberseguridad",
            "SCC Spain": "https://www.es.scc.com/servicios-ti/",
            "Bechtle Spain": "https://www.bechtle.com/es/servicios-de-ti",
            "IBM Consulting": "https://www.ibm.com/es-es/consulting/cloud",
            "VASS": "https://vasscompany.com/es/what-we-do/solutions/ciberseguridad/",
        }
        target = {"section": "integrators", "fields": ["services", "capabilities"]}
        for name, url in expected.items():
            with self.subTest(name=name):
                seeds = seeds_for({"name": name, "fields": {}}, target["fields"], target=target)
                self.assertIn(url, {seed.url for seed in _filter_entity_seeds(seeds, name, "integrators")})
                self.assertTrue(all(seed.official and seed.source_type == "official-entity-source-lead" for seed in seeds))
                other = seeds_for({"name": "Unrelated Integrator", "fields": {}}, target["fields"], target=target)
                self.assertNotIn(url, {seed.url for seed in other})

    def test_claranet_receives_exact_service_portfolio_urls(self):
        row = {"name": "Claranet", "fields": {}}
        target = {"section": "integrators", "fields": ["services", "capabilities"]}
        seeds = seeds_for(row, target["fields"], target=target)
        urls = {seed.url: seed for seed in seeds}
        self.assertIn("https://www.claranet.com/es/servicios/", urls)
        self.assertIn("https://www.claranet.com/es/cybersecurity/", urls)
        self.assertTrue(urls["https://www.claranet.com/es/servicios/"].official)
        self.assertTrue(all(seed.source_type == "official-entity-source-lead" for seed in seeds))
        self.assertEqual(len(_filter_entity_seeds(seeds, "Claranet", "integrators")), 3)

    def test_orange_business_spain_maps_to_regional_official_urls(self):
        target = {"section": "integrators", "fields": ["services"]}
        seeds = seeds_for({"name": "Orange Business Spain", "fields": {}},
                          target["fields"], target=target)
        self.assertTrue(any("orange-business.com/es-es/soluciones/cloud" in s.url for s in seeds))
        self.assertTrue(all(s.official for s in seeds))

    def test_no_cross_entity_source_leak_or_marketing_claim_promotion(self):
        target = {"section": "integrators", "fields": ["services"]}
        no_leads = seeds_for({"name": "Unknown Group", "fields": {}},
                             target["fields"], target=target)
        self.assertFalse(any(s.source_type == "official-entity-source-lead" for s in no_leads))
        self.assertEqual(
            seeds_for({"name": "Claranet", "fields": {}}, ["job_profiles"],
                      target={"section": "integrators", "fields": ["job_profiles"]}),
            [],
        )

    def test_specific_official_service_sources_precede_guessed_homepage(self):
        target = {"section": "integrators", "fields": ["services"]}
        seeds = seeds_for({"name": "Axians", "fields": {}},
                          target["fields"], target=target)
        output = prioritize_sources(seeds, target)
        self.assertEqual(output[0].url,
                         "https://www.axians.es/mantenimiento-y-servicios-gestionados/")

if __name__ == "__main__":
    unittest.main()
