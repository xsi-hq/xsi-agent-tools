# @xsi-ai/x402

Zero-dependency client for XSI-AI pay-per-call data tools for AI agents, settled in USDC on Base via the [x402](https://www.x402.org) protocol. No account or API key: POST a JSON payload, an unpaid call returns HTTP 402 with the exact amount (free quote; structurally invalid input is HTTP 400 before any charge, except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free)), then retry with payment headers from your own x402 stack. This package never holds keys and never signs payments — you inject a `pay` callback.

Prices verified live on 2026-12-20 (unpaid POST = HTTP 402 exact amount). Always re-read the live 402 before authorizing; `callTool` enforces a price cap (default: the listed price) and refuses to call `pay` above it.

| Tool | Route | Price (USDC/call) | Example payload |
|---|---|---|---|
| Company verify FR/EU by name — no SIREN needed (EU FSF + OFAC; UN unknown, not checked) | `POST https://api.xsi-ai.com/v1/company-verify-fr-eu` | 0.004 | `{"name":"DANONE"}` |
| Hacker News search/top with threaded comments (Markdown) | `POST https://api.xsi-ai.com/v1/actors/hacker-news-for-agents` | 0.005 | `{"input":{"source":"search","query":"x402","maxItems":5}}` |
| URL safety / phishing preflight (1–5 URLs) | `POST https://api.xsi-ai.com/v1/url-safety-preflight` | 0.004 | `{"urls":["http://github.com"]}` |
| EU VAT (VIES) check, 1–5 numbers per call | `POST https://api.xsi-ai.com/v1/eu-vat-verify` | 0.002 | `{"countryCode":"FR","vatNumber":"27552032534"}` |
| Domain RDAP lookup, 1–5 domains (registrar, expiry, DNSSEC) | `POST https://api.xsi-ai.com/v1/domain-rdap` | 0.002 | `{"domains":["example.com"]}` |
| Export QA batch (up to 100 records, 1–10 preset jobs, one settlement) | `POST https://api.xsi-ai.com/v1/export-qa-batch` | 0.015 | `{"jobs":[{"preset":"tool-crm-deal-pipeline-export-qa","records":[{...}]}]}` |
| Prompt-injection scan batch 20 (1–20 public HTTPS URLs) | `POST https://api.xsi-ai.com/v1/actors/prompt-injection-scanner-batch-20` | 0.015 | `{"input":{"urls":["https://example.com/"],"includeCleanedText":true}}` |
| URL safety batch 25 (1–25 URLs, one settlement) | `POST https://api.xsi-ai.com/v1/url-safety-batch-25` | 0.012 | `{"urls":["http://github.com"]}` |
| Supplier payment screen (EU) — One-call pre-payment supplier screen (EU), one settlement: required payment (IBAN format/length/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block; not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, UK/PEP sanctions, FR national freezes, invoice authenticity. | `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` | 0.059 | `{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606"},"company":{"name":"DANONE"},"vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}` |
| Supplier payment preflight — IBAN format/mod-97, duplicate vs buyer-supplied history (max 500, not stored), decision allow/review/block; format checks only: no bank or account-holder verification, decision is not a payment authorization | `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` | 0.05 | `{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606"}` |
| Product feed validator — up to 5,000 buyer-supplied items (2 MiB, detail capped); landing-page price/stock and channel approval are not checked, a ready score is not channel approval, fixes are proposals and prices are never auto-changed | `POST https://api.xsi-ai.com/v1/product-feed-validator` | 0.09 | `{"items":[{"id":"sku-001","title":"Example product","price":49.99,"currency":"EUR","availability":"in_stock","condition":"new","link":"https://example.com/products/sku-001","image_link":"https://example.com/images/sku-001.jpg","gtin":"4006381333931","brand":"ExampleBrand","shipping":"5.99 EUR","returns":"30 days"}]}` |
| Token safety (Base) — contract facts for one address: not a trading signal, no safety guarantee | `POST https://api.xsi-ai.com/v1/token-safety-base` | 0.02 | `{"address":"0x0000000000000000000000000000000000000001"}` |
| E-invoice diagnostic (beta, 59-rule subset) — not official Peppol/KoSIT validation; malformed XML may be billable per `GET /v1/refunds` | `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` | 0.02 | `{"xml":"<complete UBL Invoice example in TOOLS>","profile":"auto"}` |

Paused, not sold (HTTP 503, do not send payment): Google Ads Transparency, ad-signals and the 5 BYOK routes. KYB is not offered.

## Install

```bash
npm install @xsi-ai/x402
# or, on JSR:
npx jsr add @xsi-ai/x402
```

Node 18+ (global `fetch`), Deno and Bun compatible. Zero dependencies, ESM, bundled TypeScript types.

## Free quote (no payment)

```js
import { quote } from "@xsi-ai/x402";

const { status, quote: q } = await quote("company_verify_fr_eu", { name: "DANONE" });
// status === 402, q.amount === "4000" (0.004 USDC), q.network === "eip155:8453"
```

## Paid call (inject your x402 signer)

```js
import { callTool } from "@xsi-ai/x402";

const { status, body } = await callTool(
  "domain_rdap",
  { domains: ["example.com"] },
  {
    maxPriceUsdc: 0.002, // cap; defaults to the listed price
    pay: async (quote, raw402) => {
      // Sign with your x402 client stack (e.g. @x402/fetch + viem) using
      // quote.amount / quote.asset / quote.payTo / quote.network,
      // return the payment headers for the single retry.
      return { "PAYMENT-SIGNATURE": await signExactEvm(quote, raw402) };
    },
  },
);
```

Every call sends an `Idempotency-Key` (auto-generated UUID, or pass your own); the paid retry reuses the same key, and the same key + same body within 24h replays the settled result without a second charge. Signed Ed25519 proof on responses, verify free: `POST https://api.xsi-ai.com/v1/verify-proof` (JWKS https://api.xsi-ai.com/.well-known/jwks.json).

Runnable paid examples with `@x402/fetch`: https://github.com/xsi-hq/xsi-agent-tools/tree/main/examples
Catalog: https://xsi-ai.com/llms.txt · MCP discovery (free): `https://api.xsi-ai.com/mcp`

MIT © 2026 XSI-AI
