# VERDICT-QUALITY

- content_sha: 696a6b37dafbe5557e8d98408c09d2e0761322bc
- ticket: PR97 examples/x402-invalid-input-exception-2026-12-21 (independent audit fix of PR #96)
- verdict: PASS

Audit 2026-12-21 (Europe/Brussels), PR #97 xsi-hq/xsi-agent-tools, head a3e4dcc9b5eb8fdf89724cc4660ff3b61abf8bf2, base main 35e2501764494f91be89fa31e7bc970a3a5b0338. Content SHA confirmed by the pending quality-verdict status description on that head (CI run 50707039289, Quality gate success).

Scope verified: 3 files under examples/x402/ only (README.md, xsi-tools.mjs, xsi_tools.py), wording in README/docstring/header comments only. No behavior, API, price, route, product or channel change; paused Google Ads/BYOK routes remain absent and marked not sold.

Finding fixed: the general claims "invalid input is rejected free (400) before any charge" and "Errors and invalid input are never charged" were unqualified, contradicting the einvoice row in the same surface and live GET /v1/refunds (read 2026-12-21: invalid input free except a rejected malformed e-invoice XML diagnostic, which is charged; invalid envelope/oversize free). All three general statements now carry that exception.

Proofs, zero spend, no payment signed: independent live free re-proof 2026-12-21, supplier/feed/token/einvoice unpaid valid POST = HTTP 402 amounts 50000/90000/20000/20000 with scheme exact, network eip155:8453, Base USDC asset and XSI-AI payTo exact; POST {} = HTTP 400 free (8/8). No revenue or commercial validation claimed; score unchanged.
