#!/usr/bin/env python3
"""Legal pages (t856u / t863u): vault address only in legal.html, footer links."""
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
    # Common typo of the vault street name; the published spelling must not use this form.
    "Aselies",
    "aselies",
)
# Standard site chrome, excluding tiny redirects and the Search Console file.
SKIP_FOOTER = {
    "googleb2a8f30365b2e5d1.html",
    "compare/website-screenshot-api-vs-screenshotone.html",
    "guides/website-screenshot-api-cheap.html",
    "tools/website-screenshot-api.html",
}

ADDR_ITEM = re.compile(r"<li>\s*Postal address:\s*(.*?)\s*</li>", re.I | re.S)
SKIP_WORDS = {"bilal", "belferkous", "belgique", "belgium", "postal", "address"}
SKIP_DIR_PARTS = {".git", "__pycache__"}


def html_files():
    for p in ROOT.rglob("*.html"):
        if any(part.startswith(".") for part in p.parts):
            continue
        yield p


def iter_repo_files():
    for p in ROOT.rglob("*"):
        if not p.is_file():
            continue
        if any(part in SKIP_DIR_PARTS for part in p.parts):
            continue
        yield p


def vault_address_from_legal(text: str) -> str:
    m = ADDR_ITEM.search(text)
    if not m:
        return ""
    inner = re.sub(r"<[^>]+>", " ", m.group(1))
    return re.sub(r"\s+", " ", inner).strip()


def distinctive_tokens(addr: str) -> list[str]:
    tokens = re.findall(r"[A-Za-zÀ-ÿ0-9]+", addr)
    return [t for t in tokens if len(t) >= 4 and t.lower() not in SKIP_WORDS]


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

    def test_no_placeholders(self):
        for name in LEGAL:
            text = (ROOT / name).read_text()
            for bad in FORBIDDEN:
                self.assertNotIn(bad, text, f"{name} contains {bad!r}")

    def test_vault_address_only_in_legal_html(self):
        """C1 v2 (t863u): the vault address appears only in legal.html, Publisher section."""
        legal = (ROOT / "legal.html").read_text(encoding="utf-8")
        addr = vault_address_from_legal(legal)
        self.assertTrue(
            addr,
            "legal.html Publisher section must include a Postal address list item",
        )
        self.assertIn("Bilal Belferkous", addr)
        self.assertRegex(addr, r"\b\d{4}\b")
        self.assertRegex(addr, r"Belgique|Belgium")
        self.assertRegex(addr, r"\b\d+\b")

        for m in re.finditer(
            r'<script type="application/ld\+json">(.*?)</script>', legal, re.S
        ):
            self.assertNotIn(addr, m.group(1), "vault address must not appear in JSON-LD")
            for tok in distinctive_tokens(addr):
                self.assertNotIn(tok, m.group(1), f"{tok!r} leaked into JSON-LD")

        # The full vault address must appear in exactly one file: legal.html.
        # Isolated tokens (city, postcode) may appear as audit keywords in
        # historical .quality/ verdicts; those files must not contain the
        # address itself. Token leaks are checked on the published tree only.
        published_parts_skip = {".quality", ".github", "scripts", ".git", "__pycache__"}
        published_suffixes = {
            ".html",
            ".xml",
            ".txt",
            ".json",
            ".webmanifest",
            ".md",
        }
        leaks = []
        token_leaks = []
        for path in iter_repo_files():
            if path.resolve() == (ROOT / "legal.html").resolve():
                continue
            try:
                text = path.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            rel = path.relative_to(ROOT)
            if addr in text:
                leaks.append(str(rel))
            parts = set(rel.parts)
            if parts & published_parts_skip:
                continue
            if path.suffix.lower() not in published_suffixes and path.name != "CNAME":
                continue
            for tok in distinctive_tokens(addr):
                if tok in text:
                    token_leaks.append(f"{rel} contains a vault-address token")
        self.assertEqual(leaks, [], "full vault address must not appear outside legal.html")
        self.assertEqual(token_leaks, [], "vault-address tokens must not appear in the published tree outside legal.html")

    def test_legal_notice_noindex_absent_from_sitemap(self):
        legal = (ROOT / "legal.html").read_text(encoding="utf-8")
        self.assertRegex(
            legal,
            r'<meta\s+name="robots"\s+content="noindex"',
            re.I,
        )
        sm = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertNotIn("https://tools.xsi-ai.com/legal.html", sm)
        for name in ("terms.html", "privacy.html"):
            self.assertIn(f"https://tools.xsi-ai.com/{name}", sm)
        for name in ("llms.txt", "llms-full.txt"):
            path = ROOT / name
            if path.exists():
                self.assertNotIn(vault_address_from_legal(legal), path.read_text(encoding="utf-8"))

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
