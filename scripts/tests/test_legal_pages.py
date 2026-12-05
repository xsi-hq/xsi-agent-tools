#!/usr/bin/env python3
"""Legal pages (t856u / point 24): no placeholders, no private address, footer links."""
from __future__ import annotations

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LEGAL = ("legal.html", "terms.html", "privacy.html")
FORBIDDEN = (
    "À FOURNIR",
    "A FOURNIR",
    "[ADRESSE",
    "[TÉLÉPHONE",
    "[TELEPHONE",
    "Aselies",
    "aselies",
    "Jumet",
    "6040",
)
# Standard site chrome, excluding tiny redirects and the Search Console file.
SKIP_FOOTER = {
    "googleb2a8f30365b2e5d1.html",
    "compare/website-screenshot-api-vs-screenshotone.html",
    "guides/website-screenshot-api-cheap.html",
    "tools/website-screenshot-api.html",
}


def html_files():
    for p in ROOT.rglob("*.html"):
        if any(part.startswith(".") for part in p.parts):
            continue
        yield p


class LegalPagesTests(unittest.TestCase):
    def test_pages_exist_with_identity(self):
        for name in LEGAL:
            text = (ROOT / name).read_text()
            self.assertIn("<h1>", text)
            self.assertIn("Bilal Belferkous", text)
            self.assertIn("XSI-Ai", text)
            self.assertIn("Belgium", text)
            self.assertIn("contact@xsi-ai.com", text)
            self.assertIn("unregistered", text.lower())
            self.assertNotRegex(text, r"tel:", re.I)
            self.assertNotRegex(text, r"\+32")

    def test_no_placeholders_or_private_address(self):
        for name in LEGAL:
            text = (ROOT / name).read_text()
            for bad in FORBIDDEN:
                self.assertNotIn(bad, text, f"{name} contains {bad!r}")

    def test_host_and_processor_are_real(self):
        legal = (ROOT / "legal.html").read_text()
        self.assertIn("GitHub Pages", legal)
        self.assertIn("GitHub.com", legal)
        self.assertIn("Apify", legal)
        self.assertNotIn("Cloudflare Web Analytics", legal)
        privacy = (ROOT / "privacy.html").read_text()
        # Privacy must not claim a measurement script we do not run.
        self.assertIn("no analytics script", privacy.lower())
        self.assertIn("no Cloudflare Web Analytics", privacy)

    def test_standard_footers_link_to_legal_pages(self):
        missing = []
        for p in html_files():
            rel = str(p.relative_to(ROOT))
            if rel in SKIP_FOOTER:
                continue
            text = p.read_text()
            if "<footer" not in text:
                continue
            for href in ("/legal.html", "/terms.html", "/privacy.html"):
                if href not in text:
                    missing.append(f"{rel} missing {href}")
        self.assertEqual(missing, [])

    def test_sitemap_lists_legal_pages(self):
        sm = (ROOT / "sitemap.xml").read_text()
        for name in LEGAL:
            self.assertIn(f"https://tools.xsi-ai.com/{name}", sm)


    def test_no_broken_apify_legal_url(self):
        """D1: never link to https://apify.com/legal (HTTP 404). Use the docs URLs that return 200."""
        forbidden = "https://apify.com/legal"
        terms = (ROOT / "terms.html").read_text()
        privacy = (ROOT / "privacy.html").read_text()
        self.assertNotIn(forbidden, terms)
        self.assertNotIn(forbidden, privacy)
        self.assertIn("https://docs.apify.com/legal/general-terms-and-conditions", terms)
        self.assertIn("https://docs.apify.com/legal/privacy-policy", privacy)
        for name in LEGAL:
            self.assertNotIn(forbidden, (ROOT / name).read_text())

    def test_titles_use_xsi_ai_brand(self):
        """D2: title, og:title and twitter:title say XSI-Ai Agent Tools, not xsi Agent Tools."""
        for name in LEGAL:
            text = (ROOT / name).read_text()
            self.assertNotIn("xsi Agent Tools", text)
            for attr in (
                r"<title>(.*?)</title>",
                r'<meta property="og:title" content="([^"]*)"',
                r'<meta name="twitter:title" content="([^"]*)"',
            ):
                m = re.search(attr, text)
                self.assertIsNotNone(m, f"{name} missing {attr}")
                self.assertIn("XSI-Ai Agent Tools", m.group(1), f"{name} {attr}")

if __name__ == "__main__":
    unittest.main()
