# VERDICT-QUALITY

- content_sha: 73928f22ecca3c6fad341d779dae96b299185daa
- ticket: PR56 docs/paused-not-sold-2026-12-20
- verdict: PASS

Audit indépendant du 2026-12-20 (Europe/Brussels), PR #56 xsi-hq/xsi-agent-tools, nouveau head 30eaa6279afa27992f55b8c970b42bbbef80396a après fix claim_guard, base main 97d7a3a381f8a331bac35cbb3af3d1a7c1b1837b. Content_sha recalculé localement (arbre hors .quality/) : 73928f22ecca3c6fad341d779dae96b299185daa, identique au fichier attendu par le statut quality-verdict pending sur ce head ; check Actions "Quality gate" success.

- Fix vérifié : README.md Principles ne contient plus la phrase « no subscription for new calls » bloquée au verdict FAIL précédent (content 6cc801265c988e32903e7659d52270394408f3d6) ; remplacée par « x402 pay-per-call in USDC on Base; no account, no API key for new calls. » claim_guard.py README.md llms.txt : PASS, 0 violation dans 2 fichier(s). quality_gate.py avant dépôt : ABSENT uniquement car ce verdict manquait pour le nouveau content_sha.
- Diff contenu vs base : README.md + llms.txt uniquement (hors .quality/). Pausés Google Ads Transparency, ad-signals et 5 BYOK dont AI visibility marqués paused/not sold HTTP 503, do not send payment ; leurs prix et instructions d'appel Apify retirés de README.md/llms.txt ; seul le listing live agent-readiness reste en référence.
- Featured 5 chemins/prix exacts revérifiés le 2026-12-20 sur xsi-ai.com/llms.txt live : company-verify-fr-eu 0.004 (sans SIREN, EU FSF + OFAC, UN non vérifié), actors/hacker-news-for-agents 0.005, url-safety-preflight 0.004, eu-vat-verify 0.002, domain-rdap 0.002 USDC/call ; 830 routes = 75 produits + 755 presets conforme au llms.txt live ; découverte llms.txt/openapi-priority.json/MCP/Ed25519 verify-proof présente ; 400 gratuit / 402 montant exact à relire avant paiement.
- Aucun secret, aucune donnée personnelle, aucun nouveau prix/produit/claim de validation commerciale dans le diff.
Limite : PASS sur l'exactitude documentaire du diff uniquement, pas une validation commerciale des offres. Résidu hors périmètre inchangé : llms-full.txt et skills/ lient encore les fiches Apify des pausés.
