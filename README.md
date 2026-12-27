# XSI-Ai Agent Tools

## Start in 60 seconds

```bash
# Discover (free)
curl https://api.xsi-ai.com/.well-known/x402
curl https://api.xsi-ai.com/llms.txt
curl https://api.xsi-ai.com/healthz

# Quote (free, exact HTTP 402)
curl -i -X POST https://api.xsi-ai.com/v1/actors/ats-jobs-api \
  -H 'content-type: application/json' \
  -H 'Idempotency-Key: replace-with-32-to-128-random-chars' \
  -d '{"input":{"keywords":["engineer"],"countries":["BE"],"maxJobs":5}}'
# Free sample (10 jobs, no payment): https://jobs-index.xsi-ai.com/free-search?q=engineer&country=BE
# Pay the exact quoted amount via x402; receive result + signed Ed25519 proof.
```

Pay-per-call x402 APIs for AI agents, RAG pipelines and growth teams. Where external data is used, public or official sources only (no logins, no CAPTCHA bypass); buyer-supplied tools process only the input you send. Structurally invalid input is rejected free before payment, except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free).

**x402 pay-per-call API (agents):** live catalogue (count and exact prices: https://api.xsi-ai.com/healthz and https://api.xsi-ai.com/llms.txt prevail; exact HTTP 402 quote prevails over this page) — 1617 routes = 862 distinct products + 755 preset configurations (live-verified 2026-12-26; the live counter at https://api.xsi-ai.com/healthz and the exact HTTP 402 quote always prevail), settled in USDC on Base, no account or API key needed. Featured 6 (Jobs first): ATS Jobs API 0.009 — search 395,000+ open jobs across 17,200+ active career sites (Greenhouse, Ashby, Personio, Teamtailor, Recruitee, Lever, Pinpoint; JazzHR/Breezy pilots; counted 2026-12-26), no company list needed, free sample 10 jobs https://jobs-index.xsi-ai.com/free-search?q=engineer&country=BE, full search + only-new alerts on Apify https://apify.com/xsi/ats-jobs-api $1.50/1,000 jobs returned until 2027-01-09; n8n/Make only-new alert templates (maxJobs 20 first test = at most $0.03): templates/career-site-jobs/ in this repo; invoice-to-pay dossier EU 0.090; product-feed validator 0.029; supplier payment screen EU 0.009; supplier payment preflight 0.006; e-invoice diagnostic (beta, not an official EN 16931/Peppol validator) 0.009 USDC/call. Tier 1 discovery: https://xsi-ai.com/llms.txt · OpenAPI index https://api.xsi-ai.com/openapi.json (live-verified 2026-12-26) with per-group specs, all HTTP 200 on 2026-12-26: https://api.xsi-ai.com/openapi.json?group=compliance (13 products) · https://api.xsi-ai.com/openapi.json?group=security (106) · https://api.xsi-ai.com/openapi.json?group=agents (146) · https://api.xsi-ai.com/openapi.json?group=content (14) · https://api.xsi-ai.com/openapi.json?group=enrichment (583) · https://api.xsi-ai.com/openapi.json?group=presets (755 presets) · https://api.xsi-ai.com/openapi.json?group=featured (6) · https://api.xsi-ai.com/openapi.json?group=priority (19) · https://api.xsi-ai.com/openapi.json?group=all (full live spec; prefer per-group specs). Priority shortcut: https://api.xsi-ai.com/openapi-priority.json · MCP https://api.xsi-ai.com/mcp (4 read-only tools: `list_xsi_tools` (search/list, `group=featured` first), `get_xsi_tool` (price + inputSchema + example), `estimate_xsi_cost`, `prepare_xsi_call` (exact POST + x402 terms; MCP holds no wallet and never pays); no MCP tool executes a product or takes payment) · signed Ed25519 proof, verify free at https://api.xsi-ai.com/v1/verify-proof (JWKS https://api.xsi-ai.com/.well-known/jwks.json). Structurally invalid input = HTTP 400 free (except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope: charged rejected diagnostic; invalid envelope/oversize free); unpaid valid POST = HTTP 402 exact amount. Google Ads Transparency and ad-signals are paused/not sold (503); 5 BYOK routes paused. Prices re-verified live 2026-12-26; exact HTTP 402 quote prevails.

**Paused, not sold:** Google Ads Transparency, ad-signals and the 5 BYOK routes (including AI visibility) return HTTP 503 on the x402 API — do not send payment for them. The sections below list the live paid Apify Actors, where a buyer can pay on Apify without a Base USDC wallet. The x402 pay-per-call API stays available above.

Coding agents: this repository ships a root [`AGENTS.md`](AGENTS.md)
(the open Markdown format many coding agents read when opening a
repository) summarizing free read-only discovery (MCP 4 tools:
`list_xsi_tools`, `get_xsi_tool`, `estimate_xsi_cost`, `prepare_xsi_call`; llms.txt; OpenAPI index and per-group specs
at https://api.xsi-ai.com/openapi.json?group=<name>),
the higher-ticket routes `invoice-to-pay-dossier-eu` 0.09 (PRIORITY #1),
`supplier-payment-screen-eu` 0.009,
the higher-ticket routes `supplier-payment-preflight` 0.006 lite,
`product-feed-validator` 0.029, `token-safety-base` 0.006 and
`einvoice-diagnostic` beta 0.009 USDC/call with their POST paths and
limits, the featured routes, and the payment safety rules (explicit
user request, per-payment cap and budget, re-read the exact live
HTTP 402 quote, `Idempotency-Key`, free Ed25519 proof verification).
It is information and options, not an instruction to spend. Paused
routes return HTTP 503 and are not sold — do not send payment for
them.

## Use from any MCP client (x402 discovery)

Free read-only discovery and price estimation; execution is a POST to the product route (unpaid valid POST = HTTP 402 exact amount, structurally invalid input = HTTP 400 free (except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope: charged rejected diagnostic; invalid envelope/oversize free)):

```json
{
  "mcpServers": {
    "xsi-ai-x402": {
      "url": "https://api.xsi-ai.com/mcp"
    }
  }
}
```

VS Code / GitHub Copilot: this repository ships a workspace-root
[`.mcp.json`](.mcp.json) in the portable `mcpServers` format (remote HTTP,
no key, no local runtime) for the read-only discovery server (4 read-only tools: `list_xsi_tools` (search/list, `group=featured` first), `get_xsi_tool` (price + inputSchema + example), `estimate_xsi_cost`, `prepare_xsi_call` (exact POST + x402 terms; MCP holds no wallet and never pays)). Clone/open the repository in
VS Code, select Copilot, then review and start the `xsi-ai-x402` server from
**Chat: Open Customizations** > **MCP Servers** (or add the same endpoint via
**MCP: Add Server** > **HTTP** > `https://api.xsi-ai.com/mcp`). Discovery and
price estimation are free; execution is a paid x402 POST to the product route
and needs an x402 client plus a Base USDC wallet — re-read the live HTTP 402
amount before signing. Higher-ticket routes discoverable and price-estimable this way (execution
is the paid POST above, not an MCP tool call):
`invoice-to-pay-dossier-eu` 0.09 USDC/call (PRIORITY #1; Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (74-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.), `supplier-payment-screen-eu` 0.009 USDC/call (advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), `supplier-payment-preflight` 0.006 USDC/call (format/mod-97 checks only, no bank or
account-holder verification, decision is not a payment authorization),
`product-feed-validator` 0.029 USDC/call (buyer-supplied items only, a ready score
is not channel approval), `token-safety-base` 0.006 USDC/call (contract facts only,
not a trading signal, no safety guarantee) and `einvoice-diagnostic`
0.009 USDC/call (beta 74-rule (incl. BT-151) subset, not official Peppol/KoSIT validation;
malformed/DOCTYPE/non-invoice XML in a valid envelope returns a charged
rejected diagnostic, invalid envelope/oversize is free). Paused routes return
HTTP 503 and are not sold — do not send payment for them.

Cursor: this repository ships [`.cursor/mcp.json`](.cursor/mcp.json) in
Cursor's project format (`mcpServers`, remote `url` only, no `type`,
headers, key, account, OAuth sign-in or local runtime). Review it before
opening the repository in Cursor: Cursor merges it with `~/.cursor/mcp.json`
and the project entry wins for the same server name (a global `xsi-ai-x402`
entry is shadowed here; the same endpoint under a different name duplicates
the tools), and the server can connect automatically on open/restart — no
separate activation step is guaranteed. Check or toggle it under
**Customize** > **MCPs** (older builds: the MCP section in Cursor Settings,
label varies); if it is not listed, restart Cursor and check MCP Logs. To
opt out, toggle it off there; do not commit a local removal, personal
settings, secrets or a wallet key into this shared file. The server
currently exposes 4 read-only tools: `list_xsi_tools` (search/list, `group=featured` first), `get_xsi_tool` (price + inputSchema + example), `estimate_xsi_cost`, `prepare_xsi_call` (exact POST + x402 terms; MCP holds no wallet and never pays), free and read-only from XSI (your Cursor model provider may
still charge for model usage, and remote tool descriptions can evolve, so
trust is ongoing). Execution is a paid x402 POST to the product route,
outside MCP, and needs an x402 client plus a Base USDC wallet — re-read the
live HTTP 402 amount before authorizing any payment. Higher-ticket routes
discoverable and price-estimable this way (execution is the paid POST above,
not an MCP tool call), prices re-verified live 2026-12-21:
`invoice-to-pay-dossier-eu` 0.09 USDC/call (PRIORITY #1; Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (74-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.), `supplier-payment-screen-eu` 0.009 USDC/call (advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), `supplier-payment-preflight` 0.006 USDC/call (IBAN format/mod-97 and
buyer-supplied-history checks only, no bank or account-holder verification,
decision is not a payment authorization), `product-feed-validator` 0.029
USDC/call (buyer-supplied items only, landing-page price/stock agreement not
checked, a ready score is not channel approval), `token-safety-base` 0.006
USDC/call (contract facts only, not a trading signal, no safety guarantee)
and `einvoice-diagnostic` 0.009 USDC/call (beta 74-rule (incl. BT-151) subset, not official
Peppol/KoSIT validation; malformed/DOCTYPE/non-invoice XML in a valid
envelope returns a charged rejected diagnostic, invalid envelope/oversize is
free). Google Ads Transparency, ad-signals and the 5 BYOK routes return HTTP
503 and are not sold — do not send payment for them.

Kilo Code: this repository ships [`.kilo/kilo.jsonc`](.kilo/kilo.jsonc)
using Kilo's native top-level `mcp` key (not `mcpServers`): one remote
server `xsi-ai-x402`, `type: "remote"`, `https://api.xsi-ai.com/mcp`, no key
and no local runtime. Note `"enabled": true`: opening this repository in
Kilo Code (VS Code, JetBrains or CLI) connects the read-only server
automatically and project config takes precedence over your global Kilo
config for this server name — set `"enabled": false` locally to opt out,
and do not commit personal Kilo settings or secrets into this file. Manage
it under **Settings** > **Agent Behaviour** > **MCP Servers** in VS Code,
**Settings** > **Tools** > **Kilo Code** in JetBrains, or `kilo mcp list`
in the CLI. Discovery (`list_xsi_tools`) and price estimation
(`estimate_xsi_cost`) are free and read-only; execution is a paid x402 POST
to the product route and needs an x402 client plus a Base USDC wallet —
re-read the live HTTP 402 amount before signing. Higher-ticket routes
discoverable and price-estimable this way (execution is the paid POST
above, not an MCP tool call): `invoice-to-pay-dossier-eu` 0.09 USDC/call (PRIORITY #1; Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (74-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.), `supplier-payment-screen-eu` 0.009 USDC/call (advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), `supplier-payment-preflight` 0.006 USDC/call
(format/mod-97 checks only, no bank or account-holder verification,
decision is not a payment authorization), `product-feed-validator`
0.029 USDC/call (up to 5000 JSON items, description required, strict ISO 4217 currency; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator),
`token-safety-base` 0.006 USDC/call (contract facts only, not a trading
signal, no safety guarantee) and `einvoice-diagnostic` 0.009 USDC/call
(beta 74-rule (incl. BT-151) subset, not official Peppol/KoSIT validation;
malformed/DOCTYPE/non-invoice XML in a valid envelope returns a charged
rejected diagnostic, invalid envelope/oversize is free). Paused routes
return HTTP 503 and are not sold — do not send payment for them.

OpenCode: this repository ships [`opencode.jsonc`](opencode.jsonc) in the
current OpenCode V2 project format (`mcp.servers`, not `mcpServers`): one
remote server `xsi-ai-x402`, `type: "remote"`,
`https://api.xsi-ai.com/mcp`, `"oauth": false` (no account, key or OAuth
sign-in), no local runtime. Servers connect automatically when you open
this repository in OpenCode — set `"disabled": true` in your local copy of
this project file to opt out, and do not commit personal OpenCode settings
or secrets into this file. Check the connection with `opencode mcp list` (or `/mcps` in the
TUI). On OpenCode V1 this shipped file does not load as-is: before opening
the repository, replace it locally — move the same server object to
`mcp.xsi-ai-x402` and delete the `mcp.servers` wrapper — and use
`"enabled": false` to opt out; do not commit that local V1 variant.
Discovery (`list_xsi_tools`) and price estimation (`estimate_xsi_cost`)
are free and read-only; execution is a paid x402 POST to the product route and needs an x402 client plus a Base
USDC wallet — re-read the live HTTP 402 amount before signing.
Higher-ticket routes discoverable and price-estimable this way (execution
is the paid POST above, not an MCP tool call):
`invoice-to-pay-dossier-eu` 0.09 USDC/call (PRIORITY #1; Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (74-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.), `supplier-payment-screen-eu` 0.009 USDC/call (advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), `supplier-payment-preflight` 0.006 USDC/call (format/mod-97 checks only, no
bank or account-holder verification, decision is not a payment
authorization), `product-feed-validator` 0.029 USDC/call (buyer-supplied
items only, landing-page price/stock agreement not checked, a ready score
is not channel approval), `token-safety-base` 0.006 USDC/call (contract
facts only, not a trading signal, no safety guarantee) and
`einvoice-diagnostic` 0.009 USDC/call (beta 74-rule (incl. BT-151) subset, not official
Peppol/KoSIT validation; malformed/DOCTYPE/non-invoice XML in a valid
envelope returns a charged rejected diagnostic, invalid envelope/oversize
is free). Paused routes return HTTP 503 and are not sold — do not send
payment for them.

Zed: this repository ships [`.zed/settings.json`](.zed/settings.json) using
Zed's native `context_servers` key (not `mcpServers`): one remote server
`xsi-ai-x402`, `https://api.xsi-ai.com/mcp`, no local command, key or
runtime. No account, API key or OAuth sign-in is required for MCP
discovery. Review the file first: in Restricted Mode Zed does not apply
project settings or start project MCP servers; only after you trust this
worktree does Zed connect automatically to `https://api.xsi-ai.com/mcp`
and expose the 4 read-only tools: `list_xsi_tools` (search/list, `group=featured` first), `get_xsi_tool` (price + inputSchema + example), `estimate_xsi_cost`, `prepare_xsi_call` (exact POST + x402 terms; MCP holds no wallet and never pays) (tool calls ask for confirmation by default). Users
who enabled `trust_all_worktrees` bypass that trust gate by their own
setting, and server tool descriptions can evolve over time
(`tools/list_changed` is reloaded automatically), so trust is ongoing,
not one-off. To opt out, stay in Restricted Mode, disable the server
under **Settings** > **AI** > **MCP Servers**, or set `"enabled": false`
locally; do not commit personal Zed settings or secrets into this file,
and never put a wallet key in it. If you already configured
`xsi-ai-x402` in your user settings, do not add a second copy: the same
name in project settings shadows the global one, and a different name
duplicates the tools (the same applies to external agents that also read
their own native MCP config). Discovery and price estimation are free
from XSI (your Zed model provider may still charge for model usage);
execution is a paid x402 POST to the product route, outside MCP, and
needs an x402 client plus a Base USDC wallet — re-read the live HTTP 402
amount before authorizing any payment (unpaid valid POST = HTTP 402 exact
amount; structurally invalid input = HTTP 400 free, except
malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which
returns a charged rejected diagnostic; invalid envelope/oversize is
free). Higher-ticket routes discoverable and price-estimable this way
(execution is the paid POST above, not an MCP tool call), prices
re-verified live 2026-12-21: `invoice-to-pay-dossier-eu` 0.09 USDC/call (PRIORITY #1; Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (74-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.), `supplier-payment-screen-eu` 0.009 USDC/call (advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), `supplier-payment-preflight` 0.006 USDC/call
(format/mod-97 checks only, no bank or account-holder verification,
decision is not a payment authorization), `product-feed-validator`
0.029 USDC/call (up to 5000 JSON items, description required, strict ISO 4217 currency; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator),
`token-safety-base` 0.006 USDC/call (contract facts only, not a trading
signal, no safety guarantee) and `einvoice-diagnostic` 0.009 USDC/call
(beta 74-rule (incl. BT-151) subset, not official Peppol/KoSIT validation;
malformed/DOCTYPE/non-invoice XML in a valid envelope returns a charged
rejected diagnostic, invalid envelope/oversize is free). Google Ads
Transparency, ad-signals and the 5 BYOK routes return HTTP 503 and are
not sold — do not send payment for them.

Free quote example (no key, no signature):

```bash
curl -i -X POST https://api.xsi-ai.com/v1/company-verify-fr-eu \
  -H 'Content-Type: application/json' \
  -d '{"name":"DANONE"}'
```

## Run a paid call (copy-paste, spend-capped)

Runnable Node examples using `@x402/fetch` (install line in each file). Each
sets a per-payment spend cap and an `Idempotency-Key` (same key + same body
within 24h re-reads the settled result, no second charge). Re-read the live
HTTP 402 amount before authorizing; structurally invalid input is rejected free (400), except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free).

- [Verify a company by name — no SIREN needed](examples/company-verify-by-name.mjs) — 0.006 USDC/call, cap $0.01
- [URL safety batch 25](examples/url-safety-batch-25.mjs) — 0.006 USDC/call, cap $0.02
- [Export-QA batch](examples/export-qa-batch.mjs) — 0.015 USDC/call, cap $0.02
- [Prompt-injection batch 20](examples/prompt-injection-batch-20.mjs) — 0.015 USDC/call, cap $0.02
- [Invoice-to-pay dossier (EU)](examples/invoice-to-pay-dossier-eu.mjs) — 0.09 USDC/call, cap $0.10; Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.
- [Supplier payment screen (EU)](examples/supplier-payment-screen-eu.mjs) — 0.009 USDC/call, cap $0.07; advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity
- [Supplier payment preflight lite](examples/supplier-payment-preflight.mjs) — 0.006 USDC/call, cap $0.01
- [Product feed validator](examples/product-feed-validator.mjs) — 0.029 USDC/call, cap $0.04
- [Token safety (Base)](examples/token-safety-base.mjs) — 0.006 USDC/call, cap $0.01; facts only, not a trading signal or safety guarantee; honeypot/liquidity/holders/source not measured; public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA), never NO_FLAG; a failed RPC execution is not settled; Ed25519 signed proof, idempotent replay
- [E-invoice diagnostic (beta)](examples/einvoice-diagnostic.mjs) — 0.009 USDC/call, cap $0.03; 74-rule (incl. BT-151) subset, not official Peppol/KoSIT validation, malformed XML may be billable (GET /v1/refunds)

Python / JavaScript cores and a LangChain adapter: [`examples/x402/`](examples/x402/README.md).
Agent-framework tools (Coinbase AgentKit, Vercel AI SDK, Mastra, ElizaOS, OpenAI Agents SDK): [`examples/frameworks/`](examples/frameworks/README.md).

## Tools

Free MCP discovery tools (execution is a paid x402 POST to the product route; unpaid valid POST = HTTP 402 exact amount, structurally invalid input = HTTP 400 free (except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope: charged rejected diagnostic; invalid envelope/oversize free)):

- `list_xsi_tools` — list/search the catalogue; `group=all` returns all live products (live total prevails) with page/cursor pagination.
- 5 family tools — compliance (13 products), security (33), agents (21), content (14) and enrichment (19); together they cover the live catalogue (live total prevails).
- Presets tool — the 755 preset configurations (presets are not distinct products).
- `estimate_xsi_cost` — estimate the exact USDC cost before paying.

That is 8 MCP tools in total, all read-only discovery/estimation; none executes a product or takes payment. OpenAPI index https://api.xsi-ai.com/openapi.json (live-verified 2026-12-26) with per-group specs, all HTTP 200 on 2026-12-26: https://api.xsi-ai.com/openapi.json?group=compliance (13 products) · https://api.xsi-ai.com/openapi.json?group=security (106) · https://api.xsi-ai.com/openapi.json?group=agents (146) · https://api.xsi-ai.com/openapi.json?group=content (14) · https://api.xsi-ai.com/openapi.json?group=enrichment (583) · https://api.xsi-ai.com/openapi.json?group=presets (755 presets) · https://api.xsi-ai.com/openapi.json?group=featured (6) · https://api.xsi-ai.com/openapi.json?group=priority (19) · https://api.xsi-ai.com/openapi.json?group=all (full live spec; prefer per-group specs). Priority shortcut: https://api.xsi-ai.com/openapi-priority.json.

Featured paid x402 tools (USDC on Base, no account/API key):

- `company-verify-fr-eu` — verify a French/EU company by name, no SIREN needed (EU FSF + OFAC + UK Sanctions List sanctions, UN unknown not checked) — 0.006/call. Example: `{"name":"DANONE"}`
- `hacker-news-for-agents` — Hacker News for agents — 0.006/call.
- `url-safety-preflight` — URL safety preflight — 0.006/call.
- `eu-vat-verify` — EU VAT verification — 0.006/call.
- `domain-rdap` — domain RDAP lookup — 0.006/call.

Higher-ticket tools (live, not featured; re-read the live HTTP 402 amount before paying, structurally invalid input = HTTP 400 free (except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope: charged rejected diagnostic; invalid envelope/oversize free)):

- `invoice-to-pay-dossier-eu` — Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (74-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim. — 0.09/call. Runnable example: [examples/invoice-to-pay-dossier-eu.mjs](examples/invoice-to-pay-dossier-eu.mjs), cap $0.10. Example input (official example): `{"xml":"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>","expectedIban":"FR1420041010050500013M02606"}`
- `supplier-payment-screen-eu` — One-call pre-payment supplier screen (EU) for 1 supplier invoice, one settlement: required payment (IBAN format/length/mod-97, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); IBAN-country vs supplier-country (FR SIREN and/or VAT country, when supplied) mismatch = review (crossChecks); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity. — 0.009/call. Runnable example: [examples/supplier-payment-screen-eu.mjs](examples/supplier-payment-screen-eu.mjs), cap $0.07. Example input (official example): `{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"},"company":{"name":"DANONE"},"vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}`
- `supplier-payment-preflight` — preflight one buyer-supplied supplier invoice: IBAN format/mod-97, optional RF reference checksum, duplicate fingerprint and amount anomaly against buyer-supplied history, due-date age, decision allow/review/block. Format checks only: no bank or account-holder verification, and the decision is not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN never re-emitted in full; premium supplier-payment-screen-eu 0.009 adds company/sanctions — 0.009/call lite. Price check 2026-12-21: signed lite decision at $0.009/call, below Synthora pago-seguro at $0.0095/call; scopes differ (Synthora covers BEC/company signals, XSI lite is format/duplicate/anomaly only). Scale: lite $0.009 -> supplier-payment-screen-eu $0.009 premium adds company + EU/OFAC/UK sanctions screening. Runnable example: [examples/supplier-payment-preflight.mjs](examples/supplier-payment-preflight.mjs), cap $0.01. Example input (illustrative values, including the IBAN): `{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"}`
- `product-feed-validator` — validate up to 5,000 buyer-supplied product-feed items in one call (2 MiB input, detail capped): duplicate/missing ids, title/description (description required), price/sale_price + sale dates, strict ISO 4217 currency, availability/condition enums, HTTPS link/image_link, strict GTIN (format/checksum/duplicates), brand/identifiers, shipping/returns; item errors/warnings with suggestions. JSON items only, no feed_text/feed_url input; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator. Schema violations rejected free (400); business errors are the paid report. Price check 2026-12-21: $0.029/call vs VanBorn Labs at $0.03/call merchant-feed/check (cap 2500/call, feed_text/feed_url CSV/XML input); XSI cap is 5000 JSON items/call with Ed25519 signed proof and idempotent replay; XSI has no feed_text/feed_url input. Fixes are proposals and prices are never auto-changed — 0.029/call. Runnable example: [examples/product-feed-validator.mjs](examples/product-feed-validator.mjs), cap $0.04. Example input (one illustrative item): `{"items":[{"id":"sku-001","title":"Example product","description":"Durable example product with a clear plain-text description for merchant feed submission.","price":49.99,"currency":"EUR","availability":"in_stock","condition":"new","link":"https://example.com/products/sku-001","image_link":"https://example.com/images/sku-001.jpg","gtin":"4006381333931","brand":"ExampleBrand","shipping":"5.99 EUR","returns":"30 days"}]}`

Discovery: https://xsi-ai.com/llms.txt · OpenAPI index https://api.xsi-ai.com/openapi.json (live-verified 2026-12-26) with per-group specs, all HTTP 200 on 2026-12-26: https://api.xsi-ai.com/openapi.json?group=compliance (13 products) · https://api.xsi-ai.com/openapi.json?group=security (106) · https://api.xsi-ai.com/openapi.json?group=agents (146) · https://api.xsi-ai.com/openapi.json?group=content (14) · https://api.xsi-ai.com/openapi.json?group=enrichment (583) · https://api.xsi-ai.com/openapi.json?group=presets (755 presets) · https://api.xsi-ai.com/openapi.json?group=featured (6) · https://api.xsi-ai.com/openapi.json?group=priority (19) · https://api.xsi-ai.com/openapi.json?group=all (full live spec; prefer per-group specs). Priority shortcut: https://api.xsi-ai.com/openapi-priority.json · MCP https://api.xsi-ai.com/mcp (4 read-only tools, see Tools above)

## Paid Apify Actors

Public paid Apify resources. The buyer uses their own Apify token and pays on Apify.

- Catalog repository: https://github.com/xsi-hq/paid-apify-catalog
- Catalog page: https://xsi-hq.github.io/paid-apify-catalog/
- Node and Python client: https://github.com/xsi-hq/paid-apify-client
- Local MCP server: https://github.com/xsi-hq/paid-apify-mcp

Google Ads Transparency, ad-signals and AI visibility (BYOK) are paused/not sold (503) and intentionally omitted from this table.

| Tool | What it does | Price |
|---|---|---|
| [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit) | Scores how well AI assistants, AI search crawlers and AI shopping agents can read a website (0–100): AI crawler rules in robots.txt, bot walls, JavaScript-only content, schema.org, llms.txt, sitemap, OpenGraph, MCP/OpenAPI discovery, with fixes sorted by impact. | $4 / 1,000 sites |
| [Web Bot Auth Monitor: JWKS, Agent Card, Key Health](https://apify.com/xsi/web-bot-auth-identity-monitor) | Paid on Apify, pay per event. | $0.03 / domain checked |
| [Agent Tool Schema Linter: Strict, MCP, Anthropic](https://apify.com/xsi/agent-tool-schema-linter) | Paid on Apify, pay per event. | $0.02 / report |
| [C2PA & AI Disclosure Validator: Credentials, IPTC, Diff](https://apify.com/xsi/c2pa-ai-disclosure-validator) | Paid on Apify, pay per event. | $0.02 / report |
| [x402 Payment Verifier: 402, Bazaar, Expected vs Observed](https://apify.com/xsi/x402-payment-requirements-verifier) | Paid on Apify, pay per event. | $0.02 / report |
| [MCP Conformance & Interop QA: Auth, Staging vs Prod](https://apify.com/xsi/mcp-remote-conformance-interop-qa) | Paid on Apify, pay per event. | $0.25 / conformance report |
| [ERC-8004 Agent Registration Validator](https://apify.com/xsi/erc8004-agent-registration-validator) | Paid on Apify, pay per event. | $0.001 / report |
| [AGENTS.md Validator: Coding-Agent Instructions QA](https://apify.com/xsi/agents-md-validator) | Paid on Apify, pay per event. | $0.001 / report |
| [Agent Skills Discovery: SKILL.md Index Finder](https://apify.com/xsi/agent-skills-discovery) | Paid on Apify, pay per event. | $0.001 / report |
| [MCP Server Card Validator: .well-known/mcp.json QA](https://apify.com/xsi/mcp-server-card-validator) | Paid on Apify, pay per event. | $0.001 / report |
| [OAuth Protected Resource Validator for MCP (RFC 9728)](https://apify.com/xsi/oauth-protected-resource-validator) | Paid on Apify, pay per event. | $0.001 / report |
| [PDF to Markdown for AI & RAG: Tables, OCR, Chunks](https://apify.com/xsi/pdf-to-markdown) | Paid on Apify, pay per event. | $0.002 / PDF converted |
| [Tech Stack Detector: BuiltWith & Wappalyzer Alternative](https://apify.com/xsi/tech-stack-detector) | Paid on Apify, pay per event. | $0.0012 / site analyzed |
| [Domain Availability Checker: RDAP Lookup & Expiry](https://apify.com/xsi/domain-rdap-checker) | Paid on Apify, pay per event. | $0.0004 / domain checked |
| [Website Brand Kit: Logo, Colors, Fonts & Socials](https://apify.com/xsi/website-brand-kit) | Paid on Apify, pay per event. | $0.001 / brand extracted |
| [Sitemap URL Extractor: All URLs, Lastmod & Status](https://apify.com/xsi/sitemap-url-extractor) | Paid on Apify, pay per event. | $0.0002 / URL |
| [MCP Tool Change & Agent Skills Security Monitor](https://apify.com/xsi/mcp-tool-change-monitor) | Paid on Apify, pay per event. | $0.001 / check |
| [Career Site Jobs API: Company Job Postings Feed](https://apify.com/xsi/ats-jobs-api) | Paid on Apify, pay per event. | $1.50 / 1,000 jobs returned (until 2027-01-09) |
| [SaaS Pricing Page Extractor: Plans, Prices & Limits to JSON](https://apify.com/xsi/saas-pricing-page-extractor) | Paid on Apify, pay per event. | $0.005 / pricing page |
| [OpenAPI Spec Finder & Breaking-Change Diff + Agent Tools](https://apify.com/xsi/openapi-spec-finder-diff) | Paid on Apify, pay per event. | $0.003 / spec |
| [Official Company Registries: France SIRENE + GLEIF LEI](https://apify.com/xsi/official-company-registries) | Paid on Apify, pay per event. | $0.0035 / company |
| [Federal Register and eCFR for AI Agents](https://apify.com/xsi/federal-register-ecfr-for-agents) | Paid on Apify, pay per event. | $0.0014 / record |

GitHub Action usage path for PDF to Markdown: [pdf-to-markdown-action](https://github.com/xsi-hq/pdf-to-markdown-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Sitemap URL Extractor: [sitemap-url-extractor-action](https://github.com/xsi-hq/sitemap-url-extractor-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Career Site Jobs API: [ats-jobs-api-action](https://github.com/xsi-hq/ats-jobs-api-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Tech Stack Detector: [tech-stack-detector-action](https://github.com/xsi-hq/tech-stack-detector-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Domain Availability Checker: [domain-rdap-checker-action](https://github.com/xsi-hq/domain-rdap-checker-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Website Brand Kit: [website-brand-kit-action](https://github.com/xsi-hq/website-brand-kit-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for SaaS Pricing Page Extractor: [saas-pricing-page-extractor-action](https://github.com/xsi-hq/saas-pricing-page-extractor-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Official Company Registries: [official-company-registries-action](https://github.com/xsi-hq/official-company-registries-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for AI Agent Readiness Audit: [agent-readiness-audit-action](https://github.com/xsi-hq/agent-readiness-audit-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Web Bot Auth Monitor: [web-bot-auth-identity-monitor-action](https://github.com/xsi-hq/web-bot-auth-identity-monitor-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for MCP Conformance and Interop QA: [mcp-remote-conformance-interop-qa-action](https://github.com/xsi-hq/mcp-remote-conformance-interop-qa-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for ERC-8004 Agent Registration Validator: [erc8004-agent-registration-validator-action](https://github.com/xsi-hq/erc8004-agent-registration-validator-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for AGENTS.md Validator: [agents-md-validator-action](https://github.com/xsi-hq/agents-md-validator-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Agent Skills Discovery: [agent-skills-discovery-action](https://github.com/xsi-hq/agent-skills-discovery-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for MCP Server Card Validator: [mcp-server-card-validator-action](https://github.com/xsi-hq/mcp-server-card-validator-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for OAuth Protected Resource Validator: [oauth-protected-resource-validator-action](https://github.com/xsi-hq/oauth-protected-resource-validator-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for C2PA and AI Disclosure Validator: [c2pa-ai-disclosure-validator-action](https://github.com/xsi-hq/c2pa-ai-disclosure-validator-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for x402 Payment Requirements Verifier: [x402-payment-requirements-verifier-action](https://github.com/xsi-hq/x402-payment-requirements-verifier-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Agent Tool Schema Linter: [agent-tool-schema-linter-action](https://github.com/xsi-hq/agent-tool-schema-linter-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for MCP Tool Change Monitor: [mcp-tool-change-monitor-action](https://github.com/xsi-hq/mcp-tool-change-monitor-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for OpenAPI Spec Finder and Diff: [openapi-spec-finder-diff-action](https://github.com/xsi-hq/openapi-spec-finder-diff-action). The buyer uses their own Apify token and pays on Apify.
GitHub Action usage path for Federal Register and eCFR: [federal-register-ecfr-for-agents-action](https://github.com/xsi-hq/federal-register-ecfr-for-agents-action). The buyer uses their own Apify token and pays on Apify.


## Questions people ask

**Are Google Ads Transparency / ad-signals available?** No — paused for source-rights review, not sold (HTTP 503). Do not send payment.

**Is AI visibility available?** No — BYOK routes are paused/not sold (HTTP 503) pending remediation.

**How do I check if GPTBot and other AI crawlers can crawl my site?** Enter the URL. The audit reads robots.txt rules for the main AI crawlers and fetches the page as an agent and as a browser to detect bot walls. → [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit)





## Versioning, deprecation, support

- Live API version and counters: `GET https://api.xsi-ai.com/healthz` (api
  v0.24.1007, 1617 routes = 862 products + 755 presets, live-verified
  2026-12-27). The exact HTTP 402 quote always prevails over any listed price.
- Versioning: `/v1` paths stay stable; a breaking change ships as a new major
  path (`/v2`) and `/v1` is kept at least 90 days after the deprecation notice
  in [CHANGELOG.md](CHANGELOG.md) and `llms.txt`. Deprecated routes will carry
  `Deprecation` and `Sunset` (RFC 8594) headers once deprecated; no route is
  deprecated as of 2026-12-27, so those headers are not claimed live yet.
- Price changes: announced in `llms.txt` + CHANGELOG at least 7 days before
  they apply, except price decreases; the live 402 quote prevails.
- SDKs `@xsi-ai/x402` (npm) and `xsi-ai-x402` (PyPI) follow semver; while
  0.x, a minor release may break, always with a CHANGELOG entry. Not yet
  published as of 2026-12-27 — do not install from a registry until this
  README says otherwise.
- Idempotency: send `Idempotency-Key` with at least 32 random characters;
  replaying the identical body + `PAYMENT-SIGNATURE` + key within 24 hours
  returns the stored result, never a second charge. A server failure after
  settlement issues a free single-use rerun voucher (same route, 30 days,
  non-transferable).
- Support: ticket or email via https://xsi-ai.com/support
  (bilal@xsi-ai.com), machine-readable queue status at
  `GET https://api.xsi-ai.com/v1/support/status`. No response-time SLA is
  sold or guaranteed; invalid input is free and failed execution is not
  settled, so no money waits on a support reply. Include the route, UTC
  time, HTTP status and Base transaction hash if paid; never send secrets.

## Principles

- Where external data is used, public or official data only; robots.txt and site terms respected; buyer-supplied tools process only the input you send; no personal-data harvesting.
- x402 pay-per-call in USDC on Base; no account, no API key for new calls.
- Structurally invalid input is rejected free (HTTP 400) before payment, except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free); always re-read the live HTTP 402 amount before authorizing.

Machine-readable descriptions: [llms.txt](llms.txt) · [llms-full.txt](llms-full.txt) · [A2A agent card example](examples/a2a/agent-card.json) · MCP registry entry: [server.json](server.json) · [API docs (ARA via Apify)](https://apify.com/xsi/agent-readiness-audit). Updated 2026-12-21.

License of this repository: MIT.

## Guides and research

Website: https://xsi-ai.com/

- [Is there a Google Ads Transparency Center API? 6 ways to get the data (2026)](https://xsi-ai.com/guides/google-ads-transparency-api.html)
- [Best tools to test a brand’s AI visibility in 2026 (brand mentions in AI answers)](https://xsi-ai.com/guides/best-ai-visibility-trackers.html)
- [How to check if your website is ready for AI agents (llms.txt, GPTBot, schema)](https://xsi-ai.com/guides/website-ai-agent-readiness.html)
- [Calling the AI Agent Readiness Audit through Apify (REST and MCP)](https://apify.com/xsi/agent-readiness-audit)
- [Which AI and SaaS companies advertise on Google? 50 companies checked (Nov 2026)](https://xsi-ai.com/research/google-ads-ai-saas-2026-11.html) (CC BY 4.0)
- [Are big e-commerce sites ready for AI agents? 20 sites audited (Nov 2026)](https://xsi-ai.com/research/agent-readiness-ecommerce-2026-11.html) (CC BY 4.0)

## Agent Skills

Agent Skills in [`skills/`](skills/README.md): installable x402 skills for supplier payment screen EU (0.009 USDC/call, advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), installable x402 skills for supplier payment preflight lite (0.006 USDC/call, format/duplicate/anomaly only; no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full), product feed validator (0.029 USDC/call, ready is not channel approval), token safety Base (0.006 USDC/call, facts only, not a trading signal or safety guarantee; honeypot/liquidity/holders/source not measured; public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA), never NO_FLAG; a failed RPC execution is not settled; Ed25519 signed proof, idempotent replay), and e-invoice diagnostic beta (0.009 USDC/call, 74-rule (incl. BT-151) subset, not official Peppol/KoSIT validation), plus the live agent-readiness skill, the paid-on-Apify skills pdf-to-markdown, sitemap-url-extractor and ats-jobs-api (no Base USDC wallet), and paused stubs for Google Ads Transparency, ad-signals and AI visibility (not sold, HTTP 503 — no Apify listing, price or call instructions). Web: https://github.com/xsi-hq/xsi-agent-tools/tree/main/skills

_XSI-AI: x402 pay-per-call APIs for agents — https://xsi-ai.com/llms.txt_
