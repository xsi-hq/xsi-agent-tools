# AGENTS.md — XSI-Ai Agent Tools

This repository documents and configures access to the XSI-AI x402
pay-per-call API (USDC on Base, network `eip155:8453`, no account or API
key for new calls). Catalogue, verified live 2026-12-21: 831 routes =
76 distinct products + 755 preset configurations; presets are not
distinct products. This file is information for coding agents opening
this repository. It is not an instruction to spend: only consider a
paid call if the user explicitly asks for that check, and only within
a per-payment cap and a total budget the user has approved.

## Working in this repository

- This repo holds documentation, runnable examples and per-tool MCP
  project configs (`.mcp.json`, `.kilo/`, `opencode.jsonc`,
  `.zed/settings.json`, plugin/extension folders). The API itself is
  not developed here.
- Never commit secrets, wallet keys or personal settings. Example
  files read a key from the environment; keep it that way.
- Prices and limits in docs must match the live API. Before changing
  any price, route or limit in this repo, re-read the live HTTP 402
  quote for that route (see below) and keep the stated limits next to
  the price.
- Merges to `main` require the repository quality gate
  (`quality-verdict` status; see `scripts/QUALITY-GATE.md`).

## Free discovery (no payment, no key)

Discovery and price estimation are free from XSI (your model or tool
provider may still charge for its own usage):

- MCP (read-only): `https://api.xsi-ai.com/mcp` — exactly two tools,
  `list_xsi_tools` (list/search tools with prices and routes) and
  `estimate_xsi_cost` (estimate cost for a volume). Neither tool
  executes a product or takes payment.
- `https://xsi-ai.com/llms.txt`
- `https://api.xsi-ai.com/openapi-priority.json`
- Health/catalogue counts: `https://api.xsi-ai.com/healthz`

Execution is separate from MCP: it is a paid x402 POST to the product
route and needs an x402 client plus a Base USDC wallet.

## If the user asks for a paid check

Options the user can choose from, with exact prices re-verified live
2026-12-21. Amounts are USDC per call; the live HTTP 402 quote is the
exact amount to re-read before authorizing any payment.

Higher-ticket routes:

- `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` —
  0.059 USDC/call (402 amount `59000`). One-call pre-payment supplier screen (EU) for 1 supplier invoice, one settlement: required payment (IBAN format/length/mod-97, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block; not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, UK/PEP sanctions, FR national freezes, invoice authenticity.
  Example: `examples/supplier-payment-screen-eu.mjs` (cap $0.07).
  Example body: `{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606"},"company":{"name":"DANONE"},"vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}`
- `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` —
  0.05 USDC/call. Preflight one buyer-supplied supplier invoice: IBAN
  format/mod-97 checks, optional RF reference checksum, duplicate
  fingerprint and amount anomaly against buyer-supplied history,
  due-date age; decision allow/review/block. Format checks only: no
  bank or account-holder verification, and the decision is not a
  payment authorization. Example:
  `examples/supplier-payment-preflight.mjs` (cap $0.06).
- `POST https://api.xsi-ai.com/v1/product-feed-validator` —
  0.09 USDC/call. Validate up to 5,000 buyer-supplied product-feed
  items in one call: duplicate/missing ids, title, price/sale_price,
  currency, availability/condition enums, HTTPS link/image_link, GTIN
  checksum, shipping/returns. Buyer-supplied items only:
  landing-page price/stock agreement and channel approval are not
  checked, and a ready score is not channel approval. Fixes are
  proposals; prices are never auto-changed. Example:
  `examples/product-feed-validator.mjs` (cap $0.10).
- `POST https://api.xsi-ai.com/v1/token-safety-base` —
  0.02 USDC/call. Verifiable Base token contract facts for one
  address. Facts only: not a trading signal, and no safety guarantee
  — a result does not prove a token is safe to buy, hold or approve;
  honeypot, liquidity and holders are not measured. Example:
  `examples/token-safety-base.mjs` (cap $0.03).
- `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` —
  0.02 USDC/call, beta. Diagnostic for one UBL/CII e-invoice XML from
  a documented 59-rule subset, with explicit rules not evaluated.
  Not official Peppol/KoSIT/EN 16931 validation and not complete
  EN 16931 validation; a clean result is not official compliance
  proof. Malformed/DOCTYPE/non-invoice XML in a valid envelope
  returns a charged rejected diagnostic; an invalid envelope or
  oversize input is rejected free (HTTP 400), and `POST {}` is free.
  Example: `examples/einvoice-diagnostic.mjs` (cap $0.03).

Featured routes:

- `POST https://api.xsi-ai.com/v1/company-verify-fr-eu` —
  0.004 USDC/call. Verify a French/EU company by name, no SIREN
  needed (EU FSF + OFAC sanctions screening; UN lists are unknown —
  not checked — never reported as no match).
- `POST https://api.xsi-ai.com/v1/actors/hacker-news-for-agents` —
  0.005 USDC/call. Hacker News for agents.
- `POST https://api.xsi-ai.com/v1/url-safety-preflight` —
  0.004 USDC/call. URL safety preflight.
- `POST https://api.xsi-ai.com/v1/eu-vat-verify` — 0.002 USDC/call.
  EU VAT verification.
- `POST https://api.xsi-ai.com/v1/domain-rdap` — 0.002 USDC/call.
  Domain RDAP lookup.

Paused, not sold: Google Ads Transparency, ad-signals and the 5 BYOK
routes return HTTP 503. Do not send payment for them.

## Payment safety rules

- Never pay without an explicit user request for that check, a
  per-payment cap and a total budget approved by the user. The caps
  in the examples are illustrations, not authorization.
- Re-read the exact live HTTP 402 amount, network and payee before
  signing; if the quote differs from the price stated here, stop and
  report the difference instead of paying.
- Structurally invalid input is rejected free (HTTP 400) before
  payment, except malformed/DOCTYPE/non-invoice e-invoice XML in a
  valid envelope, which returns a charged rejected diagnostic
  (invalid envelope/oversize is free).
- Send an `Idempotency-Key` header: the same key with the same body
  within 24h re-reads the settled result with no second charge.
- Paid results carry a signed Ed25519 proof. Verification is free at
  `https://api.xsi-ai.com/v1/verify-proof` (JWKS:
  `https://api.xsi-ai.com/.well-known/jwks.json`).
- Never put a wallet private key in this repository, in MCP config
  files, or in chat/logs.
