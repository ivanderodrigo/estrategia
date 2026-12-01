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

# Literal capability labels checked against the *individual published slide*,
# not merely inferred from the manufacturer heading or the full presentation.
# For example Fortanix slide 16 explicitly says "Runtime Encryption" but not
# "Tokenization"; Cisco slide 11 cannot substantiate Wi-Fi on a different page.
CORPORATE_EXPLICIT_CAPABILITIES: dict[int, frozenset[str]] = {
    slide: frozenset(labels) for slide, labels in {
        8: ("Threat Intelligence", "SIEM/SOAR", "MITRE ATT&CK"),
        9: ("Breach & Attack Simulation", "CTEM", "Adversarial Exposure Validation"),
        11: ("Secure Firewall", "SSE", "XDR", "MFA", "Zero Trust"),
        12: ("OT Security", "IoT/XIoT Security"),
        13: ("Cloud Security", "MDR"),
        14: ("Application Security",),
        15: ("Security Policy Management",),
        16: ("Data Security", "Confidential Computing", "Runtime Encryption"),
        18: ("MSSP", "MDR", "SOC 24x7"),
        19: ("HEAT",),
        20: ("Network Visibility", "NDR", "DDoS Protection"),
        21: ("API Security",),
        22: ("IAM", "CIAM", "SSO", "MFA", "Zero Trust"),
        23: ("NGFW", "SASE", "CNAPP", "XDR", "XSIAM"),
        24: ("SSO", "MFA", "API Security"),
        25: ("Email Security", "DLP", "Human-Centric Security"),
        26: ("NDR", "XDR"),
        27: ("CTEM", "Exposure Management"),
        28: ("Zero Trust", "ZTNA", "SWG", "CASB", "DLP"),
        29: ("Secrets Management", "Zero Trust"),
        40: ("Optical Transport", "WDM/OTN"),
        42: ("DDI", "DNS", "DHCP", "IPAM"),
        43: ("Wireless WAN", "4G/5G", "IoT"),
        44: ("Campus", "Wi-Fi", "Switching", "Routing", "NAC"),
        46: ("IP/MPLS", "Fixed Access", "Segment Routing"),
        48: ("Smart Wi-Fi", "Captive Portal"),
        59: ("UC", "Voice", "SBC", "Microsoft Teams", "Contact Center", "Direct Routing"),
        60: ("UC", "Contact Center", "Hybrid Cloud"),
        61: ("Cloud Infrastructure", "Marketplace", "AI"),
        62: ("Cloud Infrastructure", "AI Platform"),
        63: ("HPC",),
        64: ("RPA", "Intelligent Automation", "Agentic AI"),
    }.items()
}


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


def corporate_claim_slide_url(slide: int | None, *, field: str, value: object) -> str:
    """Link only if that specific slide can substantiate that specific claim."""
    url = corporate_slide_url(slide)
    if not url:
        return ""
    if field in {"westcon_spain", "domain"}:
        return url
    if field == "capabilities" and value in CORPORATE_EXPLICIT_CAPABILITIES.get(slide, ()):
        return url
    return ""
