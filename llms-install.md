# Install XSI-AI x402 discovery in Cline (remote MCP, no local server)

This repository documents a **remote** MCP server. There is nothing to build,
clone or run locally, and no account or API key is needed for discovery.

## 1. Add the remote MCP server

In Cline's MCP settings (`cline_mcp_settings.json`), add:

```json
{
  "mcpServers": {
    "xsi-ai-x402": {
      "url": "https://api.xsi-ai.com/mcp",
      "disabled": false,
      "autoApprove": ["list_xsi_tools", "estimate_xsi_cost"]
    }
  }
}
```

If your Cline version asks for a transport type for a remote URL, choose
streamable HTTP. Do not add any API key, token or environment variable:
discovery and price estimation are free and read-only.

## 2. Verify the installation (free, no payment)

Ask Cline to call `list_xsi_tools`, then `estimate_xsi_cost` for one tool.
Expected: the priority + featured XSI pay-per-call tools with x402 prices in
USDC on Base, product routes and examples. The MCP server itself performs no
runs and no payments; it only lists tools and estimates cost.

Catalogue: 832 routes = 77 distinct products + 755 preset configurations
(presets are not distinct products). Discovery: https://xsi-ai.com/llms.txt
and https://api.xsi-ai.com/openapi-priority.json

## 3. Executing a paid tool (x402, outside MCP)

Execution is a POST to the product route on `https://api.xsi-ai.com`.
An unpaid valid POST returns HTTP 402 with the exact amount in USDC on Base
(network `eip155:8453`); retry with an x402 payment only after checking that
amount against your own cap. Structurally invalid input is rejected free
with HTTP 400 before payment, except malformed/DOCTYPE/non-invoice
e-invoice XML inside a valid envelope, which returns a charged rejected
diagnostic (invalid envelope/oversize is free, HTTP 400).

Higher-ticket routes (prices re-read from the live HTTP 402 before paying):

- `POST /v1/invoice-to-pay-dossier-eu` — $0.09/call (402 amount 90000), PRIORITY #1.
  Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.
  Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.
- `POST /v1/supplier-payment-screen-eu` — $0.059/call (402 amount 59000).
  One-call pre-payment supplier screen (EU) for 1 supplier invoice, one settlement: required payment (IBAN format/length/mod-97, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity.
- `POST /v1/supplier-payment-preflight` — $0.009/call (402 amount 9000).
  IBAN format/length/mod-97 and related format checks only: no bank or
  account-holder verification. The allow/review/block decision is not a
  payment authorization.
- `POST /v1/product-feed-validator` — $0.03/call (402 amount 30000), up to 5000 JSON items (2 MiB), description required, strict ISO 4217 currency; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator.
  Validates buyer-supplied feed items; a ready verdict is not channel
  approval, landing-page agreement is not checked, and prices are never
  auto-changed (fixes are proposals).
- `POST /v1/token-safety-base` — $0.006/call (402 amount 6000).
  Base token contract facts only (honeypot not simulated):
  pinned-block bytecode + implementation hashes, ERC-20 metadata
  + interface, proxy/admin/pendingOwner/paused/owner facts,
  PUSH4 selector presence, verdict with completeness. Not a
  trading signal or safety guarantee;
  honeypot/liquidity/holders/source not measured; public RPC,
  no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA);
  failed RPC execution not settled; Ed25519 proof, replay.
- `POST /v1/einvoice-diagnostic` — $0.02/call (402 amount 20000), beta.
  64-rule (incl. BT-151) subset, not official Peppol/KoSIT/EN 16931/XRechnung/Factur-X
  validation. Malformed/DOCTYPE/non-invoice XML in a valid envelope is a
  charged rejected diagnostic; invalid envelope/oversize is free (400).

## 4. Paused, not sold

Google Ads Transparency, ad-signals and the 5 BYOK routes return HTTP 503
and are not sold. Do not send payment for them.

Support: bilal@xsi-ai.com · Website: https://xsi-ai.com/
