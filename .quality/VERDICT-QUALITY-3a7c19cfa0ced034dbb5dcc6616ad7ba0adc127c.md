# VERDICT-QUALITY

- content_sha: 3a7c19cfa0ced034dbb5dcc6616ad7ba0adc127c
- ticket: revenu-claude-plugin-higher-ticket-2026-12-21-0350
- verdict: PASS

Claude Code marketplace + MCP-only plugin (no bundled skills, so paused
rights/BYOK skills are not loaded): .claude-plugin/marketplace.json
(name xsi-ai, owner XSI-AI, one entry source ./plugins/xsi-ai),
plugins/xsi-ai/.claude-plugin/plugin.json (name xsi-ai matching the entry,
version 1.5.1 aligned with server.json, MIT license from the repository
LICENSE, documented fields only), plugins/xsi-ai/.mcp.json (xsi-ai-x402,
type http, https://api.xsi-ai.com/mcp) and plugins/xsi-ai/README.md
(install commands verified against code.claude.com docs, read-only MCP
discovery scope 9 priority + 5 featured, estimate_xsi_cost, four
higher-ticket routes with exact prices, POST paths and full limits, links
to the existing repository skills). JSON validated locally; claude CLI is
not installed in this environment, so `claude plugin validate` was not run
and is not simulated. Live free probes 2026-12-21: healthz v0.24.106,
830 = 75 + 755; unpaid official examples returned HTTP 402 with exact
amounts 50000/90000/20000/20000 on Base eip155:8453 to the canonical payTo;
POST {} returned HTTP 400 x4; MCP estimate_xsi_cost returned the same four
exact prices. No payment signed, no spend, no new product/price/API change.
Limits stated everywhere: supplier format/mod-97 only, no bank or
account-holder verification, decision is not a payment authorization; feed
ready is not channel approval, landing-page agreement not checked, fixes are
proposals; token facts only, not a trading signal or safety guarantee;
e-invoice beta 59-rule subset, not full EN 16931/XRechnung/Peppol/Factur-X
validation, malformed/DOCTYPE/non-invoice XML in a valid envelope returns a
charged rejected diagnostic, invalid envelope/oversize is rejected free.
Paused routes return 503 and are not sold. No comparative, premium or
profitability claim. Content SHA computed by reconstructing the main tree
(9ff8920) from the GitHub API (reconstruction matched the commit tree SHA),
removing .quality/ and adding the four files above.
