# VERDICT-QUALITY

- content_sha: 2af9bba7d644515cd75fa0483a1ceb5d5d1fab4a
- ticket: propagation-token-2026-12-21-0900
- verdict: PASS

Propagation token-safety-base $0.02 -> $0.005/call (402 amount 5000),
API live v0.24.115, catalogue 832 routes = 77 products + 755 presets.
Claims honnêtes relus : faits Base seulement (rugpull/honeypot
pre-check facts, honeypot not simulated), pas trading signal ni
safety guarantee, honeypot/taxes/liquidité/holders/source non
mesurés, RPC publics sans SLA, EOA = unknown (INSUFFICIENT_DATA)
jamais NO_FLAG, échec RPC non réglé, proof Ed25519 + rejeu
idempotent. Aucun meilleur/premier. Exemple USDC réel (bloc
73244193) dans apis-guru, exemple synthétique retiré.
Vérifications locales : JSON valide, node --check OK, py_compile OK,
tests node 13 pass / 1 fail préexistant (identique main), tests
python 20 dont 2 fails préexistants (identique main), audit résidu
aucun token-safety 0.02/20000 (einvoice 0.02 inchangé).
Aucun paiement, aucun déploiement API dans ce lot.
