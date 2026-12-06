#!/usr/bin/env python3
"""Contact sheets (planches) from before/after captures. usage: planche.py <reviewDir>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

R = Path(sys.argv[1]); A, P = R / "avant", R / "apres"
try:
    F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
except OSError:
    F = ImageFont.load_default()
BG, INK = (14, 15, 22), (240, 240, 248)

def crop(path, w, h_css):
    im = Image.open(path).convert("RGB")
    s = w / im.width
    im = im.resize((w, round(im.height * s)), Image.LANCZOS)
    return im.crop((0, 0, w, min(im.height, round(h_css * w / 1440 if w > 600 else h_css))))

def sheet(cols, out, title):
    pad, lab = 32, 56
    H = max(im.height for _, im in cols)
    W = sum(im.width for _, im in cols) + pad * (len(cols) + 1)
    canvas = Image.new("RGB", (W, H + lab + pad * 2 + 60), BG)
    d = ImageDraw.Draw(canvas)
    d.text((pad, 20), title, font=F, fill=INK)
    x = pad
    for name, im in cols:
        d.text((x, 20 + 60), name, font=F, fill=(190, 184, 255))
        canvas.paste(im, (x, 20 + 60 + lab))
        x += im.width + pad
    canvas.save(out, optimize=True)
    print(out, canvas.size)

sheet([("Avant (site en ligne)", crop(A / "index--desktop-1440.png", 1000, 2200)),
       ("Après (refonte, thème clair)", crop(P / "index--desktop-1440.png", 1000, 2200))],
      R / "planche-1-accueil-avant-apres.png", "XSI-Ai Agent Tools : accueil, bureau 1440 px")
sheet([("Accueil, thème sombre", crop(P / "index--desktop-1440-dark.png", 1000, 2200)),
       ("Page outil, mobile clair", crop(P / "tools__google-ads-transparency--mobile-390.png", 390 * 1, 1500)),
       ("Page outil, mobile sombre", crop(P / "tools__google-ads-transparency--mobile-390-dark.png", 390 * 1, 1500))],
      R / "planche-2-sombre-et-mobile.png", "Refonte : thème sombre et mobile 390 px")
sheet([("Avant", crop(A / "tools__google-ads-transparency--mobile-390.png", 390, 1500)),
       ("Après", crop(P / "tools__google-ads-transparency--mobile-390.png", 390, 1500)),
       ("Avant (MCP)", crop(A / "google-ads-transparency-mcp__index--mobile-390.png", 390, 1500)),
       ("Après (MCP)", crop(P / "google-ads-transparency-mcp__index--mobile-390.png", 390, 1500))],
      R / "planche-3-mobile-avant-apres.png", "Mobile 390 px : avant / après")
