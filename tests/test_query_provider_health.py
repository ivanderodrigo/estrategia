"""Repeated provider failures must not monopolise a bounded deep cycle."""

import unittest
from unittest.mock import Mock, patch

import requests

from engine.research.provider_health import available, observe, public_summary, ranked_providers
from engine.research.query_discovery import discover


class ProviderHealthTests(unittest.TestCase):
    def test_circuit_reopens_after_backoff_and_success_resets_failures(self):
        health = {}
        for n in range(3):
            observe(health, "bing_rss", "failure", now=1_000 + n)
        self.assertFalse(available(health, "bing_rss", now=1_100))
        self.assertTrue(available(health, "bing_rss", now=2_000))
        observe(health, "bing_rss", "yield", now=2_000)
        self.assertEqual(health["bing_rss"]["consecutive_failures"], 0)
        self.assertIsNone(public_summary(health, now=2_001)["bing_rss"]["retry_after_ts"])

    def test_repeated_empty_result_cards_do_not_silence_other_entities(self):
        health = {}
        for n in range(45):
            observe(health, "duckduckgo_html", "empty", now=5_000 + n)
        self.assertTrue(available(health, "duckduckgo_html", now=5_100))
        self.assertTrue(available(health, "duckduckgo_html", now=6_000))
        self.assertEqual(public_summary(health, now=5_100)["duckduckgo_html"]["empty_total"], 45)

    def test_old_empty_circuit_is_ignored_when_resuming_research(self):
        previous = {"bing_rss": {"consecutive_empty": 8, "consecutive_failures": 0,
                                 "circuit_until_ts": 99_999}}
        self.assertTrue(available(previous, "bing_rss", now=5_000))
        observe(previous, "bing_rss", "empty", now=5_001)
        self.assertNotIn("circuit_until_ts", previous["bing_rss"])

    @patch("engine.research.query_discovery._search_provider", return_value=[])
    def test_many_empty_queries_still_search_both_indexes(self, provider):
        health = {}
        _, stats = discover(
            Mock(), [f'"Entidad {n}" especialización' for n in range(12)],
            fallback_family="official", providers=["bing_rss", "duckduckgo_html"],
            timeout_s=7, max_queries=12, results_per_query=2, provider_health=health,
        )
        self.assertEqual(provider.call_count, 24)
        self.assertEqual(stats["provider_circuit_skips"], 0)
        self.assertEqual(stats["empty_result_queries"], 12)

    def test_mature_candidate_yield_prefers_independent_index(self):
        health = {
            "bing_rss": {"attempts": 20, "yield_total": 1},
            "duckduckgo_html": {"attempts": 20, "yield_total": 12},
        }
        self.assertEqual(ranked_providers(["bing_rss", "duckduckgo_html"], health)[0], "duckduckgo_html")
        self.assertEqual(ranked_providers(["bing_rss", "duckduckgo_html"], {})[0], "bing_rss")

    @patch("engine.research.query_discovery._search_provider")
    def test_failed_bing_is_skipped_and_independent_index_still_searched(self, provider):
        def search(_session, name, query, **kwargs):
            if name == "bing_rss":
                raise requests.Timeout("blocked")
            return ["https://example.org/source/" + str(len(query))]
        provider.side_effect = search
        health = {}
        rows, stats = discover(
            Mock(), [f'"Entidad {n}" tecnología' for n in range(6)],
            fallback_family="official", providers=["bing_rss", "duckduckgo_html"],
            timeout_s=7, max_queries=6, results_per_query=2,
            provider_health=health,
        )
        self.assertTrue(rows)
        self.assertEqual(stats["provider_failures"], 3)
        self.assertEqual(stats["provider_circuit_skips"], 3)
        self.assertEqual(health["bing_rss"]["attempts"], 3)
        self.assertEqual(health["duckduckgo_html"]["attempts"], 6)
        self.assertTrue(any(row["providers_skipped"] for row in stats["query_records"]))


if __name__ == "__main__":
    unittest.main()
