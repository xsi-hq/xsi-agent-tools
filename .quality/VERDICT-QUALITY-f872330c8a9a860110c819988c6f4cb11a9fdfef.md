# VERDICT-QUALITY — refonte tools.xsi-ai.com (xsi-hq/xsi-agent-tools, dev/refonte-site)

- content_sha: 5cf9022ac53c1393a033394ff44fcb80348c2930
- ticket: refonte tools.xsi-ai.com v2 (handoff Opérations 06/12/2026)
- verdict: PASS
- score: 89/90 (grille 90 : performance et coût Apify hors champ, site statique sans run ; la performance web est notée dans « Fonctionnel »)

Revue : Quality, 06/12/2026 entre 02:37 et 02:50 (Europe/Brussels), une seule passe. Clone jetable `/tmp/qa-refonte-3487405`, supprimé après la revue. 0 € de dépense externe (outils déjà installés sur la box). Quality ne fusionne pas, ne pousse pas sur `main`, ne déploie pas. Ce PASS n'est valable que pour ce CONTENT_SHA ; toute modification hors `.quality/` l'invalide.

L'adresse du coffre n'est recopiée ni dans ce verdict ni dans les preuves : seuls des décomptes figurent ci-dessous. Les captures d'écran Lighthouse ont été retirées des JSON de preuve.

## Objet vérifié

- Commit de contenu revu : `f872330c8a9a860110c819988c6f4cb11a9fdfef` (tip de `dev/refonte-site` au moment de la revue, `git ls-remote` conforme, preuve 00).
- Base : `origin/main` = `6853b5ccc6fbb6b42b85339c37db2b848bda60c1` = merge-base (conforme). 3 commits : fdd7ca1, d7981f2, f872330.
- CONTENT_SHA recalculé (`python3 scripts/quality_gate.py --repo . --commit HEAD --print-content-sha`) = `5cf9022ac53c1393a033394ff44fcb80348c2930`, identique à l'annoncé.
- Diff 6853b5c..f872330 : 44 fichiers, +1581/−4096 (preuve 04a).
- Le commit qui ajoute ce verdict ne touche que `.quality/` : même CONTENT_SHA, le tip de branche change mais le contenu revu reste f872330c.

## Preuves brutes (box : `/workspace/xsi-hq/review/refonte-site-2026-12-06/quality-preuves/`, sha256 dans `SHA256SUMS.txt`)

