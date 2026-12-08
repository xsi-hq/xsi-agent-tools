#!/usr/bin/env python3
"""Design system v2: OKLCH token contrast (WCAG 2.2), inlined CSS in sync, motion and theme rules."""
from __future__ import annotations
import importlib.util, re, sys, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/design"))
from oklch import contrast  # noqa: E402

CSS = (ROOT / "scripts/design/xsi.css").read_text()
spec = importlib.util.spec_from_file_location("build_site", ROOT / "scripts/design/build_site.py")
build = importlib.util.module_from_spec(spec); spec.loader.exec_module(build)


def tokens():
    light, dark, plain = {}, {}, {}
    root = CSS[CSS.index("@layer tokens{"):]
    root = root[:root.index("\n}\n")]
    for name, a, b in re.findall(r"--([\w-]+):light-dark\((oklch\([^)]*\)),(oklch\([^)]*\))\)", root):
        light[name], dark[name] = a, b
    for name, v in re.findall(r"--([\w-]+):(oklch\([\d.% ]+\))[;}]", root):
        plain[name] = v
    return light, dark, plain


def norm(c):  # "oklch(46% .21 280)" -> "oklch(46% 0.21 280)"
    return re.sub(r"(?<=[\s(])\.(\d)", r"0.\1", c)


class TokenContrast(unittest.TestCase):
    def setUp(self):
        self.light, self.dark, self.plain = tokens()
        self.assertGreater(len(self.light), 15)

    def ratio(self, a, b):
        return contrast(norm(a), norm(b))

    def test_body_text_aaa_both_themes(self):
        for t in (self.light, self.dark):
            for fg in ("ink", "ink-2", "link"):
                for bg in ("paper", "surface", "soft"):
                    self.assertGreaterEqual(self.ratio(t[fg], t[bg]), 7.0, f"{fg} on {bg}")

    def test_accent_and_brand_aa(self):
        for t in (self.light, self.dark):
            for bg in ("paper", "surface", "soft", "accent-tint"):
                self.assertGreaterEqual(self.ratio(t["accent"], t[bg]), 4.5, f"accent on {bg}")
            self.assertGreaterEqual(self.ratio(t["on-brand"], t["brand"]), 4.5)
            self.assertGreaterEqual(self.ratio(t["on-brand"], t["brand-hover"]), 4.5)
            self.assertGreaterEqual(self.ratio(t["link"], t["brand-tint"]), 4.5)
            # non-text: focus ring and strong borders vs page (WCAG 1.4.11)
            self.assertGreaterEqual(self.ratio(t["focus"], t["paper"]), 3.0)
            self.assertGreaterEqual(self.ratio(t["line-strong"], t["paper"]), 3.0)

    def test_night_chrome(self):
        p = self.plain
        for fg in ("night-ink", "night-ink-2", "night-ink-3", "mint", "night-brand"):
            self.assertGreaterEqual(self.ratio(p[fg], p["night"]), 7.0, fg)
            self.assertGreaterEqual(self.ratio(p[fg], p["night-2"]), 7.0, fg)
        # header/hero primary button: white on oklch(56% .2 280) and hover oklch(50% .21 280)
        for bg in ("oklch(56% 0.2 280)", "oklch(50% 0.21 280)"):
            self.assertGreaterEqual(contrast("#ffffff", bg), 4.5, bg)
        self.assertGreaterEqual(self.ratio(p["code-ink"], p["code-bg"]), 7.0)


class InlinedCss(unittest.TestCase):
    def test_every_page_carries_the_current_css_and_build_is_idempotent(self):
        n = 0
        for p, rel, t in build.pages():
            self.assertEqual(build.apply(t, rel), t, f"{rel}: run scripts/design/build_site.py")
            self.assertIn("<style>" + build.minify(CSS) + "</style>", t, rel)
            n += 1
        self.assertGreaterEqual(n, 25)

    def test_motion_is_opt_in(self):
        self.assertIn("@media (prefers-reduced-motion:no-preference){", CSS)
        self.assertIn("@media (prefers-reduced-motion:reduce)", CSS)
        before = CSS[:CSS.index("@media (prefers-reduced-motion:no-preference){")]
        self.assertNotRegex(before, r"animation:", "animations must live in the no-preference block")
        self.assertNotIn("@keyframes", before)

    def test_theme_toggle_and_color_scheme(self):
        self.assertIn("color-scheme:light dark", CSS)
        self.assertIn(":root[data-theme=dark]{color-scheme:dark}", CSS)
        self.assertIn("@supports not (color:light-dark(#000,#fff))", CSS)
        for p, rel, t in build.pages():
            if rel in build.DOC_PAGES:
                continue
            self.assertIn("data-theme-toggle", t, rel)
            self.assertIn('aria-label="Colour theme: system"', t, rel)
            self.assertEqual(t.count("<main"), 1, rel)

    def test_font_preload_and_display(self):
        self.assertEqual(CSS.count("font-display:swap"), 3)
        for p, rel, t in build.pages():
            self.assertIn(build.PRELOAD, t, rel)


if __name__ == "__main__":
    unittest.main()
