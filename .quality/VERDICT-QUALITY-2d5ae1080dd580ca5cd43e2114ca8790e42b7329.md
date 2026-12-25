# VERDICT-QUALITY

- content_sha: 2d5ae1080dd580ca5cd43e2114ca8790e42b7329
- ticket: PR135 apify-paid-actors-readme
- verdict: PASS

Audit du 2026-12-25 (Europe/Brussels), PR #135 xsi-hq/xsi-agent-tools, branche apify-paid-actors-readme, head bca1f30, base main ec83ef3. CONTENT_SHA recalculé hors .quality/ : 2d5ae1080dd580ca5cd43e2114ca8790e42b7329.

## Changement vérifié

- Seul README.md change hors verdict. 21 liens Apify payants ajoutés, plus le lien agent-readiness déjà présent : 22 liens https://apify.com/xsi/.
- Chaque page liée a répondu HTTP 200 le 2026-12-25. Les prix viennent du store public Apify, modèle PAY_PER_EVENT.
- AI visibility tracker, Google Ads Transparency et ad-signals ne sont pas ajoutés comme produits à vendre. La phrase existante paused/not sold reste.
- Le texte du lien schema linter ne contient plus le nom d'outil non prouvé. `python3 scripts/claim_guard.py README.md` : PASS, 0 violation.
- Aucun secret, aucune donnée personnelle, aucune mention tools.xsi ajoutée.
- Le site public cité reste https://xsi-ai.com. Aucun déploiement du Worker x402.
