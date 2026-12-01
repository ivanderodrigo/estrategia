"""Prevent historical source loss in nested architecture tabs and audits."""
import json
import unittest
from pathlib import Path

from scripts.audit_public_consistency import evaluate
from engine.publication import _compact_object

ROOT = Path(__file__).resolve().parents[1]


class HistoricalVisibleLinkCoverage(unittest.TestCase):
    def test_all_architecture_and_trend_archive_claims_have_urls(self):
        for section in ('trends', 'architectures'):
            for prefix in ('', 'git_'):
                data = json.loads((ROOT / f'data/public/historical/current/{prefix}{section}.json').read_text(encoding='utf-8'))
                claims = [claim for fields in data.get('entities', {}).values()
                          for records in fields.values() for claim in records]
                self.assertGreater(len(claims), 0)
                self.assertTrue(all(any(u.startswith('https://') for u in c.get('urls', [])) for c in claims))

    def test_public_projection_removes_confirmation_when_proof_is_filtered(self):
        old = {"value": "Una relación", "confidence": 0.99, "assertion_status": "CONFIRMADO",
               "evidence": [{"provenance_origin": "LEGACY_UNRESOLVED", "title": "Archivo"}]}
        projected = _compact_object(old, {})
        self.assertEqual(projected["evidence_ids"], [])
        self.assertEqual(projected["assertion_status"], "PENDIENTE_DE_CONTRASTAR_AFIRMACION")
        self.assertEqual(old["assertion_status"], "CONFIRMADO")

    def test_nested_architecture_vendor_is_hidden_until_exact_proof(self):
        section = json.loads((ROOT / 'data/public/sections/architectures.json').read_text(encoding='utf-8'))
        manifest = json.loads((ROOT / 'data/public/manifest.json').read_text(encoding='utf-8'))
        modern_soc = next(r for r in section['rows'] if r['name'] == 'Modern SOC / SecOps')
        nested_vendors = {v for layer in modern_soc['fields']['layers']['value'] for v in layer.get('vendors', [])}
        # The historical trail remains available to researchers, but does
        # not accredit the corresponding public architecture/vendor mapping.
        sources = []
        for name in ('architectures', 'git_architectures'):
            history = json.loads((ROOT / f'data/public/historical/current/{name}.json').read_text(encoding='utf-8'))
            sources.extend(history['entities'].get('modern soc secops', {}).get('vendors', []))
        # A code-only merge triggers the expensive rebuild asynchronously.
        # Existing static JSON can be the previous snapshot during preflight.
        if manifest.get('meta', {}).get('verified_only_publication'):
            self.assertNotIn('Anomali', nested_vendors)
            self.assertFalse(any(item.get('value') == 'Anomali'
                                 for item in modern_soc['fields']['vendors']['items']))
        self.assertTrue(any(c['value'] == 'Anomali' and c['urls'] for c in sources))
        frontend = (ROOT / 'assets/app/intelligence.js').read_text(encoding='utf-8')
        self.assertNotIn('SHOW_UNACCREDITED_RESEARCH', frontend)
        self.assertNotIn("fetch('data/public/historical/current/'+section", frontend)

    def test_audit_explicitly_separates_urls_from_accreditation(self):
        result = evaluate()
        coverage = result['historical_link_coverage']
        self.assertTrue(result['historical_url_presence_is_not_claim_accreditation'])
        self.assertGreater(coverage['claims'], 1000)
        self.assertEqual(coverage['claims_without_urls'], 0)
        self.assertEqual(coverage['claims_with_invalid_urls'], 0)
        verification = result['historical_verification']
        self.assertTrue(verification['available'])
        self.assertTrue(verification['snapshot_matches'])
        self.assertLessEqual(verification['verified_claim_source_pairs'], verification['claim_source_pairs_reviewed'])


if __name__ == '__main__':
    unittest.main()
