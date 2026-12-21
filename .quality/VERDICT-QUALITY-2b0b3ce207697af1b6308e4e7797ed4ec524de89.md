# VERDICT-QUALITY

- content_sha: 2b0b3ce207697af1b6308e4e7797ed4ec524de89
- ticket: propagation-screen-github-2026-12-21-0500
- verdict: PASS

Audit adverse du lot propagation supplier-payment-screen-eu (0.059 USDC,
POST /v1/supplier-payment-screen-eu, API v0.24.107, catalogue 831 = 76 + 755,
Priority 10 + featured 5 = 15) sur base main 8cf6013. Exemple officiel exact
repris d'openapi-priority (payment+company obligatoires, vat/domains/urls
optionnels). Limites partout : advisory allow/review/block, not KYB, not
onboarding/AML compliance, not a payment authorization, unknowns UN
sanctions / IBAN account holder / directors-UBO / UK-PEP sanctions / FR
national freezes / invoice authenticity. Aucun claim comparatif/premium/
rentable/meilleur ajouté ; claim_guard PASS. Preuves gratuites live
2026-12-21 : healthz 200 v0.24.107 831=76+755, exemple officiel POST non
signé 402 amount 59000 Base, POST {} 400 ; verify_quotes exemples 11/11 et
Postman 14/14 exacts (402 + 400 gratuit). Tests locaux : JS SDK + exemples
14/14, Python SDK 20/20, exemples Python 10/10, parse TS 5 adaptateurs OK,
JSON tous valides, aucun doublon structuré (manifests/agent-card/skills/
Postman/apis-guru 13 paths). Compteurs 830->831 et 75->76 partout où le
catalogue actuel est affiché, historique .quality intact. Aucune API, aucun
apex, aucun prix touché ; canari interne jamais revenu, score inchangé.
