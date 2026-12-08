"""OKLCH -> sRGB conversion and WCAG 2.x contrast ratio (used by the token contrast test)."""
from __future__ import annotations
import math, re

def oklch_to_srgb(L: float, C: float, H: float) -> tuple[float, float, float]:
    h = math.radians(H)
    a, b = C * math.cos(h), C * math.sin(h)
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    def enc(x):
        x = min(max(x, 0.0), 1.0)
        return 12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055
    return enc(r), enc(g), enc(bb)

def parse(c: str) -> tuple[float, float, float]:
    m = re.fullmatch(r"\s*oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)\s*", c)
    if m:
        return oklch_to_srgb(float(m.group(1)) / 100, float(m.group(2)), float(m.group(3)))
    m = re.fullmatch(r"\s*#([0-9a-fA-F]{6})\s*", c)
    if m:
        h = m.group(1)
        return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    raise ValueError(c)

def lum(rgb):
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (lin(x) for x in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contrast(c1: str, c2: str) -> float:
    a, b = lum(parse(c1)), lum(parse(c2))
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)

def hexof(c: str) -> str:
    return "#" + "".join(f"{round(x * 255):02x}" for x in parse(c))
