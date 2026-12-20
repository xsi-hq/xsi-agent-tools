# @xsi-ai/x402

Zero-dependency client for XSI-AI pay-per-call data tools for AI agents, settled in USDC on Base via the [x402](https://www.x402.org) protocol. No account or API key: POST a JSON payload, an unpaid call returns HTTP 402 with the exact amount (free quote; invalid input is HTTP 400 before any charge), then retry with payment headers from your own x402 stack. This package never holds keys and never signs payments — you inject a `pay` callback.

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
