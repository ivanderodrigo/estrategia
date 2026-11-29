"""Named first-party partner pages are leads, never automatic accredited facts."""

import unittest

from engine.research.planner import _first_party_catalogue_boost
from engine.research.sources import seeds_for


class OfficialPartnerLeadTests(unittest.TestCase):
    def test_high_priority_actors_reach_correct_first_party_sites(self):
        cases = {
            ("integrators", "Kudelski Security"): "kudelskisecurity.com/partnerships/technology-partnerships",
            ("integrators", "SITS Group"): "sits.com/en/partner/",
            ("integrators", "Minsait"): "minsait.com/es/nosotros/ecosistema-de-partners",
            ("integrators", "SCC Spain"): "es.scc.com/socios/",
            ("integrators", "Inetum Spain"): "inetum.com/es/es/about-us/partners-alliances",
            ("integrators", "Ayesa"): "ayesa.com/nosotros/alianzas/sap/",
            ("integrators", "Econocom Spain"): "econocom.com/",
            ("distributors", "EET Portugal"): "eetgroup.com/pt-pt/brands",
        }
        for (section, name), path in cases.items():
            with self.subTest(name=name):
                seeds = seeds_for(
                    {"name": name, "fields": {}}, ["vendor_relations"],
                    target={"section": section},
                )
                official = [s for s in seeds if path in s.url]
                self.assertTrue(official)
                self.assertTrue(all(s.source_grade == "A" for s in official))
                self.assertTrue(all(s.source_type == "official-partner-discovery-lead" for s in official))
                self.assertEqual(_first_party_catalogue_boost(section, name, "vendor_relations"), 1.9)

    def test_unrelated_entities_and_fields_do_not_inherit_partner_claims(self):
        seeds = seeds_for(
            {"name": "Not SITS", "fields": {}}, ["vendor_relations"],
            target={"section": "integrators"},
        )
        self.assertFalse(any("sits.com/en/partner" in s.url for s in seeds))
        services = seeds_for(
            {"name": "SITS Group", "fields": {}}, ["services"],
            target={"section": "integrators"},
        )
        self.assertFalse(any("sits.com/en/partner" in s.url for s in services))


if __name__ == "__main__":
    unittest.main()
