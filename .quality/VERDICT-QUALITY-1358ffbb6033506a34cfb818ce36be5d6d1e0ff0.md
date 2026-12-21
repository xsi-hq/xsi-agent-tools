# VERDICT-QUALITY

- content_sha: 1358ffbb6033506a34cfb818ce36be5d6d1e0ff0
- verdict: PASS
- scope: README.md, AGENTS.md, llms.txt, server.json, .well-known/mcp.json — MCP 8 read-only tools (list_xsi_tools group=all total 77 returned 77 page/cursor; family tools compliance 13/security 11/agents 20/content 14/enrichment 19 = 77; presets tool; estimate_xsi_cost) and OpenAPI index + per-group specs (compliance/security/agents/content/enrichment/presets/featured/priority/all, HTTP 200 live 2026-12-21, index 45,174 bytes at verification).
- prices: unchanged; higher-ticket and featured prices re-read live 2026-12-21 in the OpenAPI x-payment-info (invoice 0.09, screen 0.059, preflight 0.009, feed 0.03, token 0.005, einvoice 0.02; featured 0.004/0.005/0.004/0.002/0.002 USDC/call).
- paused: Google Ads Transparency, ad-signals and 5 BYOK routes remain stated paused/not sold (503).
- checks: no "exactly two tools" claim remains in the five files; server.json parses as JSON and is byte-identical to .well-known/mcp.json; catalogue stays 832 routes = 77 products + 755 presets.
