"""Helpers shared by the redesign tests: visible text and links of a page's content zone."""
from __future__ import annotations
import re
from html.parser import HTMLParser

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Zone(HTMLParser):
    """Collects text and hrefs inside the content zone (section.hero and main) or the footer,
    skipping elements that the redesign added on purpose (marked by `skip`)."""

    def __init__(self, zone: str, skip_ids=(), skip_classes=()):
        super().__init__(convert_charrefs=True)
        self.zone, self.skip_ids, self.skip_classes = zone, set(skip_ids), set(skip_classes)
        self.stack: list[tuple[str, bool, bool]] = []  # tag, in_zone_start, in_skip_start
        self.depth_zone = 0
        self.depth_skip = 0
        self.text: list[str] = []
        self.links: list[str] = []
        self.skipping_until_h2_tools = False

    def _is_zone(self, tag, a):
        cls = set((a.get("class") or "").split())
        if self.zone == "content":
            return tag == "main" or (tag == "section" and "hero" in cls)
        if self.zone == "footer":
            return tag == "footer"
        return False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in VOID:
            if self.depth_zone and not self.depth_skip and not self.skipping_until_h2_tools and tag == "img" and a.get("alt"):
                self.text.append(a["alt"])
            return
        if self.zone == "content" and tag == "h2" and a.get("id") == "why":
            self.skipping_until_h2_tools = True
        if self.zone == "content" and tag == "h2" and a.get("id") == "tools":
            self.skipping_until_h2_tools = False
        z = self._is_zone(tag, a) and not self.depth_zone
        cls = set((a.get("class") or "").split())
        s = bool(self.depth_zone) and (a.get("id") in self.skip_ids or cls & self.skip_classes) and not self.depth_skip
        self.stack.append((tag, z, s))
        if z:
            self.depth_zone += 1
        if s:
            self.depth_skip += 1
        if self.depth_zone and not self.depth_skip and not self.skipping_until_h2_tools and tag == "a" and a.get("href"):
            self.links.append(a["href"])

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        while self.stack:
            t, z, s = self.stack.pop()
            if z:
                self.depth_zone -= 1
            if s:
                self.depth_skip -= 1
            if t == tag:
                break

    def handle_data(self, data):
        if self.depth_zone and not self.depth_skip and not self.skipping_until_h2_tools:
            if self.stack and self.stack[-1][0] in ("script", "style"):
                return
            self.text.append(data)


def zone(html: str, which: str = "content", skip_ids=(), skip_classes=()):
    html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.S)
    html = re.sub(r"<style\b[^>]*>.*?</style>", "", html, flags=re.S)
    p = Zone(which, skip_ids, skip_classes)
    p.feed(html)
    text = re.sub(r"\s+", " ", " ".join(p.text)).strip()
    return text, p.links


def head_facts(html: str) -> dict:
    title = re.search(r"<title>(.*?)</title>", html, re.S)
    out = {"title": title.group(1).strip() if title else None}
    for name in ("description", "robots"):
        m = re.search(r'<meta name="%s" content="([^"]*)"' % name, html)
        out[name] = m.group(1) if m else None
    m = re.search(r'<link rel="canonical" href="([^"]*)"', html)
    out["canonical"] = m.group(1) if m else None
    out["og"] = sorted(re.findall(r'<meta property="og:[^>]*>', html))
    out["twitter"] = sorted(re.findall(r'<meta name="twitter:[^>]*>', html))
    out["jsonld"] = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
    out["lang"] = (re.search(r'<html lang="([^"]+)"', html) or [None, None])[1]
    return out
