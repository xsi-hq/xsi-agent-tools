# Career Site Jobs alerts — n8n, Make & Zapier templates + agent examples

Send only-new career-site jobs (Europe first) to Google Sheets, Airtable, Slack,
email or your CRM, using the [Career Site Jobs API](https://apify.com/xsi/ats-jobs-api)
Actor on Apify — or call the same search as a pay-per-call x402 API from an agent.

- Index: at least 413,000 open jobs across 18,000+ active career sites counted
  27 Dec 2026 (Greenhouse, Ashby, Personio, Teamtailor, Recruitee, Lever,
  Pinpoint; JazzHR/Breezy pilots). Partial index, growing daily: absence of a
  job does not prove it does not exist.
- No company list needed: search by keywords/countries. `onlyNew` + one
  `stateStore` name per alert returns each job once; already-seen jobs are free.
- Apify price: $1.50 per 1,000 jobs returned on the Apify Free plan until
  9 Jan 2027. First test `maxJobs: 20` caps one run at $0.03. Filtered-out
  jobs are free.
- Free 10-job sample, no payment: https://jobs-index.xsi-ai.com/free-search?q=data%20analyst
- Template version 2026-12-27.

## n8n

Import `n8n-career-site-jobs-alerts.json` (Workflows → Import from File).
Replace `YOUR_APIFY_TOKEN` in the HTTP node — better, use an n8n Header Auth
credential. Edit keywords/countries in "Your search", connect your destination
after the last node. Never share an export containing your token.

## Make

Import `make-career-site-jobs-alerts.blueprint.json` (Scenarios → Create a new
scenario → Import Blueprint). Replace `YOUR_APIFY_TOKEN` in module 1, connect
your own Google account and pick the spreadsheet/sheet. Edit keywords/countries
in the module 1 body, then set the scenario schedule (e.g. daily 07:00).
If a run ever adds a row without title/url, add a filter (title exists AND url
exists) on the route after the Iterator.

## Zapier

No importable file: follow `zapier-career-site-jobs-alerts.md` (Schedule →
Webhooks POST → Filter → CRM/Slack, about 5 minutes).

## Agents (x402, no Apify account)

Same search, $0.009 USDC/call (maxJobs 1-48, Base `eip155:8453`; external payers sign Base only — the
Sepolia accept in the quote is internal-test only): `POST https://api.xsi-ai.com/v1/actors/ats-jobs-api`
with body `{"input":{"keywords":["data analyst"],"countries":["DE"],"maxJobs":20}}`.
Unpaid valid call = HTTP 402 exact quote (cap at the accepts amount,
9000 = $0.009, never sign above your cap); invalid input = free HTTP 400 with
example + schema; send an `Idempotency-Key` (UUID) and replay the identical
body + `PAYMENT-SIGNATURE` on retry (24h, no double charge; server-side
execution failure = free re-run voucher, same route, 30 days, non-transferable).
Response carries a signed Ed25519 proof (`payment.signed_proof`); verify free
via `POST https://api.xsi-ai.com/v1/verify-proof` (JWKS
https://api.xsi-ai.com/.well-known/jwks.json). `onlyNew` alerts are Apify-only.

Copy-ready examples in `examples/` (dry-run by default, spend nothing):
`python_x402_jobs.py`, `js_x402_jobs.mjs`, `curl_x402_jobs.sh`,
`mcp-config.json` (free MCP discovery at https://api.xsi-ai.com/mcp:
list_xsi_tools, get_xsi_tool, estimate_xsi_cost, prepare_xsi_call).
Discovery: https://xsi-ai.com/llms.txt

## Limits

Some postings lack postedAt, country or description when the source does not
publish them; country is missing for 7.83% of indexed jobs (counted
27 Dec 2026) and country filters only match jobs with a known country.
Salary is included only when published. Independent project; not affiliated
with the ATS platforms indexed.
