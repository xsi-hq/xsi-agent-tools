# VERDICT-QUALITY

- content_sha: 456606f407eec027e58e8a6ae557c5b3dbc04974
- ticket: propagation-preflight-2026-12-21-0815
- verdict: PASS

Propagation supplier-payment-preflight $0.05 -> $0.009 lite relue contre le
live v0.24.114 (402 amount 9000, 832 = 77 + 755): prix/amount/caps/budgets
0.009/9000 partout, exemples avec expected_iban + supplier_country, limites
en tête (format/duplicate/anomaly only; no bank/account-holder/company/
sanctions; not a payment authorization; allow seulement référence acheteur
expected_iban ou history propre; IBAN jamais ré-émis en entier), échelle
lite 0.009 -> screen 0.059 premium, claim daté 2026-12-21 scope exact sous
Synthora pago-seguro 0.0095, aucun claim meilleur/premier global. JSON/Python
parse OK, node --check OK sur les exemples/SDK touchés, aucun résidu
preflight 0.05/50000. Aucun paiement, aucun déploiement Worker API.
