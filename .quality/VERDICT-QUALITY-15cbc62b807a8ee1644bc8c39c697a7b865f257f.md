# VERDICT-QUALITY

- content_sha: 15cbc62b807a8ee1644bc8c39c697a7b865f257f
- ticket: PR132-annuaires-2026-12-22
- verdict: PASS

Audit 2026-12-22 (Europe/Brussels), PR #132 xsi-hq/xsi-agent-tools,
head 5aeac04bcfd4c89b71fbeeb214306b969765f71f, base main
7926f3f86cd3b53088fcb8b28b1f6f56d32ec906 (PR #131 merged).
Scope: SDK/examples exact prices + trusted-publishing docs only;
no publication, no spend, NOT_REVENUE, no n°1 claim.

Defect found and fixed before verdict: supplier-payment-preflight
was listed 0.009/9000 in examples + JS/Python SDK code and tests
(SDK READMEs already 0.006), while live llms.txt 2026-12-22 shows
$0.006. Commit 5aeac04 corrects 10 files to 0.006/6000, budget
tests 0.038 -> 0.035 (0.006 + feed 0.029), mismatch cases rebased
to 5999/6001/6000. Einvoice 9000 and eu-vat override 9000 kept.

Prices re-read against live llms.txt 2026-12-22 18:58 UTC:
company-verify 0.006, url-safety-preflight 0.0045,
url-safety-batch-25 0.006, eu-vat 0.006, domain-rdap 0.006,
export-qa-batch 0.015, prompt-injection-batch-20 0.015,
invoice dossier 0.09, supplier screen 0.009, supplier preflight
0.006, product feed 0.029, token safety 0.006, einvoice 0.009;
hacker-news 0.006 per SarnAI/x402-list relus. Live 402 prevails.
Note: url-safety-preflight 0.0045 is below the 0.0060 floor in
MEMORY; that price ticket is separate, this verdict only certifies
exactness of the listed price, not margin or promotion.

CI: Quality gate success on head 5aeac04 (run 51143524500);
quality-verdict pending awaiting this file. No local execution of
repo code in this audit (API diff + contents read only); test
counts in PUBLISHING.md are the PR author's, covered by CI gate.
PUBLISHING.md states not yet published (npm/JSR/PyPI 404) and
workflows pending workflows permission: no publication claim.
Paused Google Ads/BYOK routes absent from TOOLS per tests.
