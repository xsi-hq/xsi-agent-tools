# VERDICT-QUALITY

- content_sha: f98f7a52d58e1b24782f144dd7d2427cb48cd175
- ticket: PR-64-js-example-2026-12-20
- verdict: PASS

Audit Quality indépendant du 2026-12-20 (Europe/Brussels), commit
de35ca2b388fa4276f1bd87b4e222cba2b272745, branche js-example-2026-12-20,
diff vs main limité à examples/x402/xsi-tools.mjs,
examples/x402/test_xsi_tools.mjs et examples/x402/README.md
(3 fichiers, +121 lignes, aucun changement de prix, route ou API).

Preuves vérifiées en direct sur https://api.xsi-ai.com (devis gratuits,
aucun paiement) :
- 6/6 POST valides non payés = HTTP 402 avec montants atomiques exacts
  annoncés : company_verify_fr_eu 4000, hacker_news 5000,
  url_safety_preflight 4000, url_safety_batch_25 12000,
  eu_vat_verify 2000, domain_rdap 2000 (réseau eip155:8453).
- 6/6 entrées invalides (corps vide) = HTTP 400 gratuit avant paiement.
- Tests hors ligne : node --test examples/x402/test_xsi_tools.mjs = 3/3.
- Routes pausées absentes de TOOLS (aucune route Google Ads, ad-signals
  ou BYOK vendue ; mention explicite « paused, not sold » en commentaire).
- Claims conformes aux surfaces live : prix et périmètres identiques à
  https://api.xsi-ai.com/llms.txt (1-5 URLs, batch 1-25 en un règlement,
  VIES 1-5, RDAP 1-5, UN inconnu/non vérifié pour company-verify),
  descriptions identiques à l'exemple Python préexistant,
  JWKS en ligne (kid xsi-proof-2026-12-19-v1), POST /v1/verify-proof
  gratuit (400 sur preuve vide, pas de 402), rejeu idempotent 24 h
  annoncé par llms.txt. Aucun claim faux relevé.
