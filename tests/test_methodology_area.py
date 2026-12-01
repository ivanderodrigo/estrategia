"""The observatory method is a first-class, evidence-backed area, not home noise."""

import json
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]


class MethodologyAreaTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.ui = (ROOT / 'assets/app/research-transparency.js').read_text(encoding='utf-8')
        cls.css = (ROOT / 'assets/app/research-transparency.css').read_text(encoding='utf-8')
        cls.data = json.loads((ROOT / 'data/public/research_transparency.json').read_text(encoding='utf-8'))

    def test_navigation_and_home_link_to_dedicated_area(self):
        self.assertIn('data-view="metodologia"', self.page)
        self.assertIn('data-cc-go="metodologia"', self.page)
        self.assertIn('id="metodologia" class="view methodology-view"', self.page)
        self.assertIn('id="methodologyTitle"', self.page)
        self.assertIn('assets/app/methodology.css', self.page)

    def test_home_has_no_long_research_or_audit_panel(self):
        home, methodology = self.page.split('<section id="fabricantes"', 1)[0], self.page.split('<section id="metodologia"', 1)[1]
        self.assertNotIn('id="researchObservatory"', home)
        self.assertNotIn('id="ccDebt"', home)
        self.assertNotIn('id="ccAudit"', home)
        self.assertIn('data-cc-go="metodologia"', home)
        self.assertIn('id="researchObservatory"', methodology)
        self.assertIn('<details class="methodology-audit', methodology)
        self.assertIn('id="ccDebt"', methodology)
        self.assertIn('id="ccAudit"', methodology)

    def test_architecture_is_specific_to_real_runtime(self):
        for token in ('Del origen al dato público', '01 · ORIGEN', '02 · PLANIFICACIÓN',
                      '03 · DESCUBRIMIENTO', '04 · VALIDACIÓN', '05 · MODELO',
                      '06 · PUBLICACIÓN', 'data/current/', 'engine/research/',
                      'data/public/', 'engine/public_visibility.py', 'GitHub Actions'):
            self.assertIn(token, self.page)

    def test_real_queries_and_source_rules_are_accessible(self):
        self.assertTrue(self.data.get('executed_query_log_available'))
        self.assertTrue(self.data.get('executed_query_log'))
        self.assertTrue(self.data.get('search_strategy', {}).get('source_lanes'))
        self.assertTrue(self.data.get('search_strategy', {}).get('acceptance_criteria'))
        for token in ('Fuentes y criterios', 'Consultas ejecutadas',
                      'Rendimiento de fuentes', 'Agenda de investigación',
                      'site:', 'field_search_terms', 'executed_query_log',
                      'source_attempt_log', 'acceptance_criteria', 'rejection_criteria'):
            self.assertIn(token, self.ui)
        self.assertIn('.methodology-view .rto-table', self.css)

    def test_no_default_breach_banner(self):
        self.assertNotIn('${coverageSlo()}', self.ui)
        self.assertNotIn('Objetivo máximo 10 % incumplido', self.ui)
        self.assertNotIn('data-research-scroll', self.page)
        freshness = (ROOT / 'assets/app/command-center.js').read_text(encoding='utf-8')
        self.assertNotIn(' · Integridad estructural ', freshness)
        self.assertNotIn(' · Verificación independiente de enlaces:', freshness)
        self.assertNotIn(' · ALERTA:', freshness)


if __name__ == '__main__':
    unittest.main()
