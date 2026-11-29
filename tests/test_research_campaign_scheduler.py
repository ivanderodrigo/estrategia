"""Multi-cycle coverage, without relaxing factual evidence gates."""

import unittest

from engine.research.campaign import select_campaign_targets
from engine.research.evidence_routing import prioritize_sources
from engine.research.sources import SourceSeed
from engine.research.state import ResearchState


class CampaignSchedulerTests(unittest.TestCase):
    def test_deep_campaign_rotates_unvisited_entities_instead_of_repeating_top_four(self):
        state = ResearchState()
        pool = [{"section": "integrators", "entity": f"Integrador {n:02}",
                 "priority": 200 - n, "fields": ["services"]} for n in range(12)]
        selections = []
        for _ in range(6):
            chosen, audit = select_campaign_targets(pool, state, limit=4, profile="deep")
            # Only the first three of four selected companies are reached
            # before the supervisor deadline in this simulation.
            selections.append({row["entity"] for row in chosen[:3]})
            self.assertEqual(audit["eligible_entities"], 12)
            self.assertEqual(audit["selected_entities"], 4)
            if audit["eligible_never_visited"] >= 2:
                self.assertTrue(any(
                    state.entity_visits(row["section"], row["entity"]) == 0
                    for row in chosen[:3]
                ))
            for row in chosen[:3]:
                state.record_entity_visit(row["section"], row["entity"])
        self.assertEqual(len(set.union(*selections)), 12)
        self.assertIn("Integrador 00", selections[0])
        self.assertIn("Integrador 01", selections[1])  # protected lane rotates too
        self.assertNotEqual(selections[0], selections[1])

    def test_last_visit_separates_same_name_in_two_sections(self):
        state = ResearchState()
        state.record_entity_visit("integrators", "Empresa Uno")
        self.assertEqual(state.entity_visits("integrators", "Empresa Uno"), 1)
        self.assertEqual(state.entity_visits("distributors", "Empresa Uno"), 0)
        self.assertIn("entities", state.export())
        self.assertEqual(state.gap("gap-one")["accepted"], 0)

    def test_source_yield_only_reorders_sources_inside_same_editorial_lane(self):
        state = ResearchState({"domains": {
            "dead.example.org": {"attempts": 30, "relevant_pages": 0, "accepted": 0, "successes": 3},
            "good.example.org": {"attempts": 30, "relevant_pages": 20, "accepted": 12, "successes": 25},
        }})
        bad = SourceSeed("https://dead.example.org/catalogue", "partners", False, "B", "search-discovery:untrusted", "Ejemplo")
        good = SourceSeed("https://good.example.org/catalogue", "partners", False, "B", "search-discovery:untrusted", "Ejemplo")
        archival = SourceSeed("https://dead.example.org/history", "partners", False, "B", "historical-revalidation", "Ejemplo")
        ordered = prioritize_sources([bad, good, archival], {"fields": ["vendor_relations"]}, source_state=state)
        self.assertEqual(ordered[0].url, archival.url)
        self.assertEqual(ordered[1].url, good.url)
        self.assertEqual(ordered[2].url, bad.url)


if __name__ == "__main__":
    unittest.main()
