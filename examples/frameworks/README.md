# XSI-AI tools for agent frameworks (x402, pay per call)

Drop-in tools for agent frameworks. Payment uses a dedicated low-balance
Base wallet you control (server-side only, never a browser bundle).
No account and no API key: the agent pays per call in
USDC on Base (eip155:8453) through [x402](https://x402.org), with a
per-tool spend cap equal to the exact listed price ($0.004-$0.09) in
these examples. Structurally invalid input returns HTTP 400 free
before any payment, except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free). Re-read the live 402 amount before paying.

| Tool | Price | What it does |
|---|---|---|
| company-verify by name | $0.004 | Verify a French/EU company by name (no SIREN needed) or SIREN/LEI + EU FSF/OFAC sanctions screen. UN list = unknown/not checked. |
| url-safety-batch-25 | $0.012 | URL safety preflight, 1-25 URLs, one settlement |
| prompt-injection-batch-20 | $0.015 | Scan 1-20 public HTTPS URLs for prompt injection before ingesting |
| export-qa-batch | $0.015 | QA up to 100 export records total, 1-10 preset jobs, one call; more than 100 records total is rejected locally before any quote or payment |
| invoice-to-pay-dossier-eu | $0.09 | Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. |
| supplier-payment-screen-eu | $0.059 | One-call pre-payment screen: required payment + company, optional vat/domains/urls; advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity |
| supplier-payment-preflight | $0.009 | Preflight one buyer-supplied supplier invoice: IBAN format/length/mod-97, optional RF checksum, duplicate fingerprint vs buyer-supplied history (max 500, not stored), amount anomaly, due-date age; allow/review/block. Format checks only: no bank or account-holder verification, and the decision is not a payment authorization; allow only with expected_iban match or clean history; IBAN never re-emitted in full |
| product-feed-validator | $0.03 | Validate 1-5,000 buyer-supplied JSON product-feed items (2 MiB input, detail capped): duplicate/missing ids, title/description (description required), price/sale_price + dates, strict ISO 4217 currency, availability/condition, HTTPS links, strict GTIN, brand/identifiers, shipping/returns; errors/warnings with suggestions. JSON only, no feed_text/feed_url; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator, fixes are proposals and prices are never auto-changed |
| token-safety-base | $0.005 | Base token contract facts for one address. Facts only: not a trading signal, no safety guarantee |
| einvoice-diagnostic | $0.02 | Beta e-invoice diagnostic (64-rule (incl. BT-151) subset), one UBL XML document. Not official Peppol/KoSIT validation; malformed XML may be billable per `GET /v1/refunds` |

Tier 1 facade: https://api.xsi-ai.com/llms.txt — full catalog
(832 routes = 77 products + 755 export-QA presets): https://api.xsi-ai.com/?full=1

## Adapters

- `agentkit-xsi.ts` — Coinbase AgentKit action provider (9 actions;
  `xsiActionProvider({ payFetch })` to inject your own payment fetch)
  (`npm install @coinbase/agentkit@0.10.4 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76`)
- `vercel-ai-sdk-xsi.ts` — Vercel AI SDK `tool()` set (9 tools;
  `xsiTools({ payFetch })` to inject your own payment fetch)
  (`npm install ai@7.1.15 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76`)
- `mastra-xsi.ts` — Mastra `createTool` set (9 tools via
  `createXsiMastraTools()`, or `createXsiMastraTools({ payFetch })` to
  inject your own payment fetch; named `xsi*` exports are the defaults)
  (`npm install @mastra/core@1.91.0 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76`)
- `elizaos-xsi.ts` — ElizaOS plugin (requires Node.js >= 24, per
  `@elizaos/core@2.0.5` engines; `xsiElizaPlugin`, 7 actions incl.
  invoice-to-pay-dossier-eu, supplier-payment-screen-eu, supplier-payment-preflight and product-feed-validator;
  `createXsiElizaPlugin({ payFetch })` to inject your own payment fetch)
  (`npm install @elizaos/core@2.0.5 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@4.6.7`)
- `openai-agents-xsi.ts` — OpenAI Agents SDK `tool()` set (7 tools incl.
  invoice-to-pay-dossier-eu, supplier-payment-screen-eu, supplier-payment-preflight and product-feed-validator;
  `xsiOpenAiTools()`, or `xsiOpenAiTools({ payFetch })` to inject your own
  payment fetch)
  (`npm install @openai/agents@0.24.0 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@4.6.7`)
- `xsi-core.mjs` — shared core: tool definitions, free `quoteTool()`,
  paid `callTool()` with `Idempotency-Key` (same key + same body within
  24h re-reads a settled result, no second charge)

Set `EVM_PRIVATE_KEY` to a dedicated low-balance Base wallet holding a
little USDC, server-side only. Safety rails in `xsi-core.mjs`: free quote
asserted before paying (exact amount, Base USDC asset, exact payTo),
per-tool cap equal to the exact listed price (one cached payment fetch
per price, so the $0.09 cap never over-authorizes a $0.004 call),
export-QA local cap (100 records total max across 1-10 jobs, enforced
in every adapter's zod schema and again in the shared core
before the free quote, so oversize batches are never quoted or paid),
aggregate budget `XSI_MAX_TOTAL_USD` (default $1 per process, reset on
restart, not shared across processes; charged before the paid call, so
failures and idempotent replays also count, conservatively), and an
`Idempotency-Key` returned
on every call (reuse it with the same body within 24h to re-read a
settled result, no second charge). An injected `payFetch` is closed
over, never part of any tool schema, and must carry its own spend cap
(cap it at the exact price of the most expensive tool it serves — $0.09
for these adapters — or tighter per tool; the free quote is asserted
exact before it is invoked, but the payment fetch re-quotes internally,
quote-to-payment TOCTOU, so its own cap is the last line of defence).
The facilitator submits the settlement, so
the wallet needs USDC but no ETH for gas. AgentKit, Vercel AI SDK and
Mastra expose all 9 tools; ElizaOS and OpenAI Agents SDK expose 7
(company, URL batch, prompt-injection batch, export-QA,
invoice-to-pay-dossier-eu, supplier-payment-screen-eu, supplier-payment-preflight, product-feed-validator; token-safety and
einvoice-diagnostic are not in those two adapters yet).

Notes before you wire this into a real agent:

- **zod major versions differ per adapter**: AgentKit / Vercel AI SDK /
  Mastra pin `zod@3.25.76`, ElizaOS / OpenAI Agents pin `zod@4.6.7`. One
  project cannot install all five adapters against a single zod; pick the
  adapters for your framework, or isolate them in separate packages.
- **Budget is per process**: see `XSI_MAX_TOTAL_USD` above. For a hard
  fleet-wide cap, enforce it in your own payment fetch / wallet policy.

## Verify before you pay (free)

```bash
node verify-quotes.mjs
# PASS companyVerifyByName status=402 amount=4000 expected=4000 network=eip155:8453
# PASS companyVerifyByName invalid-input status=400 expected=400 (free)
# ... (9 tools x quote + invalid-input)
```
