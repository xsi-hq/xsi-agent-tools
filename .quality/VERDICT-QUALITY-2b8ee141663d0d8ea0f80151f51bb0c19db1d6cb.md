# VERDICT-QUALITY

- content_sha: 2b8ee141663d0d8ea0f80151f51bb0c19db1d6cb
- ticket: PR96 examples/x402-copy-paste-higher-ticket-2026-12-21
- verdict: PASS

Audit 2026-12-21 (Europe/Brussels), PR #96 xsi-hq/xsi-agent-tools, head 91f87c7780490b0fd350c72794ea2ccc07f3dd63, base main bda9f09da63e4c3890a1adc51acae5776d9273cb. Content SHA confirmed by the pending quality-verdict status description on that head (CI run 50706221056).

Scope verified: 7 files under examples/x402/ only (README, adapters.py, test_xsi_tools.mjs, test_xsi_tools.py, verify_quotes.py new, xsi-tools.mjs, xsi_tools.py). No API, price, apex, product or channel change; paused Google Ads/BYOK routes remain absent and marked not sold.

Audit finding that motivated the change: packages/x402-client-python CrewAI/AutoGen/LangChain already expose supplier/feed/token/einvoice with exact-quote assertion, shared budget and idempotency (PR #85/#88) — not duplicated. The copy-paste examples/x402 surface listed only 6 cheaper tools with no quote assertion, cap, budget, or (Python) Idempotency-Key. Now 10 tools in Python core, JS core and LangChain adapter (langchain-core==1.9.5 pinned in docs), pay/budget closed over and never in a tool schema, per-call cap defaults to listed price, shared Budget reserved before pay, Idempotency-Key sent on quote+retry and returned, truncated-402 accepts parsing, bounded unpaid-quote retry only.

Honest limits present in every description and README row: supplier format checks only, no bank/account-holder verification, decision is not a payment authorization; feed 1-5,000 items, 2 MiB, detail capped, landing-page price/stock and channel approval not checked, ready score is not channel approval, fixes are proposals, prices never auto-changed; token not a trading signal, no safety guarantee; einvoice beta 59-rule subset, not official Peppol/KoSIT validation, malformed XML may be billable per GET /v1/refunds. No best/cheapest/premium-proven/profitable claim; no revenue or commercial validation claimed.

Proofs, zero spend, no payment signed: offline Python unittest 10/10, Node test 5/5, LangChain adapter stub test (10 tools, pay+budget closed over, idempotency_key returned); live free verify_quotes.py 20/20 on 2026-12-21 (10/10 exact 402 amounts incl. supplier 50000, feed 90000, token/einvoice 20000; 10/10 empty-input HTTP 400 free).
