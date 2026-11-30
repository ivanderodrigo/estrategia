"""A generic technology-area overlap must never certify a client/vendor link."""
from __future__ import annotations

import unittest

from engine.client_intelligence import derive_client_intelligence


class DerivedClientSafety(unittest.TestCase):
    def test_additive_client_derivation_returns_data_without_inventing_vendor_fit(self):
        data = {
            "schemas": {},
            "manufacturers": [{"name": "Vendor Alpha", "fields": {"capabilities": {
                "value": ["Cybersecurity"],
                "evidence": [{"source": "Vendor Alpha", "title": "Official capabilities",
                              "date": "2026-11-30", "description": "Cybersecurity services",
                              "url": "https://vendor-alpha.example/security", "official": True}],
            }}}],
            "clients_public": [{"name": "Entidad Pública", "fields": {"technology_signals": {
                "value": ["Cybersecurity"],
                "evidence": [{"source": "TED", "title": "Public security procurement",
                              "date": "2026-11-30", "description": "Cybersecurity tender",
                              "url": "https://ted.europa.eu/en/notice/-/detail/123456-2026",
                              "official": True}],
            }}}],
            "clients_private": [{"name": "Entidad Privada", "fields": {"westcon_fit": {
                "value": ["Pista antigua"], "items": [{"value": "Pista antigua", "evidence": []}],
            }}}],
        }
        returned = derive_client_intelligence(data)
        self.assertIs(returned, data)
        public = data["clients_public"][0]["fields"]
        self.assertNotIn("westcon_fit", public)
        self.assertIn("Cybersecurity", public["westcon_area"]["value"])
        self.assertEqual(data["clients_private"][0]["fields"]["westcon_fit"]["value"],
                         ["Pista antigua"])


if __name__ == "__main__":
    unittest.main()
