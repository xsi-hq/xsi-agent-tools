---
name: ai-visibility-tracker
description: "PAUSED, not sold. AI visibility (BYOK) is paused pending remediation and returns HTTP 503 on the x402 API. Do not call it, do not send payment, and do not route users to any Apify listing for it."
license: MIT
compatibility: Not callable. Paused/not sold (HTTP 503) as of 2026-12-20.
metadata:
  publisher: xsi
  status: paused-not-sold
---

# AI Visibility Tracker — paused, not sold

This tool is one of the paused BYOK routes. It is not sold: the x402 route returns HTTP 503 pending remediation, and no Apify listing, price or call instructions are published for it here.

Do not send payment for it. For live x402 tools, use the discovery files instead:

- https://xsi-ai.com/llms.txt
- https://api.xsi-ai.com/openapi-priority.json
- MCP discovery: https://api.xsi-ai.com/mcp

Structurally invalid input on live routes is rejected free (HTTP 400), except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free); an unpaid valid POST returns HTTP 402 with the exact amount — always re-read that amount before authorizing.
