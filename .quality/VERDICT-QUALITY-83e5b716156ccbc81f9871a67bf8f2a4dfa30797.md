# VERDICT-QUALITY

- content_sha: 83e5b716156ccbc81f9871a67bf8f2a4dfa30797
- ticket: revenu-llms-higher-ticket-2026-12-21-0205
- verdict: PASS

Independent audit (separate agent, files read as text, free unsigned probes,
2026-12-21 ~02:03 CET): repo llms.txt/llms-full.txt listed only featured
micro routes, supplier-payment-preflight $0.05, product-feed-validator
$0.09, token-safety-base $0.02 and einvoice-diagnostic beta $0.02 absent.
After correction both files add one identical bounded Higher-ticket
(live, not featured) section, no other line changed except llms-full date.
Limits exact: supplier format only, 18 IBAN countries, no bank or
account-holder verification, decision is not a payment authorization,
buyer-supplied history max 500; feed buyer-supplied max 5,000 items/2 MiB,
detail capped 500, ready is not channel approval, prices never
auto-changed; token facts only, not a trading signal, no safety guarantee,
honeypot/liquidity/holders not measured; einvoice beta documented 59-rule
subset, not full EN 16931/XRechnung/Peppol/Factur-X validation,
malformed/DOCTYPE/non-invoice XML charged rejected diagnostic, invalid
envelope/oversize free. No comparative or premium claim. Audit corrections
applied before PR: 18 IBAN countries, feed/token input keys, date.
Live free: healthz v0.24.106, 830 = 75 + 755, GET quotes HTTP 402 exact
50000/90000/20000/20000 eip155:8453 USDC payTo exact, POST {} HTTP 400 x4.
Surface is the GitHub repo discovery files only; live API/apex llms
unchanged during gel test 21-23/12. No API/product/price change, no
payment signed, 0 spend.
