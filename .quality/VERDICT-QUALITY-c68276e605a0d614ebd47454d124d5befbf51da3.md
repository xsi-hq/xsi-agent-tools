# Verdict Quality — pages légales tools.xsi-ai.com, passe R2 (xsi-hq/xsi-agent-tools)

- content_sha: c68276e605a0d614ebd47454d124d5befbf51da3
- ticket: pages légales, correctif D1 + D2 (suite du FAIL 80/90 sur `0bb93f1c9591fb9e15a21f942ab8d2ab90f68d01`)
- verdict: PASS
- score: 90/90 (performance et coût hors champ)

Revue : Quality, 06/12/2026 vers 00:10 (Europe/Brussels). Une seule passe, limitée à D1 et D2 plus non-régression C1–C6. Preuves : `quality/preuves-r2/` (00 à 05, SHA256SUMS.txt). Clone jetable `/tmp/qa-legal-pages-r2-3362769` (`git clone --filter=blob:none`), supprimé après la revue. 0 € de dépense externe. Quality ne fusionne pas, ne pousse pas sur `main`, et ne déploie pas. Ce PASS n'est valable que pour ce CONTENT_SHA.

## Objet
- Dépôt `https://github.com/xsi-hq/xsi-agent-tools`, branche `dev/legal-pages`.
- Tip `5ed10559b8dc26730a4a283448eae6c2440ba479` (ls-remote conforme, preuve 00).
- Parent `5870ddef8573deb55bbbf7a7aa5a410edc510636` = le commit de la passe 1 (conforme). `origin/main` reste `6a4dec73`.
- Auteur : `xsi <bilal@xsi-ai.com>`, 06/12/2026 00:08:49 +0100. Message : « Fix legal pages D1 and D2 after Quality FAIL ».
- CONTENT_SHA recalculé : `python3 scripts/quality_gate.py --repo . --commit HEAD --print-content-sha` → `c68276e605a0d614ebd47454d124d5befbf51da3` (conforme à l'attendu, preuve 01).
- Tests : `python3 -m unittest scripts.tests.test_legal_pages -v` → 7/7 OK, dont les deux tests ajoutés pour D1 et D2 (preuve 02).

## Diff `5870dde..5ed10559` (preuve 03)
4 fichiers, +31/−5, rien d'autre :

- `terms.html` : `https://apify.com/legal` → `https://docs.apify.com/legal/general-terms-and-conditions` ; titres alignés sur « XSI-Ai Agent Tools ».
- `privacy.html` : `https://apify.com/legal` → `https://docs.apify.com/legal/privacy-policy` ; titres alignés.
- `legal.html` : titres uniquement (pas de lien `apify.com/legal` dans cette page à la passe 1).
- `scripts/tests/test_legal_pages.py` : `test_no_broken_apify_legal_url` et `test_titles_use_xsi_ai_brand`.

Le périmètre du correctif est nécessaire et suffisant. Pas d'autre fichier touché.

## Grille (90 points)
Performance et coût (10) hors champ.

| Volet | Max | Note | Motif |
|---|---:|---:|---|
| Fonctionnel | 30 | 30 | D1 levé : nouveaux liens HTTP 200. |
| Contrat et schéma | 20 | 20 | Identité, hébergeur et processeur inchangés et toujours conformes. |
| Erreurs | 15 | 15 | 7/7 tests verts ; 0 lien interne manquant. |
| Sécurité | 15 | 15 | C1–C4 et C6 inchangés. |
| Documentation et visuels | 10 | 10 | D2 levé. |
| **Total** | **90** | **90** | |

## Tableau des constats

| # | Critère | Preuve | Gravité | Entrée reproductible |
|---|---|---|---|---|
| D1 | Plus aucun lien vers `https://apify.com/legal` ; chaque nouveau lien Apify répond 200 | `rg 'https://apify\.com/legal'` sur l'arbre publié hors `scripts/` et `.github/` : 0 match (la chaîne n'apparaît que comme URL interdite dans le test, `test_legal_pages.py:89-90`). Nouveaux href : `terms.html:179` → `https://docs.apify.com/legal/general-terms-and-conditions` (GET 200, URL finale inchangée, 88979 octets) ; `privacy.html:181` → `https://docs.apify.com/legal/privacy-policy` (GET 200, URL finale inchangée, 90618 octets). L'ancienne URL est toujours en 404 (contexte). Preuve 04. | — (levé) | `rg -n 'https://apify\.com/legal' --glob '!scripts/**' --glob '!.github/**'` dans le checkout de `5ed10559` ; `curl -s -o /dev/null -w "%{http_code} %{url_effective}\n" -L` sur les deux nouvelles URL, 06/12/2026 00:10 Europe/Brussels. |
| D2 | `<title>`, `og:title` et `twitter:title` des 3 pages = « XSI-Ai Agent Tools » | `legal.html` : « Legal notice — XSI-Ai Agent Tools » ; `terms.html` : « Terms — XSI-Ai Agent Tools » ; `privacy.html` : « Privacy policy — XSI-Ai Agent Tools » (les trois champs, chacun). 0 occurrence de la chaîne « xsi Agent Tools » dans ces 3 fichiers. Preuve 05. | — (levé) | Extraction regex sur le checkout `5ed10559`. |
| C1 | Aucune adresse postale privée | `rg` Jumet / 6040 / Charleroi / Seneffe / Bilal10B sur html/xml/txt/json/CNAME/webmanifest : 0 match. | — (tient) | Même `rg` que la passe 1, checkout `5ed10559`. |
| C2 | Aucun n° BCE / TVA / KBO inventé | `rg` BE0 / `0xxx.xxx.xxx` / « VAT ID » : 0 match. | — (tient) | Idem. |
| C3 | Hébergeur GitHub Pages + Fastly, pas Cloudflare devant le site | Live `curl -sI https://tools.xsi-ai.com/` : `server: GitHub.com`, `x-github-request-id`, `via: 1.1 varnish`, `x-fastly-request-id` ; 0 en-tête `cf-`. `CNAME` = `tools.xsi-ai.com`. Le diff R2 ne touche pas l'hébergement. | — (tient) | `curl -sI https://tools.xsi-ai.com/` au 06/12/2026 00:10 Europe/Brussels. |
| C4 | Confidentialité conforme au comportement réel | 0 tag analytics / `document.cookie` / `localStorage` / `sessionStorage` dans html+js. Le diff R2 ne ajoute aucun script ni formulaire. | — (tient) | `rg` trackers sur le checkout `5ed10559`. |
| C5 | Éditeur cohérent, e-mail, 0 engagement juridique faux | Bilal Belferkous, activité non immatriculée XSI-Ai, Belgique, `contact@xsi-ai.com` toujours présents dans les 3 pages. 0 « RGPD/GDPR certifié ». | — (tient) | Lecture des 3 pages. |
| C6 | Liens internes, sitemap, rien depuis `audits/brouillons-legal/` | 104 ancres des 3 pages résolues ; 0 manquant. `sitemap.xml:28-30` inchangé (les 3 URL). 0 chemin `brouillon` / `audits/` dans `git ls-tree`. | — (tient) | Résolution d'URL dans le checkout ; `git ls-tree -r HEAD --name-only`. |

## Observation (non bloquante, hors gravité)
`privacy.html:181` ancre le libellé « Apify's own terms and privacy policy » sur la seule politique de confidentialité Apify. Les conditions générales sont bien liées depuis `terms.html:179`. Ce n'est pas un lien cassé et ce n'est pas un P1/P2.

## Portée du verdict
PASS, 90/90, valable uniquement pour le CONTENT_SHA `c68276e605a0d614ebd47454d124d5befbf51da3` au commit `5ed10559`. Toute modification hors `.quality/` invalide ce PASS. Quality n'a rien fusionné, rien poussé, rien déployé. Le fichier de verdict n'a pas été commité (le répertoire `/workspace/xsi-hq/review/` n'est pas un dépôt git).
