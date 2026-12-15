# XSI x402 tools — copy-paste integration

Six pay-per-call data tools for AI agents, settled in USDC on Base via the
[x402](https://www.x402.org) protocol. No account or API key needed, pay per call only:
POST a JSON payload, an unpaid call returns HTTP 402 with the exact amount,
retry with your x402 payment headers. Invalid input is rejected free (400)
before any charge. Prices below verified live on 2026-12-15.

| Tool | Route | Price (USDC/call) | Example payload |
|---|---|---|---|
| Google Ads Transparency (competitor ads, up to 10, up to 3 regions) | `POST https://api.getxsi-ai.com/v1/actors/google-ads-transparency` | 0.005 | `{"input":{"domain":"nike.com","regions":["US"],"maxAdsPerQuery":10}}` |
| Company verify FR/EU + EU/UN/OFAC sanctions screening | `POST https://api.getxsi-ai.com/v1/company-verify-fr-eu` | 0.004 | `{"siren":"552032534"}` |
| Hacker News search/top with threaded comments (Markdown) | `POST https://api.getxsi-ai.com/v1/actors/hacker-news-for-agents` | 0.005 | `{"input":{"source":"search","query":"x402","maxItems":5}}` |
| URL safety / phishing preflight (1–5 URLs) | `POST https://api.getxsi-ai.com/v1/url-safety-preflight` | 0.004 | `{"urls":["http://github.com"]}` |
| EU VAT (VIES) check, 1–5 numbers per call | `POST https://api.getxsi-ai.com/v1/eu-vat-verify` | 0.002 | `{"countryCode":"FR","vatNumber":"27552032534"}` |
| Domain RDAP lookup, 1–5 domains (registrar, expiry, DNSSEC) | `POST https://api.getxsi-ai.com/v1/domain-rdap` | 0.002 | `{"domain":"example.com"}` |

## Try it unpaid (free, shows the exact 402)

```bash
curl -i -X POST https://api.getxsi-ai.com/v1/domain-rdap \
  -H 'Content-Type: application/json' -d '{"domain":"example.com"}'
# HTTP 402, accepts[0].amount = "2000" (0.002 USDC on Base)
```

## Python (no dependencies)

[`xsi_tools.py`](xsi_tools.py) is a framework-agnostic core. It does not sign
payments: inject a `pay` callable from your x402 client stack (it receives the
402 payload and returns headers for one retry), or handle the 402 yourself.

```python
from xsi_tools import call_tool, TOOLS

status, body = call_tool("domain_rdap", {"domain": "example.com"})
# status == 402 unpaid; pass pay=... to settle and retry automatically
```

## LangChain

[`adapters.py`](adapters.py) — tested 2026-12-15 with `langchain-core` 1.9.5
(6 tools created; unpaid call returned the live 402 payload).

```python
from adapters import langchain_tools
tools = langchain_tools(pay=my_x402_pay_callable)  # or pay=None to surface 402s
```

## MCP discovery (read-only, free)

Remote MCP server `https://api.getxsi-ai.com/mcp` (streamable HTTP) exposes
`list_xsi_tools` and `estimate_xsi_cost` for discovery and price estimation.
Execution stays a POST x402 call on the product route above.

Cursor (`~/.cursor/mcp.json`):

```json
{"mcpServers": {"xsi-x402": {"url": "https://api.getxsi-ai.com/mcp"}}}
```

VS Code (`.vscode/mcp.json`):

```json
{"servers": {"xsi-x402": {"type": "http", "url": "https://api.getxsi-ai.com/mcp"}}}
```

## Repeat calls

Every response is designed for the next call: batch inputs (1–5 items on
VAT/RDAP/URL-safety at the same per-call price), `relatedCalls`/`nextInput`
hints in payloads, and stable routes/prices — poll `list_xsi_tools` or the
402 amount to detect any change before paying. Errors and invalid input are
never charged.

Catalog: https://api.getxsi-ai.com/llms.txt · OpenAPI (featured, light): https://api.getxsi-ai.com/openapi-featured.json
