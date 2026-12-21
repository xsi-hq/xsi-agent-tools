# VERDICT-QUALITY

- content_sha: c006df7e3ab10bc4b4c3725c1e4ae2ae38e4e43e
- ticket: revenu-eliza-openai-higher-ticket-2026-12-21-0124
- verdict: PASS

ElizaOS/OpenAI higher-ticket (PR #92 head 4344480, base main c4ec384):
closes the audited gap where AgentKit/Vercel/Mastra expose 8 tools
(PR #86) but ElizaOS/OpenAI exposed only 4 with a $0.02 cap blocking
supplier-payment-preflight ($0.05) and product-feed-validator ($0.09).
PR #83 draft touches the same files and conflicts with current main
(update-branch merge conflict), so this PR supersedes it and integrates
its minor fixes (Node >=24, zod v3/v4 note, per-process budget charged
on failure/replay, injected payFetch cap + quote-to-payment TOCTOU,
export-QA 100-records-total zod cap, OpenAI timeout 120s, Eliza
similes, hermetic smoke). Both adapters now expose 6 tools/actions,
per-tool cap = exact listed price (one cached payment fetch per price),
aggregate budget XSI_MAX_TOTAL_USD default $1/process, Idempotency-Key
via shared core, free quote asserted exact before paying, payFetch
injectable outside tool schema. Schema caps: supplier/invoice <=128,
amount_cents int >0, currency enum 9, iban <=42, history <=500; feed
items 1-5000 + items JSON <=2 MiB; invalid rejected locally unpaid.
Honest limits: supplier format/length/mod-97 only, no bank or
account-holder verification, decision is not a payment authorization;
feed landing-page/channel not checked, ready is not channel approval,
fixes are proposals, prices never auto-changed. No comparative claim
(concurrent feed price at equal volume not proven, none made), no
secret, no product/price/API/Worker change, gel 21-23/12 intact, no
payment signed, no spend.

Audit FAIL found and fixed before PASS: PR #83 Eliza minItems/maxItems
are not in @elizaos/core ActionParameterSchema (tsc strict 5 errors);
removed, bounds in descriptions + zod handler gate, re-audit PASS.

Proofs 21/12/2026, isolated /tmp install exact pins
(@elizaos/core@2.0.5 @openai/agents@0.24.0 zod@4.6.7
@x402/fetch/core/evm@2.34.0 viem@2.58.14 typescript@7.1.2
@types/node@24.19.5), fake payFetch, stubbed exact quote, no key:
tsc --strict --noUncheckedIndexedAccess --skipLibCheck PASS; smoke
6+6 valid/invalid-unpaid (12 quotes, 12 fake paid, Idempotency-Key
asserted); extra audit PASS (idempotency passthrough, history 501 /
currency / iban 43 / float amount / feed 2MiB / feed empty
invalid-unpaid, quote amount/payTo mismatch refused unpaid, budget
cap refused unpaid). Live free verify-quotes 8/8: 402 exact
4000/12000/15000/15000/50000/90000/20000/20000 eip155:8453 asset/payTo
exact + POST {} 400 x8. No revenue or commercial validation claimed;
qualified baseline unchanged 0.3060 USDC/73/9/64, score unchanged.
