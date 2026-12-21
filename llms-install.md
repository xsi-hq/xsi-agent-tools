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

Catalogue: 831 routes = 76 distinct products + 755 preset configurations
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

- `POST /v1/supplier-payment-screen-eu` — $0.059/call (402 amount 59000).
  One-call pre-payment supplier screen (EU) for 1 supplier invoice, one settlement: required payment (IBAN format/length/mod-97, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block; not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, UK/PEP sanctions, FR national freezes, invoice authenticity.
- `POST /v1/supplier-payment-preflight` — $0.05/call (402 amount 50000).
  IBAN format/length/mod-97 and related format checks only: no bank or
  account-holder verification. The allow/review/block decision is not a
  payment authorization.
- `POST /v1/product-feed-validator` — $0.09/call (402 amount 90000).
  Validates buyer-supplied feed items; a ready verdict is not channel
  approval, landing-page agreement is not checked, and prices are never
  auto-changed (fixes are proposals).
- `POST /v1/token-safety-base` — $0.02/call (402 amount 20000).
  On-chain facts only: no trading signal, no safety guarantee;
  honeypot/liquidity/holder behaviour is not measured.
- `POST /v1/einvoice-diagnostic` — $0.02/call (402 amount 20000), beta.
  59-rule subset, not official Peppol/KoSIT/EN 16931/XRechnung/Factur-X
  validation. Malformed/DOCTYPE/non-invoice XML in a valid envelope is a
  charged rejected diagnostic; invalid envelope/oversize is free (400).

## 4. Paused, not sold

Google Ads Transparency, ad-signals and the 5 BYOK routes return HTTP 503
and are not sold. Do not send payment for them.

Support: bilal@xsi-ai.com · Website: https://xsi-ai.com/
