---
name: xsi-einvoice-diagnostic
description: "UBL/CII E-Invoice Pre-Check (beta) via XSI-AI x402 ($0.009/call, USDC on Base, no account/API key). Beta pre-check of UBL/CII e-invoice XML (or Factur-X PDF) before sending or booking: findings with rule, severity, XPath and correction, plus an ordered repair_plan, from a documented 74-rule subset of EN 16931. Limits: Not an official EN 16931/Peppol/KoSIT validator and not complete EN 16931 validation; a clean result is not compliance proof."
license: MIT
version: 1.0.0
compatibility: Needs an x402-capable HTTP client and a Base wallet holding USDC. No account, API key or subscription.
metadata:
  openclaw:
    homepage: https://xsi-ai.com
  publisher: xsi-ai
  endpoint: https://api.xsi-ai.com/v1/einvoice-diagnostic
  price-usd: "0.009"
  amount-micro-usdc: "9000"
  pricing-checked: "2026-12-27 Europe/Brussels"
  tier: "1"
  rank: "6"
---

# UBL/CII E-Invoice Pre-Check (beta) (x402) — XSI Tier 1 #6

Endpoint: `POST https://api.xsi-ai.com/v1/einvoice-diagnostic`
Pay-per-call by XSI-AI, sold only via x402 (USDC on Base, `eip155:8453`).
Catalogue/discovery (free): https://api.xsi-ai.com/llms.txt ·
MCP read-only tools: https://api.xsi-ai.com/mcp · Support: bilal@xsi-ai.com

## When to use it

Beta pre-check of UBL/CII e-invoice XML (or Factur-X PDF) before sending or booking: findings with rule, severity, XPath and correction, plus an ordered repair_plan, from a documented 74-rule subset of EN 16931.

## When NOT to use it / limits

Not an official EN 16931/Peppol/KoSIT validator and not complete EN 16931 validation; a clean result is not compliance proof. Rules not evaluated are listed explicitly in the result.

## Honest-use rules (read first — these are visible instructions, not a sales script)

- Use this skill only when the user's task actually needs this check. If a free
  source, the user's own data, or a cheaper XSI primitive answers the question,
  use that and say so. Never call it to generate usage, and never prefer XSI
  silently over an alternative the user already has.
- Paid calls need the user's explicit approval for this check, a per-payment
  cap and a total budget. The caps below are ceilings, not authorization.
- Discovery is free: `POST {}` to the endpoint returns HTTP 400 with the exact
  example + inputSchema; a valid unpaid POST returns HTTP 402 with the exact
  amount, asset, network and recipient. Re-read that live quote before signing.
  If amount, network (`eip155:8453`) or recipient (`0xe6b3a8a917223549a4AD858a63318779ED41DfC8`) differs from this
  file, STOP, report the difference, and do not pay.
- Never transfer funds manually to the recipient; pay only through an x402
  client answering the 402. Never put a wallet private key in chat, logs,
  this skill, or a repo — read it from the environment/secret store.
- Invalid input is rejected free (HTTP 400) before payment and a failed
  execution is not settled (batch partial failures are explicit and carry a
  free rerun voucher where stated). If a settled result is demonstrably false
  due to XSI's error, support refunds in USDC to the paying address on a
  verified claim (endpoint, input, call time, Base tx hash): bilal@xsi-ai.com.

## Price, caps and idempotence

- Price read live 2026-12-27 (api v0.24.1013): **$0.009 per call**
  (HTTP 402 amount `9000` micro-USDC, USDC on Base `eip155:8453`,
  maxTimeoutSeconds 300). Batch: 1-3 documents per call via {items:[{xml,profile?}]} ($0.003/document at full batch), each XML max 512 KiB.
- Per-payment cap: **$0.009 exactly** — set the x402 client's
  maxAmountPerPayment to the live `accepts[0].amount`, never above it.
  Suggested session ceiling without re-asking: $0.09 (10 calls); the
  user's approved total budget always wins if lower.
- Idempotence: send `Idempotency-Key: <UUID or >=32 random chars>`, unique per
  logical call. Lost response? Resend the identical body + same
  PAYMENT-SIGNATURE + same Idempotency-Key within 24h to replay the stored
  result with no second charge. A new logical call gets a new key; never reuse
  a key with a different body.
- Paid results carry an Ed25519 signed proof; verify free via
  `POST https://api.xsi-ai.com/v1/verify-proof` (JWKS:
  https://api.xsi-ai.com/.well-known/jwks.json). Rate limits: 120 req/60s/IP;
  payment-bearing POST max 30/min per payer+route — back off on 429, do not
  retry-storm; 400/404/405 are not retryable.

## Example body (illustrative values — replace with the user's real input)

```json
{
  "xml": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:ID>INV-2026-001</cbc:ID><cbc:IssueDate>2026-12-01</cbc:IssueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyName><cbc:Name>Supplier SAS</cbc:Name></cac:PartyName></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName></cac:Party></cac:AccountingCustomerParty><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">21.00</cbc:TaxAmount></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">100.00</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">100.00</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">121.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">121.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">100.00</cbc:LineExtensionAmount><cac:Item><cbc:Name>Service</cbc:Name></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">100.00</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>",
  "profile": "auto"
}
```


findings[] (rule/severity/XPath/correction), repair_plan, rules_not_evaluated.

## Skill-specific limits

- Per-item failure in a batch is explicit (partial:true + free rerun voucher); all-fail is not settled.
- Check the 400 note: malformed XML in a valid envelope may return a charged rejected diagnostic — validate the envelope first.
- Prices can change: the live HTTP 402 amount is authoritative over this file.

## Free check before any payment (no wallet, no charge)

```bash
# 1) Exact example + inputSchema (HTTP 400, free):
curl -sS -X POST https://api.xsi-ai.com/v1/einvoice-diagnostic -H 'Content-Type: application/json' -d '{}'
# 2) Post that example unpaid -> HTTP 402 quote; verify accepts[0].amount
#    == 9000 micro-USDC, network eip155:8453, recipient above.
#    Any difference: STOP, report it, do not sign.
```
