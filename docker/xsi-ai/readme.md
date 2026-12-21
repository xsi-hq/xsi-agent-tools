Docs: https://xsi-ai.com/llms.txt

# XSI-AI x402 tools

Remote MCP discovery for XSI-AI pay-per-call APIs: https://api.xsi-ai.com/mcp
(read-only free tools: `list_xsi_tools`, `estimate_xsi_cost`; no account or API key).
`list_xsi_tools` covers priority + featured routes only (supplier-payment-screen-eu
is priority); supplier-payment-preflight and product-feed-validator are not listed there; `estimate_xsi_cost` accepts any purchasable route ID.

Documentation: https://xsi-ai.com/llms.txt and https://api.xsi-ai.com/openapi-priority.json

Paid execution is a POST to the product route on `api.xsi-ai.com`, settled in
USDC on Base via x402; an unpaid call returns HTTP 402 with the exact
requirements. A client x402 implementation and a Base USDC wallet are required
to pay; always re-read the live 402 before paying.

Higher-ticket routes (USDC per call, verified live 2026-12-21):

- `POST /v1/supplier-payment-screen-eu` — $0.059. One-call pre-payment supplier screen (EU) for 1 supplier invoice, one settlement: required payment (IBAN format/length/mod-97, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block; not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, UK/PEP sanctions, FR national freezes, invoice authenticity.
- `POST /v1/supplier-payment-preflight` — $0.05. IBAN format/mod-97 and consistency
  checks only; no bank or account-holder verification; the decision is not a
  payment authorization; buyer-supplied history may be incomplete.
- `POST /v1/product-feed-validator` — $0.09. Feed readiness checks; "ready" is not
  channel, marketplace or landing-page approval; buyer-supplied feed only,
  fixes are proposals.
- `POST /v1/token-safety-base` — $0.02. On-chain contract facts only; no trading
  signal, no safety guarantee.
- `POST /v1/einvoice-diagnostic` (beta) — $0.02. 59-rule UBL/CII diagnostic; not
  official Peppol, KoSIT, EN 16931, XRechnung or Factur-X validation.

Featured: `POST /v1/company-verify-fr-eu` — company verification by name, no SIREN needed — $0.004.

Structurally invalid input is rejected free (HTTP 400) before payment, except
malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns
a charged rejected diagnostic; an invalid envelope or oversize payload is
rejected free. Paused routes (Google Ads source-rights review and 5 BYOK
routes) return HTTP 503 and are not sold.

Catalogue: 831 routes = 76 products + 755 export-QA preset configurations.
