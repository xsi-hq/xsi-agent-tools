#!/usr/bin/env python3
"""Before/after table (Markdown) from two audit.mjs reports. usage: compare.py before.json after.json"""
import json, sys

def summary(r, p):
    d = r["pages"].get(p, {}); m, k = d.get("lh_mobile", {}), d.get("lh_desktop", {})
    axe = sum(len(v) for v in d.get("axe", {}).values())
    nu = r["nu"].get(p, {}).get("errors", "?")
    return m, k, axe, nu

def fmt(m):
    return f'{m.get("performance","?")}/{m.get("accessibility","?")}/{m.get("bestPractices","?")}/{m.get("seo","?")}'

b, a = (json.load(open(x)) for x in sys.argv[1:3])
print("| Page | LH mobile avant (P/A/BP/SEO) | LH mobile après | LH desktop avant | LH desktop après | LCP mobile avant → après (ms) | CLS avant → après | Poids avant → après (Ko) | axe avant → après | Nu avant → après |")
print("|---|---|---|---|---|---|---|---|---|---|")
tot = {"axe_b": 0, "axe_a": 0, "nu_b": 0, "nu_a": 0}
for p in a["pages"]:
    mb, kb, axb, nub = summary(b, p); ma, ka, axa, nua = summary(a, p)
    tot["axe_b"] += axb; tot["axe_a"] += axa; tot["nu_b"] += nub if isinstance(nub, int) else 0; tot["nu_a"] += nua if isinstance(nua, int) else 0
    print(f'| /{p} | {fmt(mb)} | {fmt(ma)} | {fmt(kb)} | {fmt(ka)} | {mb.get("lcpMs")} → {ma.get("lcpMs")} | {mb.get("cls")} → {ma.get("cls")} | {round(mb.get("bytes",0)/1024,1)} → {round(ma.get("bytes",0)/1024,1)} | {axb} → {axa} | {nub} → {nua} |')
print()
print(f'Total règles axe en violation (pages × 4 modes) : {tot["axe_b"]} → {tot["axe_a"]}. Total erreurs Nu : {tot["nu_b"]} → {tot["nu_a"]}.')
print(f'Liens internes cassés : {len(b["links"]["internalBroken"])} → {len(a["links"]["internalBroken"])}. Liens externes en erreur : '
      f'{sum(1 for s in b["links"].get("external",{}).values() if not (isinstance(s,int) and s<400))} → {sum(1 for s in a["links"].get("external",{}).values() if not (isinstance(s,int) and s<400))} '
      f'(sur {len(a["links"].get("external",{}))} URL).')