| # | Contrôle | Résultat brut |
|---|---|---|
| 00 | Identité | ls-remote `f872330c…` ; CONTENT_SHA `5cf9022a…` |
| 02 | `python3 -m unittest discover -s scripts/tests` | `Ran 90 tests` — `OK (skipped=1)` |
| 02b | Même suite avec `XSI_AUDIT_REPORT=<mon audit>` et `XSI_REQUIRE_AUDIT=1` | `Ran 95 tests` — `OK` |
| 03 | `scripts/site_audit/audit.mjs` exécuté par Quality (serveur local du clone, `--runs=1`), Lighthouse 13.7.0, axe-core 4.14.1, Playwright 1.65.2, Chrome 156, vnu 26.11.28 | 25 pages × mobile et desktop : performance, accessibilité, bonnes pratiques et SEO = 100 partout, sauf legal.html SEO 66 (mobile et desktop), seul audit en échec `is-crawlable` (noindex voulu). LCP max 1 008 ms (accueil, mobile), CLS max 0,0001, 0 ressource bloquante. axe : 0 violation sur 25 pages × 4 modes (bureau et mobile, clair et sombre). Nu : 0 erreur. Liens internes cassés : 0 ; 66 liens externes : 0 en erreur. Interactions : 0 débordement à 320 px, thème clair → sombre → système persistant, menu mobile (Échap, focus rendu) conforme, 0 animation sous prefers-reduced-motion. |
| 03b | vnu lancé directement par Quality sur les 29 fichiers HTML suivis (`--also-check-css --also-check-svg`) | 25 pages + 3 pages de redirection : 0 erreur, 0 avertissement. Seules erreurs : 2 sur `googleb2a8f30365b2e5d1.html` (fichier de vérification Search Console, pas une page, inchangé depuis main). |
| 03c | Lighthouse CLI lancé directement (hors harnais de l'auteur), mobile | accueil 100/100/100/100 (LCP 1 060 ms, CLS 0) ; legal.html 100/100/100/66 (LCP 683 ms) ; tools/ai-visibility-tracker.html 100×4 (LCP 964 ms) ; pricing.html 100×4 (LCP 788 ms) |
| 03d | `python3 scripts/design/build_site.py` | « design v2 applied, 0 file(s) changed », `git status` vide (idempotent) |
| 04 | Fichiers non HTML hors scripts (86 fichiers : sitemap.xml, robots.txt, llms.txt, llms-full.txt, .well-known/*, server.json, webmanifest, CNAME, glama.json, examples/sample-output.json, api/openapi.json, icônes, etc.), comparés octet par octet par `git show <rev>:<f> \| sha256sum` (pipes directs, sans `$(...)`) | 86 SAME, 0 DIFF, 0 supprimé. Ajouts : 3 polices woff2 + 2 licences OFL, `google-ads-transparency-mcp/logo-128.webp`, scripts/tests. |
| 04b | `<title>`, toutes les balises meta/link/base du `<head>` et blocs JSON-LD, 29 fichiers HTML | Titres : identiques sur 29. JSON-LD : identiques octet par octet sur 29. Meta et link : 0 retrait, 0 modification ; 1 seul ajout par page modifiée : `<link rel="preload" href="/assets/fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>` (même origine). |
| 04c | Texte visible et liens `<a>` par page (diff mot à mot vs 6853b5c) | 23 pages : texte et liens identiques. index.html : 1 section ajoutée « Built for growth teams and their AI agents » plus l'extrait de console (976 → 1 250 mots ; liens ajoutés `#how`, `api/`, `guides/clay-ad-signals-http-api.html`). actors.html : copie de l'en-tête d'accueil retirée (h1 en double, boutons dont l'ancre cassée `#tools`, 4 puces, formulaire de recherche vers index.html) ; liste des 4 Actors, prix et pied de page identiques. |
| 04d | Extrait de console de l'accueil comparé à `examples/sample-output.json` | run `biPCUmNEKOhNQP5oO`, `Nike Retail BV`, `IMAGE`, `FR`, `daysShown` 1846, requêtes nike.com et adidas.com : conformes. |
| 05 | Adresse du coffre (extraite à l'exécution de l'item « Postal address: » de legal.html, jamais journalisée) | Chaîne complète : 1 occurrence, legal.html, section Publisher. Fragments rue et code postal/ville : présents seulement dans legal.html (1 fois chacun) ; 0 dans le `<head>`, 0 dans le JSON-LD. legal.html : `meta robots noindex` présent ; sitemap.xml : 0 entrée legal.html. Captures de l'auteur : bloc masqué (vérifié sur legal--mobile-390.png). |
| 06 | Bilal10B, scripts et ressources tierces | Bilal10B : 0 dans le contenu servi ; 1 mention dans un ancien verdict `.quality/` déjà présent sur main (liste de termes recherchés ; URL live en 404). 0 `<script src>`, 0 feuille de style externe, 0 iframe, 0 `@import`, 0 `url()` externe, 0 Google Fonts, 0 traceur ou outil d'analyse ; 0 `fetch`/XHR/sendBeacon/cookie. Seule ressource `<link>` absolue : canonical vers tools.xsi-ai.com. |
| 07 | Vérificateur de liens indépendant de Quality (29 fichiers HTML) | 975 références internes (href, src, srcset, ancres) : 0 cassée. 88 URL externes distinctes : 88 × HTTP 200 (06/12/2026 vers 02:41 Europe/Brussels). |
| 08 | Prix du site vs API publique Apify (sans jeton), 06/12/2026 vers 02:45 Europe/Brussels | Tarifs en vigueur, offre Free : GATC `ad` 0,001 $ = « from $1 per 1,000 ads » ; ad-signals-clay 0,003 $ = « $3 » ; AIVT 0,008 $ = « $8 » ; ARA 0,004 $ = « $4 ». 0 événement de démarrage. Conforme aujourd'hui. Voir constat 1. |

## Grille (90 points)

| Volet | Max | Note | Motif |
|---|---:|---:|---|
| Fonctionnel (Lighthouse, LCP/CLS, axe, Nu, liens, interactions) | 30 | 30 | Tous les seuils atteints sur preuves exécutées par Quality (03, 03b, 03c, 07). |
| Contrat et schéma (fichiers machine, head, JSON-LD) | 20 | 20 | 86 fichiers machine identiques ; titres et JSON-LD identiques ; seul ajout de head : un preload de police même origine (constat 2). |
| Erreurs (liens, ancres, régressions) | 15 | 15 | 0 lien cassé ; l'ancre cassée `#tools` de actors.html est supprimée. |
| Sécurité et conformité | 15 | 15 | Adresse du coffre seulement sur legal.html (noindex, hors sitemap) ; 0 tiers, 0 traceur, 0 Bilal10B servi. |
| Documentation et visuels | 10 | 9 | −1 : le handoff dit « balises head identiques » et « contenu factuel identique » sans citer le preload ajouté sur 25 pages, ni le retrait de l'en-tête et du formulaire de recherche de actors.html (constats 2 et 3). |
| **Total** | **90** | **89** | |

## Constats (une seule passe ; 0 P0, 0 P1)

| # | Critère | Entrée reproductible | Gravité |
|---|---|---|---|
| 1 | Prix du site = prix Apify. Conforme aujourd'hui, mais l'API publique montre un nouveau barème GATC programmé le 19/12/2026 à 19:01 (Europe/Brussels) : `ad` 0,001 → 0,0015 $ (Free), `ad-detail` 0,0015 → 0,00225 $, `new-ad-alert` 0,005 → 0,02 $, `monitor-check` 0,001 → 0,01 $. À cette date, « $1 per 1,000 ads » sera faux dans 11 fichiers (README.md, actors.html, index.html, llms.txt, llms-full.txt, tools/google-ads-transparency.html dont son JSON-LD Offer `price: "1"`, guides/google-ads-transparency-api.html, skills/index.html, skills/google-ads-transparency/SKILL.md, 2 descriptions d'outils MCP). **Hors diff** : texte identique sur main et en ligne ; la refonte n'aggrave rien. | `curl https://api.apify.com/v2/acts/wSrbgwU2Kp5kkJMGf` → `pricingInfos[].startedAt` ; `git grep -E '\$1 per 1,000 ads\|\$1 / 1,000 ads\|\$0\.001 per ad' HEAD` | **P2** : mise à jour du site à livrer avant le 19/12/2026 18:59 (Europe/Brussels), avec sa propre revue (le JSON-LD change, donc nouvelle revue head/JSON-LD). |
| 2 | « head identique » : toutes les balises de métadonnées (title, meta, canonical, alternate, icônes, manifest) et le JSON-LD sont identiques ; seul ajout : `link rel=preload` vers la police auto-hébergée (même origine, aucun effet d'indexation), plus le CSS et le script de thème inlinés. Classé P3 en lisant « head identique » comme « métadonnées et JSON-LD identiques ». Si Opérations exige un `<head>` identique à l'octet près, ce constat passe en P1 et le verdict en FAIL. | `python3 headcmp.py` (preuve 04b) | **P3** (documentation) |
| 3 | « Contenu factuel identique » : vrai sur 23 pages. index.html ajoute une section (les ajouts sont annoncés : « sans chiffre ni avis ») ; elle reformule des affirmations déjà présentes sur main (paiement au résultat, pas de frais de départ, runs en échec / pages bloquées / résultats vides non facturés, MCP Streamable HTTP, pas de clé xsi). Aucune promesse contraire au PPE réel. actors.html perd la copie de l'en-tête d'accueil, dont un formulaire de recherche (exemption documentée dans `test_redesign_content.py`, mais pas détaillée dans le handoff). | `python3 textcmp.py` (preuve 04c) | **P3** (documentation du handoff ; retrait de la recherche sur actors.html à confirmer volontaire) |
| 4 | Nouveau stockage local : clé `localStorage` `xsi-theme`, écrite seulement quand le visiteur clique sur le bouton de thème (23 pages). Exemptée de consentement (fonction demandée par l'utilisateur), mais privacy.html n'en parle pas. | `git grep -n localStorage HEAD -- '*.html'` ; lire privacy.html | **P3** (une phrase dans privacy.html au prochain lot) |
| 5 | Ancien verdict `.quality/VERDICT-QUALITY-c68276e6…` (présent sur main, non servi : 404) qui cite des termes de recherche, dont Bilal10B et des fragments de localité. Pas une régression de cette refonte. | `git grep -il bilal10b HEAD` | **P3** (informatif, dépôt public) |

## Ce que Quality n'a pas exécuté

- Lighthouse : 1 passage par page et par préréglage (le handoff annonce `--runs=3`) ; doublé par 4 passages CLI indépendants, tous conformes.
- axe-core et les tests d'interaction : exécutés via le harnais de l'auteur (`audit.mjs`) sur le clone de Quality, pas avec un outil séparé. Lighthouse accessibilité 100 (qui inclut axe) les recoupe.
- Pas de test sur un vrai iPhone ou Android (émulation 390 px seulement) ; pas de revue visuelle complète des 100 captures (contrôle par sondage : legal mobile).
- Rien en production : le site n'est pas déployé. Un contrôle live (sha256 des fichiers servis vs `origin/main`) reste à faire après le déploiement.

## Portée

PASS, 89/90, valable uniquement pour le CONTENT_SHA `5cf9022ac53c1393a033394ff44fcb80348c2930` (commit de contenu `f872330c8a9a860110c819988c6f4cb11a9fdfef`). Publication autorisée côté Quality (0 P0, 0 P1) ; le P2 n° 1 a son échéance (19/12/2026 18:59 Europe/Brussels) et ne vient pas de cette refonte. Quality n'a rien fusionné, rien déployé et n'a contacté personne.
