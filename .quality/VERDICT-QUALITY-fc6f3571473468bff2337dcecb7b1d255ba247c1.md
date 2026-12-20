# VERDICT-QUALITY

- content_sha: fc6f3571473468bff2337dcecb7b1d255ba247c1
- ticket: PR59 docs/paused-cards-guides-2026-12-20
- verdict: FAIL

Audit indépendant du 2026-12-20 (Europe/Brussels), PR #59 xsi-hq/xsi-agent-tools, branche docs/paused-cards-guides-2026-12-20, head 12d2e44e3902e63a39499ce8888d05fb640bc716, base main eae7b20d8d63ed1443329cfbd013f98d5051ba99. Lecture texte/API GitHub uniquement, aucun code du repo exécuté. Content_sha recalculé depuis l'arbre racine Git hors .quality/ (méthode validée en reproduisant l'arbre complet c5c4c7b97c53cff414aa79c6121837bbed8de349) : fc6f3571473468bff2337dcecb7b1d255ba247c1, confirmé par la description du statut quality-verdict en attente sur ce head.

## Bloqueurs (périmètre annoncé : cartes/JSON-LD/prix pausés retirés de index/actors/pricing)

1. index.html, section Pricing : les 3 lignes de prix pausées sont toujours présentes, avec cellule outil vide : « $1 / 1,000 ads (ad copy included) », « $3 / 1,000 domains (one row per domain) », « $0.008 per prompt check (BYOK) », chacune « Start fee: none ». Seule la ligne live agent-readiness « $4 / 1,000 sites » devait rester. L'affirmation de la PR (price rows retirées de index) est donc fausse pour index.html.
2. index.html, JSON-LD FAQPage : 3 des 4 questions/réponses portent encore sur les outils pausés (voir les Google ads d'un concurrent, vérifier si une entreprise diffuse des Google Ads, savoir si les réponses IA recommandent une marque), avec réponses au présent décrivant le fonctionnement des Actors pausés, sans mention paused/not sold/503. L'ItemList JSON-LD, lui, est bien nettoyé (voir ci-dessous).

## Contrôles conformes

- Diff vs base : 10 fichiers, 17+/329- (actors.html, index.html, pricing.html, sitemap.xml, 4 guides, google-ads-transparency-mcp/index.html et fr.html).
- Cartes : index.html et actors.html passent de 4 cartes à 1, seule agent-readiness-audit subsiste ; 0 lien apify.com/xsi/<pausé> sur index/actors/pricing ; actors.html ne contient plus que le prix live « $4 per 1,000 sites ».
- JSON-LD ItemList index.html : seul « AI Agent & AI Search Readiness Audit: llms.txt, Schema » subsiste ; pricing.html : 0 slug pausé dans le JSON-LD.
- pricing.html : toutes les lignes de prix pausées retirées, seule « Website audited $0.004 ($4 per 1,000) » subsiste.
- Guides et MCP landing : guides/best-ai-visibility-trackers.html, guides/clay-ad-signals-http-api.html, guides/clay-google-ads-transparency-http-api.html, guides/google-ads-transparency-api.html, google-ads-transparency-mcp/index.html et fr.html sont des stubs « paused, not sold », meta robots noindex, mention HTTP 503 et « Do not send payment » ; aucun lien de listing Apify, aucun prix chiffré, aucune instruction d'appel pour l'outil pausé (les mots Apify/price/call n'apparaissent que dans la phrase de négation) ; renvoi vers la découverte x402 live (llms.txt, openapi-priority.json, MCP) et catalogue 830 = 75 + 755.
- Sitemap : sitemap.xml ne contient plus les 4 URLs guides pausées ni les 3 SKILL.md pausés (ad-signals-clay, ai-visibility-tracker, google-ads-transparency) ; les URLs MCP landing n'y figuraient pas ; tools/agent-readiness-audit.html, guides/website-ai-agent-readiness.html et skills/agent-readiness-audit/SKILL.md y restent.
- Agent-readiness live conservé : carte index/actors, ligne pricing, page tools/ et guide website-ai-agent-readiness inchangés dans le diff, prix $4/1,000 sites conservé.
- Aucun secret ni donnée personnelle nouvelle dans le diff (motifs token/clé privée/e-mail personnel/Securitas absents des lignes ajoutées) ; aucun prix/produit/API nouveau, aucun claim de validation commerciale.
- claim_guard (implications, lecture texte de scripts/claim_guard.py et scripts/quality_gate.py, non exécutés) : le gate lance claim_guard sur l'arbre du commit hors .quality/.github/scripts une fois le verdict présent ; un verdict FAIL bloque de toute façon. Les fichiers modifiés ne contiennent ni moteur non prouvé (Perplexity/Gemini/Claude) ni phrase « no subscription » hors la formule exacte approuvée « Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan. » (index.html x2, actors.html x1) ; aucun marqueur claim_guard:data dans les fichiers modifiés. Aucune régression claim_guard attendue par rapport à la base, sous réserve du run CI qui fait foi.

## Limites résiduelles (à traiter, lot suivant)

Hors périmètre strict cartes/JSON-LD/prix de ce lot, index.html promeut encore les outils pausés : meta/OG/Twitter descriptions, hero « Four pay-per-result tools », console d'exemple tools/call xsi/google-ads-transparency, bundle MCP mcp.apify.com?tools=xsi/ad-signals-clay,xsi/ai-visibility-tracker,xsi/agent-readiness-audit et instruction d'appeler xsi/google-ads-transparency séparément, section Real output Google Ads Transparency, filtre « Ads and AI visibility », liens Resources vers les guides pausés ; actors.html garde la Twitter description pausée. Mention historique research/google-ads-ai-saas-2026-11.html conservée au sitemap, conforme à l'annonce de la PR. Ces résidus devront être retirés avant toute déclaration « paused residue out » complète du site.

Correction attendue pour un nouveau verdict : retirer les 3 lignes de prix pausées de la table Pricing de index.html et les 3 entrées FAQ pausées (JSON-LD et FAQ visible) ou les marquer paused/not sold, puis nouveau content_sha et ré-audit.
