#!/usr/bin/env python3
"""Apply the XSI-Ai design system v2 to every HTML page of the site (idempotent).

- inlines scripts/design/xsi.css (minified) as the page <style> (one request less, no render-blocking CSS);
- replaces the PNG wordmark in the header with the same wordmark as inline SVG;
- adds the colour-theme button (system / light / dark) and its small script;
- preloads the self-hosted Geist variable font (SIL OFL 1.1, assets/fonts/).
Text content is never touched: scripts/tests/test_redesign_content.py compares it with main.
"""
from __future__ import annotations
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CSS = (Path(__file__).with_name("xsi.css")).read_text()
SKIP = {"googleb2a8f30365b2e5d1.html"}
DOC_PAGES = {"google-ads-transparency-mcp/index.html", "google-ads-transparency-mcp/fr.html"}

LOGO_SVG = ('<svg class="wordmark" viewBox="0 0 1024 523" width="43" height="22" aria-hidden="true" focusable="false">'
            '<defs><linearGradient id="xsi-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9c9d2"/><stop offset="1" stop-color="#8e8e99"/></linearGradient>'
            '<linearGradient id="xsi-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a9aa4" stop-opacity="0"/><stop offset=".45" stop-color="#d2d2da"/><stop offset="1" stop-color="#85858f"/></linearGradient></defs>'
            '<g fill="url(#xsi-g)"><path d="M14 243h98l318 260h-98z"/><path d="M332 243h98L282 364l-49-40zM196 432l49 40-38 31H109z"/>'
            '<path d="M590 243h266l-58 52H590a27 27 0 0 0 0 54h196a77 77 0 0 1 0 154H476l60-52h250a25 25 0 0 0 0-50H590a79 79 0 0 1 0-158z"/></g>'
            '<rect x="950" y="20" width="58" height="483" fill="url(#xsi-b)"/></svg>')
THEME_BTN = ('<button class="theme" type="button" data-theme-toggle aria-label="Colour theme: system" title="Colour theme: system">'
             '<svg class="i-auto" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>'
             '<svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
             '<svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.6A8.5 8.5 0 0 1 9.4 4a8.5 8.5 0 1 0 10.6 10.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
             '</button>')
EARLY_OLD = '<script>document.documentElement.classList.add("js")</script>'
EARLY_V1 = ('<script>(function(d){d.classList.add("js");try{var t=localStorage.getItem("xsi-theme");'
            'if(t==="light"||t==="dark")d.setAttribute("data-theme",t)}catch(e){}})(document.documentElement)</script>')
# Cross-document view transitions (CSS View Transitions L2) are opted in from script, only when the
# visitor did not ask to reduce motion: the Nu validator's CSS checker does not know @view-transition yet.
EARLY_NEW = ('<script>(function(d){d.classList.add("js");try{var t=localStorage.getItem("xsi-theme");'
             'if(t==="light"||t==="dark")d.setAttribute("data-theme",t)}catch(e){}'
             'if(matchMedia("(prefers-reduced-motion: no-preference)").matches){var s=document.createElement("style");'
             's.textContent="@view-transition{navigation:auto}";document.head.appendChild(s)}})(document.documentElement)</script>')
THEME_JS = ('<script>(function(){var b=document.querySelector("[data-theme-toggle]");if(!b)return;var d=document.documentElement,'
            'o=["system","light","dark"];function cur(){return d.getAttribute("data-theme")||"system"}'
            'function lab(){var l="Colour theme: "+cur();b.setAttribute("aria-label",l);b.title=l}lab();'
            'b.addEventListener("click",function(){var n=o[(o.indexOf(cur())+1)%3];if(n==="system")d.removeAttribute("data-theme");'
            'else d.setAttribute("data-theme",n);try{n==="system"?localStorage.removeItem("xsi-theme"):localStorage.setItem("xsi-theme",n)}catch(e){}lab()})})()</script>')
PRELOAD = '<link rel="preload" href="/assets/fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>'


