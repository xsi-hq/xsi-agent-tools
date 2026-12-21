# XSI-AI x402 tools — Gemini CLI extension context

This extension connects the read-only XSI-AI MCP server
(`https://api.xsi-ai.com/mcp`). It performs no runs and no payments.

- `list_xsi_tools` lists the 11 priority (Tier 1 non-featured) and 5 featured
  pay-per-call tools with x402 prices (USDC on Base), product routes and
  examples. It does not list the full catalogue.
- `estimate_xsi_cost` estimates the cost of successful calls for a featured
  or priority product ID; any purchasable catalogue ID is accepted. Paused
  products return an error and no price.
- Catalogue: 832 routes = 77 products + 755 preset configurations (presets
  are not distinct products). Discovery: https://api.xsi-ai.com/.well-known/x402
  · OpenAPI: https://api.xsi-ai.com/openapi-priority.json ·
  llms: https://xsi-ai.com/llms.txt

## Executing a paid call

Execution is a POST to the product route, outside MCP. It requires an
x402-capable client and a Base USDC wallet; no account or API key. An unpaid
POST returns HTTP 402 with the exact amount, asset, network (`eip155:8453`)
and recipient — re-read the live 402 amount before signing, and stop if it
differs from the price you expected. Invalid input is rejected free
(HTTP 400) before payment, except the e-invoice case noted below. Paused
routes (Google Ads rights, 5 BYOK) return 503 and are not sold.

## Higher-ticket routes (prices verified live 2026-12-21)

- `POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu` — $0.09/call
  (402 amount `90000`), PRIORITY #1. Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.
  Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.
- `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` — $0.059/call
  (402 amount `59000`). One-call pre-payment supplier screen (EU) for 1 supplier invoice, one settlement: required payment (IBAN format/length/mod-97, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity.
- `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` — $0.009/call
  (402 amount `9000`). One buyer-supplied supplier invoice payment: IBAN
  format/length/mod-97 (18 IBAN countries), optional RF reference checksum,
  duplicate fingerprint and amount anomaly vs buyer-supplied history
  (max 500), due-date age; decision allow/review/block with named reasons.
  Format checks only: no bank or account-holder verification; the history
  is buyer-supplied and may be incomplete; the decision is not a payment
  authorization.
- `POST https://api.xsi-ai.com/v1/product-feed-validator` — $0.03/call
  (402 amount `30000`). Up to 5,000 buyer-supplied JSON feed items (JSON body
  max 2 MiB, detail capped at 500): duplicate/missing ids, title,
  price/sale_price, currency, availability/condition, HTTPS link/image_link,
  GTIN checksum, brand+MPN, variant, shipping/returns; verdict ready/block
  with score and proposed fixes (prices are never auto-changed).
  Buyer-supplied feed only: landing-page agreement and channel approval are
  not checked; `ready` is not channel approval.
- `POST https://api.xsi-ai.com/v1/token-safety-base` — $0.006/call
  (402 amount `6000`). One Base token address: pinned-block
  bytecode + implementation hashes, ERC-20 metadata + interface,
  proxy facts (EIP-1967/ZeppelinOS/EIP-1167/beacon,
  admin/pendingOwner/paused, owner balance/share), PUSH4 selector
  presence, verdict with completeness. Facts only, not a trading
  signal or safety guarantee; honeypot/liquidity/holders/source
  not measured; public RPC, no SLA; empty bytecode/EOA =
  unknown (INSUFFICIENT_DATA); failed RPC execution not settled;
  Ed25519 proof, idempotent replay.
- `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` — $0.02/call
  (402 amount `20000`), beta. One UBL/CII XML document (max 512 KiB):
  documented 64-rule (incl. BT-151) subset. Not official Peppol/KoSIT/EN 16931/XRechnung/
  Factur-X validation. Malformed/DOCTYPE/non-invoice XML inside a valid
  envelope returns a charged rejected diagnostic; an invalid envelope,
  oversize or structurally invalid input is rejected free (HTTP 400)
  before payment.
