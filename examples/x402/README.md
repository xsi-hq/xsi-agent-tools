# XSI x402 tools — copy-paste integration

Featured 5 + URL safety batch 25: six pay-per-call data tools for AI agents, settled in USDC on Base via the
[x402](https://www.x402.org) protocol. No account or API key needed, pay per call only:
POST a JSON payload, an unpaid call returns HTTP 402 with the exact amount,
retry with your x402 payment headers. Invalid input is rejected free (400)
before any charge. Prices below verified live on 2026-12-20 (unpaid POST = HTTP 402 exact amount). Paused, not sold (HTTP 503, do not send payment): Google Ads Transparency, ad-signals and the 5 BYOK routes.

| Tool | Route | Price (USDC/call) | Example payload |
|---|---|---|---|
| Company verify FR/EU by name — no SIREN needed (EU FSF + OFAC; UN unknown, not checked) | `POST https://api.xsi-ai.com/v1/company-verify-fr-eu` | 0.004 | `{"name":"DANONE"}` |
| Hacker News search/top with threaded comments (Markdown) | `POST https://api.xsi-ai.com/v1/actors/hacker-news-for-agents` | 0.005 | `{"input":{"source":"search","query":"x402","maxItems":5}}` |
| URL safety / phishing preflight (1–5 URLs) | `POST https://api.xsi-ai.com/v1/url-safety-preflight` | 0.004 | `{"urls":["http://github.com"]}` |
| URL safety batch 25 (1–25 URLs, one settlement) | `POST https://api.xsi-ai.com/v1/url-safety-batch-25` | 0.012 | `{"urls":["http://github.com"]}` |
| EU VAT (VIES) check, 1–5 numbers per call | `POST https://api.xsi-ai.com/v1/eu-vat-verify` | 0.002 | `{"countryCode":"FR","vatNumber":"27552032534"}` |
| Domain RDAP lookup, 1–5 domains (registrar, expiry, DNSSEC) | `POST https://api.xsi-ai.com/v1/domain-rdap` | 0.002 | `{"domains":["example.com"]}` |

## Try it unpaid (free, shows the exact 402)

```bash
curl -i -X POST https://api.xsi-ai.com/v1/domain-rdap \
  -H 'Content-Type: application/json' -d '{"domains":["example.com"]}'
# HTTP 402, accepts[0].amount = "2000" (0.002 USDC on Base)
```

## Python (no dependencies)

[`xsi_tools.py`](xsi_tools.py) is a framework-agnostic core. It does not sign
payments: inject a `pay` callable from your x402 client stack (it receives the
402 payload and returns headers for one retry), or handle the 402 yourself.

```python
from xsi_tools import call_tool, TOOLS

status, body = call_tool("domain_rdap", {"domains": ["example.com"]})
# status == 402 unpaid; pass pay=... to settle and retry automatically
```

## JavaScript / TypeScript (no dependencies, Node 18+)

[`xsi-tools.mjs`](xsi-tools.mjs) — same six tools, global `fetch`, inject a
`pay` callback from your x402 client stack or handle the 402 yourself:

```js
import { callTool, TOOLS } from "./xsi-tools.mjs";
const { status, body } = await callTool("company_verify_fr_eu", { name: "DANONE" });
// status == 402 unpaid (amount "4000" = 0.004 USDC); pass { pay } to settle + retry
```

Offline tests: `node --test examples/x402/test_xsi_tools.mjs` (3/3).
Verified live unpaid 2026-12-20: 6/6 exact 402 amounts, invalid input 400 free.

## LangChain

[`adapters.py`](adapters.py) — tested 2026-12-15 with `langchain-core` 1.9.5
(6 tools created; unpaid call returned the live 402 payload).

```python
from adapters import langchain_tools
tools = langchain_tools(pay=my_x402_pay_callable)  # or pay=None to surface 402s
```

## MCP discovery (read-only, free)

Remote MCP server `https://api.xsi-ai.com/mcp` (streamable HTTP) exposes
`list_xsi_tools` and `estimate_xsi_cost` for discovery and price estimation.
Execution stays a POST x402 call on the product route above.

Cursor (`~/.cursor/mcp.json`):

```json
{"mcpServers": {"xsi-x402": {"url": "https://api.xsi-ai.com/mcp"}}}
```

VS Code (`.vscode/mcp.json`):

```json
{"servers": {"xsi-x402": {"type": "http", "url": "https://api.xsi-ai.com/mcp"}}}
```

## Repeat calls

Every response is designed for the next call: batch inputs (1–5 items on
VAT/RDAP/URL-safety at the same per-call price), `relatedCalls`/`nextInput`
hints in payloads, and stable routes/prices — poll `list_xsi_tools` or the
402 amount to detect any change before paying. Errors and invalid input are
never charged.

Catalog: https://xsi-ai.com/llms.txt · OpenAPI priority (14 tools): https://api.xsi-ai.com/openapi-priority.json · Signed Ed25519 proof, verify free: `POST https://api.xsi-ai.com/v1/verify-proof` (JWKS https://api.xsi-ai.com/.well-known/jwks.json). Send an `Idempotency-Key` on the paid call; same key + same body within 24h replays the settled result without a second charge.
