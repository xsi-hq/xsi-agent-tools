# VERDICT-QUALITY

- content_sha: e3fbacdb6adc5e8027bb72f68d645c7abdc78d3a
- ticket: revenu-codex-plugin-higher-ticket-2026-12-21-0355
- verdict: PASS

Codex MCP-only plugin reusing plugins/xsi-ai/ (no bundled skills and no
skills field, so paused rights/BYOK skills are not loaded):
.agents/plugins/marketplace.json (repo-scoped marketplace xsi-ai, one entry
source local path ./plugins/xsi-ai, policy AVAILABLE/ON_INSTALL, category
Developer Tools), plugins/xsi-ai/.codex-plugin/plugin.json (name xsi-ai,
version 1.5.1 aligned with server.json, MIT license from the repository
LICENSE, mcpServers ./.mcp.json pointing at the existing MCP config,
documented interface fields only) and plugins/xsi-ai/README.md (MCP plugin
install commands for Codex verified against official OpenAI docs, read-only
MCP discovery scope 9 priority + 5 featured, estimate_xsi_cost for any
purchasable catalogue id, four higher-ticket routes with exact prices, POST
paths and full limits). JSON validated locally and a local Codex install test passed with an
isolated CODEX_HOME (marketplace add from an assembled local root with the
existing .mcp.json, plugin add xsi-ai@xsi-ai version 1.5.1, installed and
enabled); the GitHub-shorthand install is verified from official docs and
remains to be re-read on main after merge. Live free probes 2026-12-21: healthz v0.24.106, 830 = 75 + 755;
unpaid official examples returned HTTP 402 with exact amounts
50000/90000/20000/20000 on Base eip155:8453 to the canonical payTo;
POST {} returned HTTP 400 x4; MCP tools/list is read-only and
estimate_xsi_cost returned the same four exact prices. No payment signed,
no spend, no new product/price/API change. Limits stated everywhere:
supplier format/mod-97 only, no bank or account-holder verification,
decision is not a payment authorization; feed ready is not channel
approval, landing-page agreement not checked, fixes are proposals; token
facts only, not a trading signal or safety guarantee; e-invoice beta
59-rule subset, not full EN 16931/XRechnung/Peppol/Factur-X validation,
malformed/DOCTYPE/non-invoice XML in a valid envelope returns a charged
rejected diagnostic, invalid envelope/oversize is rejected free. Paused
routes return 503 and are not sold. No comparative, premium or
profitability claim. Content SHA computed by reconstructing the main tree
(b2efcc8) from the GitHub API (reconstruction matched the commit tree SHA),
removing .quality/ and adding/updating the three files above.
