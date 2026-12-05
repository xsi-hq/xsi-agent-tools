# Verdict Quality — pages légales tools.xsi-ai.com, v2 (xsi-hq/xsi-agent-tools)

- content_sha: 0bd4733ca4fd73aa4893345506f21cdd80ebfa3c
- ticket: pages légales v2 (adresse du coffre uniquement sur legal.html, t863u)
- verdict: PASS
- score: 90/90 (performance et coût hors champ)

Revue : Quality, 06/12/2026 vers 00:44 (Europe/Brussels). Une seule passe. Preuves : `quality/preuves-v2/` (00 à 05, SHA256SUMS.txt). Clone jetable `/tmp/qa-legal-pages-v2-3394048` (`git clone --filter=blob:none`), supprimé après la revue. 0 € de dépense externe. Quality ne fusionne pas, ne pousse pas sur `main`, et ne déploie pas. Ce PASS n'est valable que pour ce CONTENT_SHA.

L'adresse du coffre n'est pas recopiée dans ce verdict ni dans les preuves : seuls des décomptes (fichiers, numéros de ligne) figurent ci-dessous.

La décision de Bilal (t863u, 06/12/2026 00:34 Europe/Brussels) — adresse du coffre uniquement sur la page de mentions légales, page non indexée, absente des e-mails et des autres pages — a été vérifiée dans ses propres mots par l'agent parent avant cette revue ; ce verdict contrôle la conformité du SHA à ce cadre, pas la décision elle-même.

