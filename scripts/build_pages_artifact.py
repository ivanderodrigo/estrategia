#!/usr/bin/env python3
"""Build the public Pages boundary from an explicit evidence-only allowlist.

The repository retains historical leads for unattended research.  A Pages
artifact must not include them, even though the browser currently hides those
views: static files are otherwise reachable directly by URL.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from shutil import copy2, copytree


ROOT = Path(__file__).resolve().parents[1]
PUBLIC_SECTIONS = (
    "manufacturers", "distributors", "integrators", "clients_public",
    "clients_private", "trends", "architectures",
)
PUBLIC_REPORTS = (
    "audit_integrity.json", "debt_overview.json", "evidence_graph_status.json",
    "last_run.json", "manifest.json", "news_publication_dates.json",
    "procurement_lifecycle.json", "research_transparency.json",
    "scheduled_workflow_health.json", "source_verification_status.json",
)
# These reports contain aggregate counts only, never individual unverified
# entity/field/value/source candidates.
AGGREGATE_HISTORICAL_REPORTS = ("summary.json", "verification_status.json")


def build(destination: Path, *, source: Path = ROOT) -> dict[str, int]:
    destination = destination.resolve()
    source = source.resolve()
    if destination.exists() and any(destination.iterdir()):
        raise ValueError(f"Destination must be empty to prevent stale unverified files: {destination}")
    protected = (source / "data", source / "assets/app", source / "config")
    if destination == source or any(
        destination == path or path in destination.parents for path in protected
    ):
        raise ValueError("Destination cannot replace research data or source assets")

    def copy(relative: str) -> None:
        original = source / relative
        if not original.is_file() or original.is_symlink():
            raise FileNotFoundError(f"Missing or unsafe public asset: {relative}")
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        copy2(original, target)

    for relative in ("index.html", "404.html", "memoria-historica.html", "assets/favicon.svg"):
        copy(relative)
    app = source / "assets/app"
    if not app.is_dir() or app.is_symlink():
        raise FileNotFoundError("Missing frontend assets/app")
    # Refuse symlinks before copying the nested simulator and other assets.
    if any(path.is_symlink() for path in app.rglob("*")):
        raise ValueError("Symlink in public frontend assets")
    copytree(app, destination / "assets/app")
    # The standalone hub is an explicit public, non-research directory.
    # Only its curated static files are allowed into the Pages artifact.
    for name in ("index.html", "apps.json", "favicon.svg", "README.md"):
        copy(f"hub/{name}")
    copy("config/current/non_vendor_labels.json")
    if (source / "CNAME").is_file():
        copy("CNAME")

    for name in PUBLIC_REPORTS:
        copy(f"data/public/{name}")
    for section in PUBLIC_SECTIONS:
        copy(f"data/public/sections/{section}.json")
    for name in AGGREGATE_HISTORICAL_REPORTS:
        copy(f"data/public/historical/current/{name}")

    # Review examples identify claims that are expressly *not* accredited.
    # Keep their counts in the UI, but never export those candidate identities.
    verification_file = destination / "data/public/source_verification_status.json"
    verification = json.loads(verification_file.read_text(encoding="utf-8"))
    claim_review = verification.get("live_claim_review")
    if isinstance(claim_review, dict):
        claim_review.pop("review_examples", None)
    verification_file.write_text(
        json.dumps(verification, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )

    return {
        "public_sections": len(PUBLIC_SECTIONS),
        "public_reports": len(PUBLIC_REPORTS),
        "historical_aggregate_reports": len(AGGREGATE_HISTORICAL_REPORTS),
        "historical_research_files_exposed": 0,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--destination", type=Path, default=ROOT / "_site")
    args = parser.parse_args()
    print(json.dumps(build(args.destination), ensure_ascii=False))
