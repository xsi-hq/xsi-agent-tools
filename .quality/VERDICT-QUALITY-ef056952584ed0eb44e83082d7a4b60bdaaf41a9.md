# VERDICT-QUALITY

- content_sha: ef056952584ed0eb44e83082d7a4b60bdaaf41a9
- ticket: PR61 docs/funnel-examples-830-2026-12-20
- verdict: PASS

Audit indépendant du 2026-12-20 (Europe/Brussels), PR #61 xsi-hq/xsi-agent-tools, head 16c93eb81c539c96f8f8e542903ebfdf672f8a14, base main 584028bb4081c2381ed585b70f3dd7d7c09362a1. Content_sha recalculé depuis l'arbre racine GitHub hors .quality/ (méthode validée PR56/PR57 ; arbre racine complet 3c33da0a866f544fac600313c948ccc2092f18cb) : ef056952584ed0eb44e83082d7a4b60bdaaf41a9, concordant avec le statut quality-verdict en attente. Check Actions "Quality gate" success sur ce head.

- Diff vs base : 4 fichiers (examples/x402/README.md, examples/x402/adapters.py, examples/x402/test_xsi_tools.py, examples/x402/xsi_tools.py), 43+/35-, aucun apex/API touché.
- Live revérifié le 2026-12-20, POST non payés (0 dépense) sur api.xsi-ai.com : company-verify-fr-eu {"name":"DANONE"} 402 amount 4000, hacker-news-for-agents 402/5000, url-safety-preflight 402/4000, url-safety-batch-25 402/12000 (0.012 USDC, 1-25 URLs, un règlement), eu-vat-verify 402/2000, domain-rdap {"domains":[...]} 402/2000 ; entrée invalide 400 gratuit ; flagship google-ads-transparency pausé 503 paused_source_rights_review, aucun paiement accepté. Featured 5 + batch 25, prix et exemples du diff exacts.
- Company verify par nom sans SIREN, EU FSF + OFAC, UN unknown/not checked : conforme au llms.txt live (830 routes = 75 produits + 755 presets ; openapi-priority.json version 0.24.106, 14 outils). Ancien domaine api.getxsi-ai.com, claim EU/UN et exemple SIREN-only retirés ; pausés Google Ads Transparency, ad-signals et 5 BYOK marqués paused/not sold HTTP 503, do not send payment, absents de TOOLS.
- Idempotency-Key 24h sans second règlement et preuve Ed25519 verify-proof/JWKS : confirmés dans le corps 402 live et GET /.well-known/jwks.json 200 ; verify-proof {} = 400 invalid_input (route libre, gratuite).
- Tests locaux relus depuis la branche : python3 -m unittest 4/4 OK (catalogue exact 6, google_ads_transparency absent, exemple DANONE, batch 0.012, 402->retry, 400 sans retry). Grep des 4 fichiers : 0 getxsi-ai, 0 EU/UN, 0 prix pausé vendu.
- Aucun secret, aucune donnée personnelle, aucun nouveau produit/prix/claim de validation commerciale. Gel fenêtre de test intact, 0 dépense.
Limite : PASS sur l'exactitude documentaire/exemples du diff uniquement, pas une validation commerciale des offres ni un achat de bout en bout.
