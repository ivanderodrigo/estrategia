"""Generic architecture reports never accredit individual layer vendors."""

from copy import deepcopy
import json
import unittest

from engine.publication import (
    _downgrade_unbound_architecture_layer_vendors, public_payloads,
)
from scripts.attach_sase_layer_vendor_sources import (
    reconcile_architecture_quarantine, mark_exact_source_verified,
)


def proof(*, vendor="Cisco", layer="WAN / SD-WAN", architecture="SASE / SSE"):
    return {
        "source": vendor, "title": f"{vendor} official capability",
        "date": "2026-11-30", "retrieved_at": "2026-11-30",
        "description": "Official product documentation for this exact layer",
        "url": "https://www.cisco.com/c/en/us/products/security/secure-access/",
        "source_type": "manufacturer-product-documentation",
        "source_grade": "A", "official": True,
        "provenance_origin": "PUBLIC_PRIMARY", "classification": "public",
        "source_binding": "claim-specific", "atomic": True,
        "architecture": architecture, "layer": layer,
        "field": "layers", "item_value": vendor,
        "freshness_status": "current",
    }


def row():
    generic = {
        "source": "Forrester", "title": "SASE architectural framework",
        "date": "2026-01-02", "description": "General SASE market taxonomy",
        "url": "https://www.forrester.com/report/sase-framework",
        "classification": "public",
    }
    layers = {"layer": "WAN / SD-WAN", "vendors": ["Cisco", "Fortanix"],
              "vendor_items": [
                  {"value": "Cisco", "confidence": .99, "evidence": [generic, proof()]},
                  {"value": "Fortanix", "confidence": .99, "confidence_band": "high",
                   "assertion_status": "CONFIRMADO", "evidence": [generic]},
              ]}
    return {"name": "SASE / SSE", "fields": {
        "layers": {"value": [deepcopy(layers)],
                   "items": [{"value": deepcopy(layers)}],
                   "evidence": [generic]},
    }}


class ArchitectureVendorLayerProvenanceTest(unittest.TestCase):
    def test_no_green_for_generic_framework_and_keep_specific_primary(self):
        rows, exceptions = _downgrade_unbound_architecture_layer_vendors([row()])
        self.assertEqual(len(exceptions), 1)
        self.assertEqual(exceptions[0]["vendor"], "Fortanix")
        for layer in (rows[0]["fields"]["layers"]["value"][0],
                      rows[0]["fields"]["layers"]["items"][0]["value"]):
            cisco, fortanix = layer["vendor_items"]
            self.assertEqual(cisco["confidence"], .86)
            self.assertEqual(cisco["evidence_color"], "green")
            self.assertEqual(len(cisco["evidence"]), 1)
            self.assertEqual(fortanix["evidence"], [])
            self.assertEqual(fortanix["evidence_color"], "red")
            self.assertLessEqual(fortanix["confidence"], .38)
        # A general framework citation remains useful for the layer taxonomy.
        self.assertEqual(len(rows[0]["fields"]["layers"]["evidence"]), 1)

    def test_wrong_layer_vendor_or_architecture_cannot_cross_accredit(self):
        r = row()
        for source in [proof(layer="SSE"), proof(vendor="Fortanix"),
                       proof(architecture="Zero Trust")]:
            r["fields"]["layers"]["value"][0]["vendor_items"][0]["evidence"].append(source)
        rows, _ = _downgrade_unbound_architecture_layer_vendors([r])
        cisco = rows[0]["fields"]["layers"]["value"][0]["vendor_items"][0]
        self.assertEqual(cisco["evidence"], [proof()])

    def test_unbound_or_non_atomic_primary_is_not_enough(self):
        r = row()
        item = r["fields"]["layers"]["value"][0]["vendor_items"][0]
        non_atomic = proof()
        non_atomic.pop("atomic")
        generic = proof()
        generic.pop("source_binding")
        item["evidence"] = [non_atomic, generic]
        rows, exceptions = _downgrade_unbound_architecture_layer_vendors([r])
        self.assertEqual(len(exceptions), 2)
        self.assertEqual(rows[0]["fields"]["layers"]["value"][0]["vendor_items"][0]["evidence"], [])

    def test_public_json_hides_unproven_vendor_entirely(self):
        files, manifest = public_payloads({"architectures": [row()], "meta": {}, "schemas": {}})
        payload = json.loads(files["data/public/sections/architectures.json"])
        layer = payload["rows"][0]["fields"]["layers"]["value"][0]
        self.assertEqual(layer["vendors"], ["Cisco"])
        self.assertEqual([it["value"] for it in layer["vendor_items"]], ["Cisco"])
        (cisco,) = layer["vendor_items"]
        self.assertEqual(len(cisco["evidence_ids"]), 1)
        self.assertNotIn("Fortanix", json.dumps(payload))
        self.assertEqual(payload["rows"][0]["fields"]["layers"]["evidence_ids"], [])
        self.assertEqual(manifest["meta"]["verified_only_publication"]["by_section"]["architectures"]["hidden"], 1)
        audit = manifest["meta"]["architecture_vendor_layer_evidence_quarantine"]
        self.assertEqual(audit["downgraded_without_specific_proof"], 1)

    def test_official_sase_sources_reconcile_final_audit_counts(self):
        manifest = {"meta": {"architecture_vendor_layer_evidence_quarantine": {
            "downgraded_without_specific_proof": 3,
            "examples": [
                {"architecture": "SASE / SSE", "layer": "WAN", "vendor": "Cisco"},
                {"architecture": "SASE / SSE", "layer": "SSE", "vendor": "Unproven"},
                {"architecture": "Zero Trust", "layer": "Data Protection", "vendor": "Fortanix"},
            ],
        }}}
        resolved = reconcile_architecture_quarantine(manifest, {("WAN", "Cisco")})
        report = manifest["meta"]["architecture_vendor_layer_evidence_quarantine"]
        self.assertEqual(resolved, 1)
        self.assertEqual(report["downgraded_without_specific_proof"], 2)
        self.assertEqual(report["reaccredited_after_official_binding"], 1)
        self.assertEqual(len(report["examples"]), 2)

    def test_postbuild_official_source_updates_all_confidence_indicators(self):
        claim = {"value": "Cisco", "confidence": .38, "evidence_color": "red",
                 "fact_confidence": 0, "interpretation_confidence": 0,
                 "assertion_status": "PENDIENTE_DE_CONTRASTAR_AFIRMACION"}
        mark_exact_source_verified(claim)
        self.assertEqual(claim["confidence"], .86)
        self.assertEqual(claim["fact_confidence"], .86)
        self.assertEqual(claim["interpretation_confidence"], .86)
        self.assertEqual(claim["evidence_color"], "green")
        self.assertEqual(claim["evidence_level"], "strong")
        self.assertEqual(claim["assertion_status"], "CONFIRMADO")


if __name__ == "__main__":
    unittest.main()
