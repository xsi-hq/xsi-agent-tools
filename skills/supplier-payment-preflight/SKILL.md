---
name: supplier-payment-preflight
description: "Preflight one supplier invoice payment before paying it: IBAN format, length and mod-97 checksum (18 countries, IBAN masked in output), optional RF creditor reference checksum, duplicate-invoice fingerprint against buyer-supplied history (max 500), amount anomaly versus the supplied history median, and due-date age, with an allow/review/block decision and named reasons. Use when an agent is about to pay a supplier invoice and must check the IBAN and look for a duplicate payment first. Format checks only: no bank or account-holder verification."
license: MIT
compatibility: Needs an x402-capable HTTP client and a Base wallet holding USDC. No account, API key or subscription.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/supplier-payment-preflight
  pricing-checked: "2026-12-20 Europe/Brussels"
---

# Supplier Payment Preflight (x402)

Pay-per-call API by XSI-AI, sold only via x402 (USDC on Base, eip155:8453).
Endpoint: `POST https://api.xsi-ai.com/v1/supplier-payment-preflight`
Price read live on 2026-12-20: **$0.05 per call** for 1 invoice payment
(HTTP 402 amount `50000` micro-USDC). Always re-read the live 402 amount,
asset and recipient before authorizing a payment; never transfer funds
manually.

## When to use it

- An agent or accounts-payable workflow is about to pay a supplier invoice
  and wants the beneficiary IBAN format/checksum verified, plus a
  duplicate-invoice and amount-anomaly check against prior invoices it
  supplies itself.
- A payment needs a named allow/review/block decision with reasons before
  a human or a payment tool acts on it.

## When not to use it

- You need bank or account-holder verification: this is format checking
  only. An `allow` decision is not a payment authorization and does not
  prove the account belongs to the supplier.
- Your history is incomplete: duplicate and anomaly checks only see the
  buyer-supplied `history` (max 500 entries), which is not stored.

## How to call it

1. POST the JSON body unpaid first. Invalid input (including `{}`) is
   rejected free with HTTP 400 before payment, with the input schema and
   an example in the response. Fix the input and retry.
2. A valid unpaid POST returns HTTP 402 with the exact amount, asset,
   network and recipient. Check the amount is `50000` (or stop and
   re-read the current price if it differs) before signing.
3. Retry the same POST with the x402 payment and a private
   `Idempotency-Key` (16–128 characters). Reusing the same key with the
   same route and identical body within 24h returns the settled result
   without a second charge. A failed execution is not settled.

Example body (illustrative values):

```json
{
  "supplier_id": "acme-sas",
  "invoice_number": "INV-2026-001",
  "amount_cents": 125000,
  "currency": "EUR",
  "iban": "FR1420041010050500013M02606"
}
```

Optional fields: `rf_reference`, `due_date` (ISO date), and `history`
(prior invoices for the duplicate/anomaly checks). Supported currencies:
EUR, USD, GBP, CHF, SEK, NOK, DKK, PLN, CZK. `amount_cents` is a positive
integer in minor units; floats are rejected free.

Runnable example with a spend cap:
https://github.com/xsi-hq/xsi-agent-tools/blob/main/examples/supplier-payment-preflight.mjs

## Limits

- Format checks only: IBAN/RF checksum validity does not prove the
  account exists or belongs to the named supplier.
- The IBAN is masked in output and never echoed in full; input history
  is buyer-supplied, may be incomplete, and is not stored.
- Prices can change: the live HTTP 402 amount is authoritative.

Support: bilal@xsi-ai.com (include endpoint, HTTP status, call time and
Base transaction hash if paid). Catalogue: https://xsi-ai.com/llms.txt
