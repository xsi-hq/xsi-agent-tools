# xsi-ai-x402 (Python)

Zero-dependency Python client for XSI-AI pay-per-call data tools for AI agents, settled in USDC on Base via the [x402](https://www.x402.org) protocol. No account or API key: POST a JSON payload, an unpaid call returns HTTP 402 with the exact amount (free quote; invalid input is HTTP 400 before any charge), then retry with payment headers from your own x402 stack. This package never holds keys and never signs payments — you inject a `pay` callback.

Prices verified live on 2026-12-20 (unpaid POST = HTTP 402 exact amount). Always re-read the live 402 before authorizing; `call_tool` enforces a price cap (default: the listed price) and refuses to call `pay` above it.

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
pip install xsi-ai-x402
```

Python 3.9+, standard library only.

## Free quote (no payment)

```python
from xsi_ai_x402 import quote

result = quote("company_verify_fr_eu", {"name": "DANONE"})
# result.status == 402, result.quote.amount == "4000" (0.004 USDC),
# result.quote.network == "eip155:8453"
```

## Paid call (inject your x402 signer)

```python
from xsi_ai_x402 import call_tool

def pay(quote, raw_402):
    # Sign with your x402 client stack using quote.amount / quote.asset /
    # quote.pay_to / quote.network, return payment headers for one retry.
    return {"PAYMENT-SIGNATURE": sign_exact_evm(quote, raw_402)}

result = call_tool(
    "domain_rdap",
    {"domains": ["example.com"]},
    pay=pay,
    max_price_usdc=0.002,  # cap; defaults to the listed price
)
```

Every call sends an `Idempotency-Key` (auto-generated UUID, or pass your own); the paid retry reuses the same key, and the same key + same body within 24h replays the settled result without a second charge. Signed Ed25519 proof on responses, verify free: `POST https://api.xsi-ai.com/v1/verify-proof` (JWKS https://api.xsi-ai.com/.well-known/jwks.json).

Framework examples (optional; install the framework yourself — none is a
dependency of this package). Each wraps `call_tool`, takes an injectable
`pay` callback, and without one returns the free HTTP 402 quote:

- LangChain: [examples/langchain_tool.py](examples/langchain_tool.py)
- CrewAI: [examples/crewai_tool.py](examples/crewai_tool.py) — `BaseTool` subclasses with a pydantic `args_schema`
- AutoGen: [examples/autogen_tool.py](examples/autogen_tool.py) — `autogen_core.tools.FunctionTool` over typed functions

All three expose company verify FR/EU by name (0.004 USDC, no SIREN needed;
EU FSF + OFAC, UN unknown/not checked) and URL safety batch 25 (0.012 USDC).

Catalog: https://xsi-ai.com/llms.txt · MCP discovery (free): `https://api.xsi-ai.com/mcp` · JS client: `@xsi-ai/x402` in `packages/x402-client`

MIT © 2026 XSI-AI
