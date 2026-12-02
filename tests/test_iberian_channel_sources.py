"""Source-first channel research: routes, exact reciprocal facts and revenue."""
import unittest

from engine.public_visibility import project_verified_public_rows
from engine.research.sources import seeds_for
from engine.research.web_intelligence import _filter_entity_seeds
from engine.research.planner import _first_party_catalogue_boost
from engine.verified_research import apply_iberian_channel_sources
from engine.research.channel_directory import ingest_channel_directory, AUDIOCODES_PATH
from engine.research.documents import Document, Link


class IberianChannelSourcesTests(unittest.TestCase):
    def test_vendor_directory_has_priority_but_is_not_a_fact(self):
        row = {"name": "Extreme Networks", "fields": {}}
        seeds = seeds_for(row, ["integrators"], target={"section": "manufacturers"})
        self.assertEqual(seeds[0].url, "https://www.extremenetworks.com/partners/partner-locator/")
        self.assertEqual(seeds[0].source_type, "iberian-channel-discovery-lead")
        self.assertEqual(_first_party_catalogue_boost("manufacturers", "Extreme Networks", "integrators"), 2.1)
        self.assertFalse(any(s.source_type == "iberian-channel-discovery-lead"
                             for s in seeds_for(row, ["revenue"], target={"section": "manufacturers"})))

    def test_named_financial_source_is_not_a_generic_official_page(self):
        seeds = seeds_for({"name": "TD SYNNEX", "fields": {}}, ["revenue"],
                          target={"section": "distributors"})
        self.assertEqual(seeds[0].family, "financial")
        self.assertFalse(seeds[0].official)
        self.assertIn("channelpartner.es", seeds[0].url)
        self.assertIn(seeds[0], _filter_entity_seeds(seeds, "TD SYNNEX", "distributors"))

    def test_reviewed_partner_is_bidirectional_and_public(self):
        data = {"manufacturers": [{"name": "Sonar", "id": "m-sonar", "fields": {}}],
                "integrators": [], "distributors": []}
        counts = apply_iberian_channel_sources(data)
        self.assertEqual(counts["channel_relation_bindings"], 2)
        partner = data["integrators"][0]
        self.assertEqual(partner["name"], "Excentia")
        self.assertEqual(partner["fields"]["vendor_relations"]["value"], ["Sonar"])
        self.assertEqual(data["manufacturers"][0]["fields"]["integrators"]["value"], ["Excentia"])
        for section, field, value in (("manufacturers", "integrators", ["Excentia"]),
                                      ("integrators", "vendor_relations", ["Sonar"])):
            public, _ = project_verified_public_rows(data[section], section)
            self.assertEqual(public[0]["fields"][field]["value"], value)
        self.assertEqual(apply_iberian_channel_sources(data)["channel_relation_bindings"], 0)

    def test_revenue_keeps_year_and_territory_and_does_not_create_company(self):
        data = {"manufacturers": [], "integrators": [],
                "distributors": [{"name": "TD SYNNEX", "id": "dist", "fields": {}}]}
        stats = apply_iberian_channel_sources(data)
        self.assertEqual(stats["channel_revenue_observations"], 1)
        self.assertEqual(len(data["distributors"]), 1)
        field = data["distributors"][0]["fields"]["revenue"]
        self.assertEqual(field["value"], ["2.163 M€ · ventas 2025 · España"])
        self.assertEqual(field["items"][0]["evidence"][0]["provenance_origin"], "PUBLIC_SECONDARY")
        self.assertEqual(apply_iberian_channel_sources(data)["channel_revenue_observations"], 0)

    def test_exact_official_directory_card(self):
        vendor = {"name": "AudioCodes", "fields": {}}
        partner = {"name": "Example Partner", "fields": {}}
        data = {"manufacturers": [vendor], "integrators": [partner], "distributors": []}
        url = "https://www.audiocodes.com" + AUDIOCODES_PATH
        link = Link(url + "/example", "Example Partner")
        document = Document(url, "Channel partners", "Gold Partner Example Partner Madrid, Spain", (link,), "digest")
        self.assertEqual(ingest_channel_directory(data, vendor, document, "2026-12-02")["bindings"], 2)
        self.assertEqual(vendor["fields"]["integrators"]["value"], ["Example Partner"])
        self.assertEqual(partner["fields"]["vendor_relations"]["value"], ["AudioCodes"])
        self.assertEqual(ingest_channel_directory(data, vendor, document, "2026-12-02")["bindings"], 0)

    def test_directory_rejects_non_iberian_and_unofficial(self):
        vendor = {"name": "AudioCodes", "fields": {}}
        partner = {"name": "Example Partner", "fields": {}}
        data = {"manufacturers": [vendor], "integrators": [partner], "distributors": []}
        url = "https://www.audiocodes.com" + AUDIOCODES_PATH
        link = Link(url + "/example", "Example Partner")
        for document in (
            Document(url, "Partners", "Gold Partner Example Partner Paris, France", (link,), "digest"),
            Document(url.replace("www.audiocodes.com", "example.com"), "Partners", "Gold Partner Example Partner Madrid, Spain", (link,), "digest"),
        ):
            self.assertEqual(ingest_channel_directory(data, vendor, document, "2026-12-02")["bindings"], 0)

if __name__ == "__main__":
    unittest.main()
