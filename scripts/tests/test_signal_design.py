"""Invariants for the Signal visual system and the recorded demo."""
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "design"))
from build_site import apply, pages


class SignalDesignTests(unittest.TestCase):
    def test_theme_build_is_idempotent_on_all_themed_pages(self):
        for _, name, source in pages():
            with self.subTest(page=name):
                self.assertEqual(source, apply(source, name))

    def test_catalog_and_developer_routes_in_full_navigation(self):
        self.assertTrue((ROOT / "actors.html").is_file())
        self.assertTrue((ROOT / "guides/google-ads-transparency-api.html").is_file())
        for _, name, source in pages():
            nav = re.search(r'<nav class="nav" aria-label="Main">(.*?)</nav>', source, re.S)
            if nav:
                with self.subTest(page=name):
                    self.assertIn('href="/actors.html">Catalog', nav.group(1))
                    self.assertIn('href="/guides/google-ads-transparency-api.html">Developers', nav.group(1))

    def test_home_demo_uses_the_archived_run_and_two_named_panels(self):
        sample = json.loads((ROOT / "examples/sample-output.json").read_text())
        row = next(item for item in sample["ads"] if item["region"] == "FR" and item["format"] == "IMAGE")
        home = (ROOT / "index.html").read_text()
        figure = re.search(r'<figure class="console".*?</figure>', home, re.S).group()
        for value in (sample["source"]["runId"], row["advertiserName"], row["creativeId"], row["transparencyUrl"]):
            self.assertIn(value, figure)
        for name in ("sample-record", "sample-json"):
            self.assertEqual(figure.count(f'aria-controls="{name}"'), 1)
            self.assertEqual(figure.count(f'id="{name}"'), 1)
        self.assertIn('href="/examples/sample-output.json"', figure)
        self.assertIn("RECORDED SAMPLE", figure)


if __name__ == "__main__":
    unittest.main()
