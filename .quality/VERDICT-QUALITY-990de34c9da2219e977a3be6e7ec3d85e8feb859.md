# VERDICT-QUALITY

- content_sha: 990de34c9da2219e977a3be6e7ec3d85e8feb859
- ticket: Agent Skills for five more paid Apify Actors
- verdict: PASS

Audit du 2026-12-25 Europe/Brussels. Le diff ajoute skills/tech-stack-detector/SKILL.md, skills/domain-rdap-checker/SKILL.md, skills/website-brand-kit/SKILL.md, skills/saas-pricing-page-extractor/SKILL.md et skills/official-company-registries/SKILL.md, sur le modèle de skills/pdf-to-markdown/SKILL.md. Chaque fiche indique « Paid on Apify, pay per event », « does not require a Base USDC wallet », la page https://apify.com/xsi/<slug> et le motif MCP https://mcp.apify.com?tools=xsi/<slug>.
Prix FREE plan relus sur l'API publique Apify le 2026-12-25 10:38 Europe/Brussels, puis relus une seconde fois avant ce verdict : site-analyzed $0.0012, domain-checked $0.0004, brand-extracted $0.001, pricing-page $0.005, company $0.0035. Les cinq Actors sont publics (isPublic true), modèle PAY_PER_EVENT. Les exemples d'entrée reprennent les prefills des schémas des builds par défaut (1.0.14, 1.0.15, 1.0.16, 1.0.17, 1.0.14) et n'utilisent que des champs de ces schémas.
Liens ajoutés juste après les trois skills de la PR 141 dans skills/README.md, skills/index.json, skills/index.html et llms.txt. skills/README.md passe de « three » à « eight » Actors et précise les deux heures de lecture des prix.
ai-visibility-tracker, google-ads-transparency et ad-signals ne sont pas promus. tools.xsi-ai.com n'est pas présenté comme site public. claim_guard sur les 5 fiches et les 4 index : PASS, 0 violation. Aucun Actor publié ou dépublié, aucun paiement, aucun e-mail.
