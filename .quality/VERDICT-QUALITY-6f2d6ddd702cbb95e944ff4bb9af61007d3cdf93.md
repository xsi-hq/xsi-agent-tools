# VERDICT-QUALITY

- content_sha: 6f2d6ddd702cbb95e944ff4bb9af61007d3cdf93
- ticket: Link the public sitemap and ATS GitHub Actions
- verdict: PASS

Audit du 2026-12-25 Europe/Brussels, base origin/main 78f6c96. Le diff touche quatre fichiers et ajoute seulement les chemins d'usage des deux GitHub Actions publiques.

skills/sitemap-url-extractor/SKILL.md ajoute une section GitHub Action après l'alternative HTTP : https://github.com/xsi-hq/sitemap-url-extractor-action (release v1.0.0, tag v1). L'acheteur utilise son propre jeton Apify et paie sur Apify. Aucun portefeuille Base USDC requis.
skills/ats-jobs-api/SKILL.md ajoute la même section pour https://github.com/xsi-hq/ats-jobs-api-action.
README.md, section Paid Apify Actors, ajoute deux phrases sous la ligne déjà présente pour pdf-to-markdown-action.
llms.txt modifie seulement les lignes des skills sitemap-url-extractor et ats-jobs-api.

Vérifié à la source le 2026-12-25 vers 11:24 Europe/Brussels : les deux dépôts répondent HTTP 200, sont publics, homepage https://apify.com/xsi/sitemap-url-extractor et https://apify.com/xsi/ats-jobs-api, licence MIT au nom de xsi. Releases v1.0.0 publiées, tags v1 présents, action.yml brut au tag v1 HTTP 200. Les Actors xsi/sitemap-url-extractor et xsi/ats-jobs-api sont publics, non dépréciés, PAY_PER_EVENT.
Les URL Marketplace devinées pour ces Actions répondent HTTP 404, tout comme https://github.com/marketplace/actions/pdf-to-markdown-apify. Le diff ne dit pas que les Actions sont sur Marketplace.

Aucun Actor en pause n'est promu. tools.xsi-ai.com n'apparaît pas dans le diff. Aucune page HTML du site n'est modifiée. claim_guard sur les quatre fichiers : PASS, 0 violation. Aucun Actor publié ou dépublié, aucun paiement, aucun e-mail.
