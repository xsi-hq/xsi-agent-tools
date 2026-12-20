# XSI-AI tools for agent frameworks (x402, pay per call)

Drop-in tools for agent frameworks. Payment uses a dedicated low-balance
Base wallet you control (server-side only, never a browser bundle).
No account and no API key: the agent pays per call in
USDC on Base (eip155:8453) through [x402](https://x402.org), capped at
$0.02 per call in these examples. Invalid input returns HTTP 400 free,
before any payment. Re-read the live 402 amount before paying.

| Tool | Price | What it does |
|---|---|---|
| company-verify by name | $0.004 | Verify a French/EU company by name (no SIREN needed) or SIREN/LEI + EU FSF/OFAC sanctions screen. UN list = unknown/not checked. |
| url-safety-batch-25 | $0.012 | URL safety preflight, 1-25 URLs, one settlement |
| prompt-injection-batch-20 | $0.015 | Scan 1-20 public HTTPS URLs for prompt injection before ingesting |
| export-qa-batch | $0.015 | QA up to 100 export records, 1-10 preset jobs, one call |

Tier 1 facade: https://api.xsi-ai.com/llms.txt — full catalog
(830 routes = 75 products + 755 export-QA presets): https://api.xsi-ai.com/?full=1

## Adapters

- `agentkit-xsi.ts` — Coinbase AgentKit action provider
  (`npm install @coinbase/agentkit@0.10.4 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76`)
- `vercel-ai-sdk-xsi.ts` — Vercel AI SDK `tool()` set
  (`npm install ai@7.1.15 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76`)
- `mastra-xsi.ts` — Mastra `createTool` set
  (`npm install @mastra/core@1.91.0 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76`)
- `elizaos-xsi.ts` — ElizaOS plugin (`xsiElizaPlugin`, 4 actions;
  `createXsiElizaPlugin({ payFetch })` to inject your own payment fetch)
  (`npm install @elizaos/core@2.0.5 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@4.6.7`)
- `openai-agents-xsi.ts` — OpenAI Agents SDK `tool()` set
  (`xsiOpenAiTools()`, or `xsiOpenAiTools({ payFetch })` to inject your own
  payment fetch)
  (`npm install @openai/agents@0.24.0 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@4.6.7`)
- `xsi-core.mjs` — shared core: tool definitions, free `quoteTool()`,
  paid `callTool()` with `Idempotency-Key` (same key + same body within
  24h re-reads a settled result, no second charge)

Set `EVM_PRIVATE_KEY` to a dedicated low-balance Base wallet holding a
little USDC, server-side only. Safety rails in `xsi-core.mjs`: free quote
asserted before paying (exact amount, Base USDC asset, exact payTo),
per-call cap $0.02, aggregate budget `XSI_MAX_TOTAL_USD` (default $1 per
process), and an `Idempotency-Key` returned on every call (reuse it with
the same body within 24h to re-read a settled result, no second charge).
The facilitator submits the settlement, so the wallet needs USDC but no
ETH for gas. All four tools are exposed by every adapter.

## Verify before you pay (free)

```bash
node verify-quotes.mjs
# PASS companyVerifyByName status=402 amount=4000 expected=4000 network=eip155:8453
# PASS companyVerifyByName invalid-input status=400 expected=400 (free)
# ... (4 tools x quote + invalid-input)
```