## Objet
- Dépôt `https://github.com/xsi-hq/xsi-agent-tools`, branche `dev/legal-pages-v2`.
- Tip `c90052920c065e522586f3e0ad378206836fc28f` (ls-remote conforme, preuve 00).
- Parent = `origin/main` = `fbb5d7cbb53b0b8fa2752f04445a2893b7a2024b` (conforme).
- Auteur : `xsi <bilal@xsi-ai.com>`, 06/12/2026 00:38:22 +0100. Sujet : « legal notice: publish vault address on legal.html only (t863u) ».
- CONTENT_SHA recalculé : `python3 scripts/quality_gate.py --repo . --commit HEAD --print-content-sha` → `0bd4733ca4fd73aa4893345506f21cdd80ebfa3c` (conforme à l'attendu, preuve 01).
- Tests : `python3 -m unittest discover -s scripts/tests` → 70/70 OK (preuve 02).

## Diff `fbb5d7cb..c9005292` (preuve 03)
4 fichiers, +108/−16, un seul commit, rien d'autre :

- `legal.html` (+7/−, dont `noindex` et l'item Publisher)
- `privacy.html` (phrase sur l'adresse corrigée, date 2026-12-06)
- `sitemap.xml` (retrait de l'entrée legal.html)
- `scripts/tests/test_legal_pages.py` (C1 v2 : extraction à l'exécution)

Périmètre conforme à l'annoncé.

## Grille (90 points)
Performance et coût (10) hors champ.

| Volet | Max | Note | Motif |
|---|---:|---:|---|
| Fonctionnel | 30 | 30 | noindex, sitemap adapté, tests 70/70. |
| Contrat et schéma | 20 | 20 | C1 v2 respecté ; D1/D2 toujours levés. |
| Erreurs | 15 | 15 | 0 placeholder, 0 lien D1 cassé. |
| Sécurité | 15 | 15 | Adresse du coffre cantonnée à legal.html:177 ; 0 téléphone, 0 e-mail personnel, 0 BCE/TVA. |
| Documentation et visuels | 10 | 10 | Titres XSI-Ai ; privacy.html n'affirme plus de fausse absence d'adresse. |
| **Total** | **90** | **90** | |

## Tableau des constats

| # | Critère | Preuve | Gravité | Entrée reproductible |
|---|---|---|---|---|
| 1 | Identité SHA | ls-remote = `c9005292…` ; CONTENT_SHA = `0bd4733c…` ; 70/70 OK. Preuves 00–02. | — (conforme) | `git ls-remote … refs/heads/dev/legal-pages-v2` ; `python3 scripts/quality_gate.py --repo . --commit HEAD --print-content-sha` ; `python3 -m unittest discover -s scripts/tests`. |
| 2 | Adresse du coffre : 1 fichier, 1 fois, section Publisher ; absente des meta / OG / Twitter / JSON-LD de legal.html | Extraite à l'exécution de l'item « Postal address: » (`legal.html:177`, heading Publisher `:174`). Occurrences de la chaîne complète dans legal.html : 1, ligne 177, dans la section Publisher. Dans `<head>` / meta / og / twitter / 2 blocs JSON-LD : 0. Preuve 04. | — (conforme) | Extraire l'item « Postal address: » de `legal.html` au checkout `c9005292` ; compter les occurrences (ne pas journaliser la chaîne). |
| 3 | Absente de l'historique ajouté par la branche, hors legal.html (messages, tests, `.quality/`) | Messages `fbb5d7cb..c9005292` : 0 occurrence (sujet sans l'adresse). `scripts/tests/test_legal_pages.py` : 0 (le test appelle `vault_address_from_legal`, sans contenir la chaîne, ni les jetons isolés de ville ou de code postal). `.quality/` : 0 occurrence de l'adresse du coffre ni de la rue ; seuls des jetons isolés figurent dans le verdict R2 historique (voir ligne suivante). Preuve 04. | — (conforme) | `git log fbb5d7cb..HEAD --format=%B` filtré sur la chaîne extraite ; `rg` de cette chaîne dans `scripts/tests/` et `.quality/`. |
| 4 | Absente du sitemap, de llms.txt, de llms-full.txt, de toute autre page et de tout JSON ; variantes rue seule et code postal + ville | Chaîne complète, rue avec n°, rue seule, et variante code postal + ville : 1 fichier (`legal.html:177`) dans tout l'arbre hors `.git` / `__pycache__`. sitemap, llms.txt, llms-full.txt : 0. Jetons isolés de ville et de code postal : `legal.html:177` et, hors arbre publié, `.quality/VERDICT-QUALITY-c68276e605a0d614ebd47454d124d5befbf51da3.md:46` (motifs de recherche de la passe R2, sans l'adresse elle-même — prévu par le handoff). Preuve 04. | — (conforme) | `rg` de la chaîne extraite et des variantes (rue seule ; code postal collé au mot de la ville) sur l'arbre hors `.git`. |
| 5 | `noindex` + legal.html retiré du sitemap ; test sitemap non affaibli pour terms et privacy | `legal.html` (ligne 1) : `<meta name="robots" content="noindex">`. `sitemap.xml` : 0 `legal.html` ; `terms.html` ligne 28 et `privacy.html` ligne 29 présents. Le test `test_legal_notice_noindex_absent_from_sitemap` exige le noindex, l'absence de legal.html, et la présence des deux autres URL. Preuves 04–05. | — (conforme) | Lecture du head ; `rg legal.html sitemap.xml` ; lecture du test. |
| 6 | 0 téléphone, 0 e-mail personnel, 0 BCE/TVA dans l'arbre publié | `+32`, `tel:`, motif 04xx, securitas, dow, gmail, BE0, format `0xxx.xxx.xxx`, « TVA: » / « VAT number: » : 0 fichier sur l'arbre publié (hors `.quality/`, `scripts/`, `.github/`). Preuve 05. | — (conforme) | `rg` des motifs sur `*.html,*.xml,*.txt,*.json,*.md`. |
| 7 | privacy.html n'affirme plus de fausse absence d'adresse ; 0 autre page ne dit « no published postal address » | `privacy.html` : « There is no published telephone number. The publisher's postal address appears only on the legal notice. » (lien vers `/legal.html`), date 2026-12-06. Chaîne « no published postal address » : 0 dans l'arbre publié. Preuve 05. | — (conforme) | Lecture de privacy.html ; `rg -i 'no published postal address'`. |
| 8 | Non-régression D1/D2 ; diff limité au périmètre | 0 `https://apify.com/legal` dans l'arbre publié. `terms.html:179` et `privacy.html:181` : liens docs.apify.com, GET 200 (06/12/2026 00:43 Europe/Brussels). Titres des 3 pages : « … — XSI-Ai Agent Tools » (`<title>`, `og:title`, `twitter:title`). Diff : exactement les 4 fichiers annoncés. Preuves 03 et 05. | — (conforme) | `rg 'https://apify\.com/legal'` ; `curl -L` des deux URL docs ; extraction des titres ; `git diff --stat fbb5d7cb..HEAD`. |
| 9 | Dépôt public ? (API GitHub, sans jeton) | `GET https://api.github.com/repos/xsi-hq/xsi-agent-tools` : `private=false`, `visibility=public`. L'adresse du coffre sera donc aussi visible dans l'historique git de ce dépôt public. C'est cohérent avec une page publique, mais à noter. Preuve 05. | **P3** (informatif) | Requête API publique, sans jeton. |

## Portée du verdict
PASS, 90/90, valable uniquement pour le CONTENT_SHA `0bd4733ca4fd73aa4893345506f21cdd80ebfa3c` au commit `c9005292`. Toute modification hors `.quality/` invalide ce PASS. Quality n'a rien fusionné, rien poussé, rien déployé. Le fichier de verdict n'a pas été commité (le répertoire `/workspace/xsi-hq/review/` n'est pas un dépôt git).