def minify(css: str) -> str:
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r"\s+", " ", css)
    css = re.sub(r"\s*([{};,>])\s*", r"\1", css)
    css = re.sub(r":\s+", ":", css)
    css = css.replace(";}", "}")
    # restore spaces needed inside selectors such as "a :hover" are not used; keep "and (" in media queries
    css = re.sub(r"\)and\(", ") and (", css)
    return css.strip()


def apply(text: str, rel: str) -> str:
    css = minify(CSS)
    text, n = re.subn(r"<style[^>]*>.*?</style>", lambda m: "<style>" + css + "</style>", text, count=1, flags=re.S)
    if n != 1:
        raise SystemExit(f"{rel}: no <style> block")
    if PRELOAD not in text:
        text = text.replace("<style>", PRELOAD + "<style>", 1)
    if rel in DOC_PAGES:
        # 512 px PNG (152 KB) shown at 64 px: serve a 128 px WebP (2x) instead; logo.png stays for external links.
        text = text.replace('<img src="logo.png" alt="Google Ads Transparency logo" width="64" height="64">',
                            '<img src="logo-128.webp" alt="Google Ads Transparency logo" width="64" height="64">')
        if '<body class="doc">' not in text:
            text = text.replace("<body>", '<body class="doc">', 1)
        return text
    text = re.sub(r'<img src="[^"]*xsi-signature-logo-v2\.png" alt="xsi" width="43" height="22">', LOGO_SVG, text)
    # The hero (h1, lead, breadcrumb) is page content: put it inside <main> (axe "region", WCAG 1.3.1).
    if '<section class="hero">' in text and text.index('<section class="hero">') < text.index('<main id="main">'):
        text, n = re.subn(r'<main id="main">(\s*)<div class="wrap">', r'\1<div class="wrap">', text, count=1)
        if n != 1:
            raise SystemExit(f"{rel}: cannot move <main> before the hero")
        text = text.replace('<section class="hero">', '<main id="main"><section class="hero">', 1)
    if text.count("<main") != 1:
        raise SystemExit(f"{rel}: expected exactly one <main>")
    # Scrollable code samples must be reachable with the keyboard (axe "scrollable-region-focusable", WCAG 2.1.1).
    text = text.replace("<pre>", '<pre tabindex="0">')
    # Wide data tables scroll horizontally on small screens: same rule as above.
    # Each region needs a unique name (axe "landmark-unique"): number the tables of the page.
    text = text.replace('<div class="tbl" tabindex="0" role="region" aria-label="Data table (scrolls sideways)">', '<div class="tbl">')
    text = re.sub(r'<div class="tbl" tabindex="0" role="region" aria-label="Table \d+ \(scrolls sideways\)">', '<div class="tbl">', text)
    seq = iter(range(1, 1000))
    text = re.sub(r'<div class="tbl">', lambda m: f'<div class="tbl" tabindex="0" role="region" aria-label="Table {next(seq)} (scrolls sideways)">', text)
    text = text.replace(EARLY_OLD, EARLY_NEW).replace(EARLY_V1, EARLY_NEW)
    if "data-theme-toggle" not in text and '<div class="mpanel" id="menu">' in text:
        # after the menu panel: same focus order as the visual order on desktop and mobile
        text = re.sub(r'(<div class="mpanel" id="menu">.*?</nav>\s*<a class="btn btn-p cta"[^>]*>.*?</a>\s*</div>)', lambda m: m.group(1) + THEME_BTN, text, count=1, flags=re.S)
    if "data-theme-toggle" in text and THEME_JS not in text:
        text = text.replace("</body>", THEME_JS + "</body>", 1)
    return text


def pages():
    for p in sorted(ROOT.rglob("*.html")):
        rel = p.relative_to(ROOT).as_posix()
        if rel.split("/")[0] in {".git", "scripts", ".quality", ".github"} or rel in SKIP:
            continue
        t = p.read_text()
        if "<style" not in t:  # redirect stubs
            continue
        yield p, rel, t


def main() -> int:
    changed = 0
    for p, rel, t in pages():
        n = apply(t, rel)
        if n != t:
            p.write_text(n)
            changed += 1
    print(f"design v2 applied, {changed} file(s) changed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
