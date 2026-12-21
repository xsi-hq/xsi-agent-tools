---
name: einvoice-diagnostic
description: "Beta pre-check of one UBL 2.1 or CII e-invoice XML document before sending or booking it: findings with rule, severity, XPath and correction, an ordered repair_plan (errors first) and recheck guidance from a documented 59-rule subset of EN 16931 plus XRechnung BR-DE and XML-safety checks, with explicit rules_not_evaluated. Use when an agent must catch e-invoice errors before Peppol submission or accounting import. Beta, not official: not full EN 16931, XRechnung, Peppol or Factur-X validation."
license: MIT
compatibility: Needs an x402-capable HTTP client and a Base wallet holding USDC. No account, API key or subscription.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/einvoice-diagnostic
  pricing-checked: "2026-12-21 Europe/Brussels"
---

# UBL/CII E-Invoice Pre-Check, Beta (x402)

Pay-per-call API by XSI-AI, sold only via x402 (USDC on Base, eip155:8453).
Endpoint: `POST https://api.xsi-ai.com/v1/einvoice-diagnostic`
Price read live on 2026-12-21: **$0.02 per call** for 1 XML document
(HTTP 402 amount `20000` micro-USDC). Always re-read the live 402 amount,
asset and recipient before authorizing a payment; never transfer funds
manually. This route is live but not featured and not Tier 1.

## When to use it

- An agent generated or received a UBL Invoice/CreditNote or CII
  CrossIndustryInvoice and wants rule findings with XPath locations and
  an ordered repair plan before sending or booking it.
- A workflow needs to know exactly which rules were not evaluated
  (`rules_not_evaluated`) instead of a bare pass/fail.

## When not to use it

- You need official or complete validation: this beta covers a
  documented 59-rule subset only. It is not full EN 16931, XRechnung,
  Peppol or Factur-X validation and does not prove a document will be
  accepted by any access point or authority.
- Your document is a PDF or Factur-X hybrid: only the XML string is
  checked.

## How to call it

1. POST the JSON body unpaid first. A bad envelope or oversize XML is
   rejected free with HTTP 400 before payment. Warning: malformed,
   DOCTYPE-bearing or non-invoice XML inside a valid envelope returns a
   `rejected` verdict and **is charged** — validate the XML locally (well-formed, no DOCTYPE,
   UBL/CII invoice root) before paying.
2. A valid unpaid POST returns HTTP 402 with the exact amount, asset,
   network and recipient. Check the amount is `20000` (or stop and
   re-read the current price if it differs) before signing.
3. Retry the same POST with the x402 payment and a private
   `Idempotency-Key` (16–128 characters). Reusing the same key with the
   same route and identical body within 24h returns the settled result
   without a second charge.

Example body (shape only — do not pay for this literal example; send
   your full XML document as the string):

```json
{
  "xml": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\">...</Invoice>",
  "profile": "auto"
}
```

`xml`: one UBL 2.1 Invoice/CreditNote or CII CrossIndustryInvoice
document, max 512 KiB UTF-8, JSON body max 1 MiB, no DOCTYPE/DTD.
`profile`: `auto` (default), `en16931` or `xrechnung`; `auto` applies the
BR-DE subset only when the specification identifier mentions xrechnung.
The XML body is processed in memory and is not stored, logged or echoed;
the diagnostic result may be retained for payment replay.

## Limits

- Beta subset: passing this pre-check does not prove EN 16931,
  XRechnung, Peppol or Factur-X compliance; always read
  `rules_not_evaluated`.
- Malformed/DOCTYPE/non-invoice XML in a valid envelope is charged;
  only a bad envelope or oversize input is rejected free.
- Prices can change: the live HTTP 402 amount is authoritative.

Support: bilal@xsi-ai.com (include endpoint, HTTP status, call time and
Base transaction hash if paid). Catalogue: https://xsi-ai.com/llms.txt
