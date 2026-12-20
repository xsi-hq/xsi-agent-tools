# VERDICT-QUALITY

- content_sha: c93bf04feacbb31287f6f1d96b3c8513de1b28bf
- ticket: revenu-js-frameworks-higher-ticket-2026-12-20-2324
- verdict: PASS

JS frameworks higher-ticket (AgentKit/Vercel AI SDK/Mastra, 8 tools):
supplier-payment-preflight $0.05, product-feed-validator $0.09,
token-safety-base $0.02, einvoice-diagnostic beta $0.02 added to the
three adapters via shared xsi-core definitions (core logic unchanged:
free quote asserted exact before payment, aggregate budget
XSI_MAX_TOTAL_USD). Per-tool spend cap = exact listed price (the old
single $0.02 cap would have blocked $0.05/$0.09); injected payFetch is
closed over, never in a tool schema, with its own-cap/TOCTOU warning.
Full limits in descriptions/README: supplier format/mod-97 only, no
bank/account-holder verification, decision is not a payment
authorization; feed 1-5,000 items/2 MiB, landing/channel not checked,
ready is not channel approval, prices never auto-changed; token facts
only, not a trading signal; einvoice beta, not official Peppol/KoSIT,
malformed XML may be billable per GET /v1/refunds. Input caps in zod
schemas. No comparative claim. ElizaOS/OpenAI adapters untouched
(still first 4 tools, README says so).

Proofs 20/12/2026 evening: live free quotes 402 exact
50000/90000/20000/20000 (new) and 4000/12000/15000/15000 (existing),
eip155:8453, exact payTo/asset; POST {} 400 x8 free. Static audit
99/99, TS parse OK (node stripTypeScriptTypes transform, no execution),
core node --check OK, git diff --check OK. Runtime tsc/smoke NOT
re-run: npm install of pinned deps blocked by execution-risk control
(EPERM) in this session; same adapter structure passed tsc strict in
PR #78. No product/price/API change, no payment signed, gel test
21-23/12 intact.
