import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from engine.research.query_discovery import (
    _parse_bing_rss,
    _parse_duckduckgo_html,
    _result_matches_subject,
    _safe_result_url,
    discover,
)


class QueryDiscoveryTests(unittest.TestCase):
    @patch("engine.research.security._public_dns", new=lambda host: host in {"example.com", "example.org"})
    def test_bing_rss_extracts_public_result_and_drops_search_host(self):
        xml = """<rss><channel>
        <item><title>A</title><link>https://example.com/partners/acme</link></item>
        <item><title>B</title><link>https://www.bing.com/search?q=acme</link></item>
        </channel></rss>"""
        self.assertEqual(_parse_bing_rss(xml), ["https://example.com/partners/acme"])

    @patch("engine.research.security._public_dns", new=lambda host: host in {"example.com", "example.org"})
    def test_duckduckgo_wrapper_is_unwrapped(self):
        html = '<a href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.org%2Fcase-study">x</a>'
        self.assertEqual(_parse_duckduckgo_html(html), ["https://example.org/case-study"])

    @patch("engine.research.security._public_dns", new=lambda host: host in {"example.com", "example.org"})
    def test_bing_results_require_the_researched_subject_not_an_unrelated_city(self):
        xml = """<rss><channel>
          <item><title>Atlanta travel guide</title>
            <description>Hotels in Atlanta</description><link>https://example.com/atlanta</link></item>
          <item><title>SPMS · Serviços Partilhados do Ministério da Saúde</title>
            <description>Serviços e contratos de tecnologia</description><link>https://example.org/saude</link></item>
        </channel></rss>"""
        query = '"Serviços Partilhados do Ministério da Saúde" tecnologia'
        self.assertEqual(_parse_bing_rss(xml, query), ["https://example.org/saude"])
        self.assertTrue(_result_matches_subject('"Serviços Partilhados do Ministério da Saúde, EPE"',
                        "SPMS · Contratação", "", "https://www.spms.min-saude.pt/contratos"))

    @patch("engine.research.security._public_dns", new=lambda host: host in {"example.com", "example.org"})
    def test_duckduckgo_ignores_navigation_and_off_topic_search_cards(self):
        html = """<a href="https://example.com/atlanta">Popular searches</a>
          <div class="result"><a class="result__a" href="https://example.com/atlanta">Things to do in Atlanta</a>
          <div class="result__snippet">Travel Georgia</div></div>
          <div class="result"><a class="result__a" href="https://example.org/partners">Econocom partner directory</a>
          <div class="result__snippet">Econocom Spain technology alliances</div></div>"""
        self.assertEqual(_parse_duckduckgo_html(html, '"Econocom Spain" partners'),
                         ["https://example.org/partners"])

    def test_source_name_is_not_inferred_from_unrelated_result(self):
        self.assertFalse(_result_matches_subject('"Kudelski Security" XM Cyber',
                         "New Cybersecurity Headlines", "Managed detection and response", "https://news.example.org/"))
        self.assertTrue(_result_matches_subject('"Kudelski Security" XM Cyber',
                        "Kudelski Security and its technology partners", "", "https://news.example.org/"))

    def test_non_public_or_social_results_are_not_candidates(self):
        self.assertEqual(_safe_result_url("https://linkedin.com/company/acme"), "")
        self.assertEqual(_safe_result_url("javascript:alert(1)"), "")

    @patch("engine.research.query_discovery._search_provider")
    def test_discovery_diversifies_hosts_and_retains_provenance(self, provider):
        provider.return_value = [
            "https://example.com/a", "https://example.com/b",
            "https://example.com/c", "https://another.example.org/d",
        ]
        seeds, stats = discover(Mock(), ['Example partnerships'],
            fallback_family="partners", providers=["bing_rss"],
            timeout_s=5, max_queries=1, results_per_query=8)
        self.assertEqual(len(seeds), 3)
        self.assertEqual(stats["host_saturation_skipped"], 1)
        self.assertTrue(all(not seed.official for seed in seeds))

    @patch("engine.research.query_discovery._search_provider")
    def test_alternative_engine_runs_when_first_only_duplicates(self, provider):
        provider.side_effect = [
            ["https://same.example.org/a"],
            ["https://same.example.org/a"],
            ["https://other.example.org/b"],
            [],
        ]
        leads, diagnostics = discover(Mock(), ["entity partners", "entity solutions"],
            fallback_family="partners", providers=["bing_rss", "duckduckgo_html"],
            timeout_s=5, max_queries=2, results_per_query=4)
        self.assertEqual(len(leads), 2)
        self.assertEqual(diagnostics["queries_attempted"], 4)
        self.assertGreaterEqual(diagnostics["duplicate_urls_skipped"], 1)

    def test_daily_cooldown_rescue_is_bounded_and_keeps_provenance_gates(self):
        source = (Path(__file__).resolve().parents[1] / "engine/research/web_intelligence.py").read_text(encoding="utf-8")
        self.assertIn('if profile in {"daily", "deep"} and not targets:', source)
        self.assertIn('targets = rotated[:(12 if profile == "daily" else 36)]', source)
        self.assertIn('"rescue_targets_after_cooldown": rescue_targets', source)


if __name__ == "__main__":
    unittest.main()
