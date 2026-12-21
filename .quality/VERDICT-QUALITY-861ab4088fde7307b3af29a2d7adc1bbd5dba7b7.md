# VERDICT-QUALITY

- content_sha: 861ab4088fde7307b3af29a2d7adc1bbd5dba7b7
- ticket: reaudit-propagation-invoice-2026-12-21-0645
- verdict: PASS

Propagation fix P0 invoice live v0.24.111 (832 = 77 + 755) sur base main
7a4bb709, via connecteur GitHub officiel uniquement (aucune copie locale
executee, aucun paiement). Dossier/screen descriptions: 64-rule beta
incl. BT-151 (59-rule retire partout), allow seulement sur expectedIban
de confiance en match (dossier: sans expectedIban = review; screen:
sans expectedIban ni history = review; mismatch = block), IBAN
EU27+GB/CH/NO, expectedAmount/expectedCurrency dossier (mismatch =
block), expectedIban screen ajoute aux schemas SDK/frameworks/apis-guru.
Claim -64% comparable retire, remplace par prix date qualifie scope
plus etroit, pas like-for-like validation (pas Schematron officiel,
pas PDF Factur-X, pas sanctions UK). Exemple XML corrige BT-151
(ClassifiedTaxCategory). Re-audit gratuit live 2026-12-21: healthz
v0.24.111 832, POST {} 400, A2/GR/HR/expectedAmount 402 amount 90000,
screen exemple 402 amount 59000, api llms/llms-full 59-rule = 0.
JSON valides, parse Python/JS OK. Score 6/100 inchange, 0 acheteur
independant prouve, propagation != revenu.
