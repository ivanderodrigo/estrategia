"""Verified public facsimiles of the Westcon FY2027 corporate slides.

The source is Iván Rodrigo's published presentation library, not an
independent Westcon corporate website. A slide can substantiate Westcon's own
current first-party statement only when its exact claim is already mapped;
its availability never establishes third-party products, partners or clients.
"""
from __future__ import annotations

PRESENTATIONS_APP_URL = "https://ivanderodrigo.github.io/presentaciones/"
PRESENTATIONS_REPOSITORY = "ivanderodrigo/presentaciones"
PRESENTATIONS_SOURCE_REVISION = "478596e7a5e1e5f9de78b5c1b5396e98bbae200d"

# The published library preserves the original 84-page FY27 numbering, but
# no longer exposes the superseded Juniper (45) and Ruckus (47) pages.
PUBLIC_CORPORATE_SLIDES = frozenset(range(1, 85)) - {45, 47}


def corporate_slide_url(slide: int | None) -> str:
    """Directly inspectable image; no manufactured links for removed pages."""
    if type(slide) is not int or slide not in PUBLIC_CORPORATE_SLIDES:
        return ""
    return f"{PRESENTATIONS_APP_URL}assets/source-slides/corporate/slide-{slide:02d}.png"


def corporate_slide_permalink(slide: int | None) -> str:
    """Immutable GitHub source for later provenance/version comparison."""
    if type(slide) is not int or slide not in PUBLIC_CORPORATE_SLIDES:
        return ""
    return (f"https://github.com/{PRESENTATIONS_REPOSITORY}/blob/"
            f"{PRESENTATIONS_SOURCE_REVISION}/assets/source-slides/corporate/slide-{slide:02d}.png")
