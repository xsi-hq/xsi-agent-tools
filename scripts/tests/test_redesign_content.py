#!/usr/bin/env python3
"""Redesign v2 (2026-12-06): factual content, URLs and machine files must be identical to the
baseline commit (main before the redesign). Only the design changes, plus the documented additions:
the home page block "Built for growth teams and their AI agents" (#why ... #tools) and the hero
console (figure.console, an excerpt of the real run already shown under "Real output").

Baseline: XSI_BASELINE_REF (default: 6853b5cc, main on 2026-12-06 before the redesign)."""
from __future__ import annotations
import os, re, subprocess, unittest
from pathlib import Path
from _site_text import zone, head_facts

ROOT = Path(__file__).resolve().parents[2]
BASE = os.environ.get("XSI_BASELINE_REF", "6853b5ccc6fbb6b42b85339c37db2b848bda60c1")
MACHINE_FILES = ["sitemap.xml", "robots.txt", "llms.txt", "llms-full.txt", ".well-known/security.txt", "server.json",
                 "site.webmanifest", "CNAME", "glama.json", "examples/sample-output.json"]
SKIP = {"googleb2a8f30365b2e5d1.html"}
GENERATED = {"actors.html"}  # gen_vitrines.py builds it from index.html's header; its old copy of the home hero is gone


