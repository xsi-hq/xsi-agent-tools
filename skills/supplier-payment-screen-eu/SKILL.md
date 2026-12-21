---
name: supplier-payment-screen-eu
description: "Screen one supplier invoice before paying it or changing bank details, in one x402 settlement: IBAN format/length/mod-97 (EU27+GB/CH/NO (30 countries), masked), duplicate/anomaly vs buyer-supplied history, FR/EU company registry + LEI by name (no SIREN needed) or SIREN/LEI, EU FSF + OFAC + UK Sanctions List sanctions, optional VAT VIES, domain RDAP (1-5) and URL safety (1-5); IBAN-country vs supplier-country (FR SIREN and/or VAT country, when supplied) mismatch = review (crossChecks), with advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block). Use when an agent is about to pay a supplier invoice. Not KYB, not onboarding/AML compliance, not a payment authorization; unknowns include UN sanctions, IBAN account holder, directors/UBO, PEP, FR national freezes and invoice authenticity."
license: MIT
compatibility: Needs an x402-capable HTTP client and a Base wallet holding USDC. No account, API key or subscription.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/supplier-payment-screen-eu
  pricing-checked: "2026-12-21 Europe/Brussels"
---

# Supplier Payment Screen (EU) (x402)

Pay-per-call API by XSI-AI, sold only via x402 (USDC on Base, eip155:8453).
Endpoint: `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu`
Price read live on 2026-12-21: **$0.059 per call**, one settlement
(HTTP 402 amount `59000` micro-USDC). Always re-read the live 402 amount,
asset and recipient before authorizing a payment; never transfer funds
manually.

## When to use it

- An agent or accounts-payable workflow is about to pay one supplier
  invoice, or change a supplier's bank details, and wants payment,
  company/sanctions and optional VAT/domain/URL signals in one call.
- A named advisory allow/review/block decision with reasons, per-section
  evidence and explicit unknowns is needed before a human or a payment
  tool acts.

## When not to use it

- You need KYB, onboarding/AML compliance or a payment authorization:
  this is advisory pre-payment signals only. An `allow` decision does
  not prove the supplier is legitimate or that the account belongs to it.
- You need UN sanctions, IBAN account-holder verification,
  directors/UBO, PEP sanctions, FR national freezes or invoice
  authenticity: all are explicit unknowns, not checked.

## How to call it

1. POST the JSON body unpaid first. `payment` and `company` are
   required; `expectedIban` (trusted; allow only on match or with
   buyer-supplied history, neither = `review`, mismatch = `block`),
   `vat`, `domains` (1-5) and `urls` (1-5) are optional. IBAN
   coverage EU27+GB/CH/NO.
   Invalid input (including `{}`) is rejected free with HTTP 400 before
   payment, with the input schema and an example in the response.
2. A valid unpaid POST returns HTTP 402 with the exact amount, asset,
   network and recipient. Check the amount is `59000` (or stop and
   re-read the current price if it differs) before signing.
3. Retry the same POST with the x402 payment and a private
   `Idempotency-Key` (16–128 characters). Reusing the same key with the
   same route and identical body within 24h returns the settled result
   without a second charge. A section failure or partial section is
   not settled; retry free.

Example body (official example):

```json
{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606"},"company":{"name":"DANONE"},"expectedIban":"FR1420041010050500013M02606","vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}
```

`payment` accepts the supplier-payment-preflight fields (`supplier_id`,
`invoice_number`, `amount_cents`, `currency`, `iban`, optional
`rf_reference`, `due_date`, buyer-supplied `history` max 500, not
stored). `company` accepts `{name}` (no SIREN needed), `{siren}` or
`{lei}`. `vat` accepts `{countryCode, vatNumber}` or `{items:[...]}`
up to 5.

Runnable example with a spend cap:
https://github.com/xsi-hq/xsi-agent-tools/blob/main/examples/supplier-payment-screen-eu.mjs

## Limits

- Advisory only: not KYB, not onboarding/AML compliance, never a
  payment authorization. `allow` only with trusted `expectedIban`
  match or buyer-supplied history; neither = `review`.
- IBAN format/length/mod-97 only, masked in output, never echoed in
  full; no bank or account-holder verification. IBAN-country vs
  supplier-country (FR SIREN and/or VAT country, when supplied)
  mismatch = `review` with `crossChecks` in the output (cross-border
  treasury can be legitimate; not checked from company name alone).
- Sanctions screening is EU FSF + OFAC + UK Sanctions List (entity names/aliases, homonym = review); UN sanctions are unknown.
  Directors/UBO, PEP sanctions, FR national freezes and invoice
  authenticity are unknown/not checked.
- History is buyer-supplied, may be incomplete, and is not stored.
- Prices can change: the live HTTP 402 amount is authoritative.

Support: bilal@xsi-ai.com (include endpoint, HTTP status, call time and
Base transaction hash if paid). Catalogue: https://xsi-ai.com/llms.txt
