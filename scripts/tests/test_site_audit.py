#!/usr/bin/env python3
"""Checks the browser audit report of the redesign (Lighthouse, axe-core, Nu HTML Checker, links,
interactions). Produce the report first, against a local static server of this tree:

    node scripts/site_audit/server.mjs . 18766 &
    XSI_AUDIT_TOOLS=<dir>/node_modules node scripts/site_audit/audit.mjs . http://127.0.0.1:18766/ <report.json>

then run this test with XSI_AUDIT_REPORT=<report.json> (XSI_REQUIRE_AUDIT=1 makes a missing report a failure).
Tools: lighthouse, playwright-core, axe-core, vnu-jar (npm) + Java 21 + Chrome."""
from __future__ import annotations
import json, os, unittest
from pathlib import Path

REPORT = os.environ.get("XSI_AUDIT_REPORT", "")
REQUIRED = os.environ.get("XSI_REQUIRE_AUDIT") == "1"
# legal.html must stay noindex (owner decision 06/12 00:34), so Lighthouse SEO "is-crawlable" fails by design.
SEO_EXCEPTIONS = {"legal.html": {"is-crawlable"}}


def load():
    if REPORT and Path(REPORT).exists():
        return json.loads(Path(REPORT).read_text())
    if REQUIRED:
        raise AssertionError(f"audit report missing: {REPORT!r}")
    return None


class SiteAudit(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.r = load()
        if cls.r is None:
            raise unittest.SkipTest("no XSI_AUDIT_REPORT (see module docstring)")

    def test_lighthouse_100_and_vitals(self):
        for p, d in self.r["pages"].items():
            for preset in ("lh_mobile", "lh_desktop"):
                lh = d[preset]
                for cat in ("performance", "accessibility", "bestPractices"):
                    self.assertEqual(lh[cat], 100, f"{p} {preset} {cat}")
                if p in SEO_EXCEPTIONS:
                    self.assertTrue(any(f.split(":")[0] in SEO_EXCEPTIONS[p] for f in lh["failing"]), p)
                else:
                    self.assertEqual(lh["seo"], 100, f"{p} {preset} seo")
                self.assertLess(lh["lcpMs"], 1500, f"{p} {preset} LCP")
                self.assertLess(lh["cls"], 0.05, f"{p} {preset} CLS")
                self.assertEqual(lh["renderBlocking"], 0, f"{p} {preset} render-blocking")

    def test_axe_zero_violations(self):
        for p, d in self.r["pages"].items():
            for mode, v in d["axe"].items():
                self.assertEqual(v, [], f"{p} {mode}")

    def test_nu_zero_errors(self):
        for p, n in self.r["nu"].items():
            if p == "_other":
                self.fail(f"Nu messages not attributed to a page: {n}")
            self.assertEqual(n["errors"], 0, f"{p}: {n['sample']}")

    def test_links(self):
        self.assertEqual(self.r["links"]["internalBroken"], [])
        bad = {u: s for u, s in self.r["links"]["external"].items() if not (isinstance(s, int) and s < 400)}
        self.assertEqual(bad, {})

    def test_interactions(self):
        i = self.r["interactions"]
        self.assertEqual(i["overflow320"], [], "horizontal scroll at 320 px (WCAG 1.4.10)")
        self.assertEqual([s[0] for s in i["theme"]["seq"]], ["light", "dark", "system"])
        self.assertEqual(i["theme"]["persistedAfterReload"], "light")
        self.assertEqual(i["menu"], {"navHiddenAtStart": True, "expanded": "true", "navVisible": True, "afterEsc": "false", "focusBack": True})
        self.assertEqual(i["reducedMotion"], 0)
        self.assertGreater(i["animationsWithoutPreference"], 0)


if __name__ == "__main__":
    unittest.main()