def git_show(path: str) -> str | None:
    r = subprocess.run(["git", "-C", str(ROOT), "show", f"{BASE}:{path}"], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def resolve_base():
    r = subprocess.run(["git", "-C", str(ROOT), "rev-parse", "--verify", f"{BASE}^{{commit}}"], capture_output=True, text=True)
    return r.returncode == 0


def pages():
    out = subprocess.run(["git", "-C", str(ROOT), "ls-tree", "-r", "--name-only", BASE], capture_output=True, text=True).stdout.split()
    return [p for p in out if p.endswith(".html") and p not in SKIP and not p.startswith(("scripts/", ".quality/", ".github/"))]


@unittest.skipUnless(resolve_base(), f"baseline {BASE} not in this clone (fetch main history)")
class RedesignContentTests(unittest.TestCase):
    def test_same_pages_and_urls(self):
        for p in pages():
            self.assertTrue((ROOT / p).exists(), f"page removed: {p}")

    def test_machine_files_unchanged(self):
        for f in MACHINE_FILES:
            old = git_show(f)
            if old is None:
                continue
            self.assertEqual((ROOT / f).read_text(), old, f"{f} changed")

    def test_head_facts_unchanged(self):
        # title, description, robots (legal.html keeps noindex), canonical, OpenGraph, Twitter, JSON-LD, lang
        for p in pages():
            old, new = head_facts(git_show(p)), head_facts((ROOT / p).read_text())
            self.assertEqual(old, new, p)

    def test_content_text_unchanged(self):
        for p in pages():
            old_html, new_html = git_show(p), (ROOT / p).read_text()
            if "<main" not in old_html and '<section class="hero">' not in old_html:
                self.assertEqual(old_html, new_html, f"{p}: stub changed")
                continue
            if p in GENERATED:
                old_html = re.sub(r'<section class="hero">.*?</section>', "", old_html, count=1, flags=re.S)
            for snippet in P3_ADDITIONS.get(p, ()):
                self.assertEqual(new_html.count(snippet), 1, f"{p}: approved P3 addition missing or duplicated")
                new_html = new_html.replace(snippet, "")
            old_t, old_l = zone(old_html)
            new_t, new_l = zone(new_html, skip_classes={"console"})
            self.assertEqual(old_t, new_t, f"{p}: visible content text differs")
            self.assertEqual(old_l, new_l, f"{p}: content links differ")

    def test_footer_unchanged(self):
        for p in pages():
            old_t, old_l = zone(git_show(p), "footer")
            new_t, new_l = zone((ROOT / p).read_text(), "footer")
            self.assertEqual((old_t, old_l), (new_t, new_l), p)

    def test_navigation_links_kept(self):
        for p in pages():
            old = set(re.findall(r'<nav[^>]*>(.*?)</nav>', git_show(p), re.S))
            new = (ROOT / p).read_text()
            for block in old:
                for href in re.findall(r'href="([^"]+)"', block):
                    self.assertIn(f'href="{href}"', new, f"{p}: nav link {href} lost")


# P3 follow-ups to the Quality PASS on 5cf9022a (06/12/2026): the only content added after the redesign.
P3_ADDITIONS = {
    "actors.html": ('<form class="hsearch" action="index.html" method="get" role="search"><label for="hq" class="skip">Search the tools</label>'
                    '<input id="hq" name="q" type="search" placeholder="Search tools: ads, Clay, ChatGPT, robots.txt…">'
                    '<button class="btn btn-p" type="submit">Search</button></form>',),
    "privacy.html": ('\n<p>The colour-theme button remembers your choice (light or dark) in your browser\'s local storage, under the key '
                     '<code>xsi-theme</code>. It only stores that theme preference, on your device: it is not a cookie and is never '
                     'sent to us or to anyone else. Choosing "system" deletes it.</p>',),
}


class RedesignAdditionsTests(unittest.TestCase):
    def test_home_additions_are_sourced(self):
        t = (ROOT / "index.html").read_text()
        add = t[t.index('<h2 id="why">'):t.index('<h2 id="tools">')]
        text = re.sub(r"<[^>]+>", " ", add)
        # no figures of any kind are added (no invented numbers, reviews or clients)
        self.assertIsNone(re.search(r"\d", re.sub(r"\.txt|SKILL\.md|llms-full|mcp\.apify\.com|n8n", "", text)), "a number appeared in the new home block")
        for bad in ("review", "testimonial", "trusted by", "customers", "clients", "★", "rating"):
            self.assertNotIn(bad, text.lower())
        # every link of the block points to an existing page or anchor
        for href in re.findall(r'href="([^"]+)"', add):
            target = href.split("#")[0]
            if target:
                path = ROOT / target
                self.assertTrue(path.exists() or (path / "index.html").exists(), href)

    def test_console_excerpt_matches_real_output(self):
        t = (ROOT / "index.html").read_text()
        fig = t[t.index('<figure class="console"'):t.index("</figure>")]
        for fact in ('"Nike Retail BV"', '"IMAGE"', '"FR"', "1846", "biPCUmNEKOhNQP5oO", "xsi/google-ads-transparency"):
            self.assertIn(fact, re.sub(r"<[^>]+>", "", fig))
        sample = (ROOT / "examples/sample-output.json").read_text()
        for fact in ("Nike Retail BV", '"IMAGE"', "1846"):
            self.assertIn(fact, sample)

    def test_no_old_personal_account(self):
        for p in ROOT.rglob("*"):
            if p.is_file() and not ({".git", ".quality", "node_modules"} & set(p.parts)) and p.suffix in {".html", ".css", ".txt", ".md", ".json", ".xml", ".py", ".mjs", ".svg"}:
                self.assertNotRegex(p.read_text(errors="ignore"), r"(?i)bilal1[0]b", str(p))

    def test_no_tracker_no_external_assets(self):
        for p in ROOT.rglob("*.html"):
            if any(x in p.parts for x in (".git", "scripts", "node_modules")):
                continue
            t = p.read_text()
            self.assertNotRegex(t, r"<script[^>]+src=", f"{p}: external script")
            self.assertNotRegex(t, r'<link[^>]+rel="stylesheet"', f"{p}: external stylesheet")
            self.assertNotRegex(t, r"(?i)googletagmanager|google-analytics|gtag\(|plausible|matomo|hotjar|segment\.com|clarity\.ms|fonts\.googleapis|fonts\.gstatic", str(p))

    def test_fonts_self_hosted_and_licensed(self):
        for f in ("geist-latin-wght-normal.woff2", "geist-latin-ext-wght-normal.woff2", "geist-mono-latin-wght-normal.woff2"):
            b = (ROOT / "assets/fonts" / f).read_bytes()
            self.assertEqual(b[:4], b"wOF2", f)
        for lic in ("OFL-Geist.txt", "OFL-Geist-Mono.txt"):
            self.assertIn("SIL Open Font License", (ROOT / "assets/fonts" / lic).read_text())

    def test_legal_noindex_and_out_of_sitemap(self):
        t = (ROOT / "legal.html").read_text()
        self.assertRegex(t, r'<meta name="robots" content="[^"]*noindex')
        self.assertNotIn("legal.html", (ROOT / "sitemap.xml").read_text())

    def test_robots_blocks_no_ai_crawler(self):
        r = (ROOT / "robots.txt").read_text()
        self.assertNotRegex(r, r"(?im)^\s*Disallow:\s*/\s*$")


if __name__ == "__main__":
    unittest.main()


class P3Tests(unittest.TestCase):
    def test_privacy_mentions_theme_storage(self):
        t = (ROOT / "privacy.html").read_text()
        self.assertIn("<code>xsi-theme</code>", t)
        self.assertIn("not a cookie", t)

    def test_actors_has_search_form(self):
        t = (ROOT / "actors.html").read_text()
        self.assertIn('<form class="hsearch" action="index.html" method="get" role="search">', t)
        self.assertEqual(t.count('id="hq"'), 1)
