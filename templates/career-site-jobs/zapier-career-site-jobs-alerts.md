# Zapier — only-new career-site job alerts (Career Site Jobs API)

Send only-new career-site jobs to your CRM, Slack or email with the
[Career Site Jobs API](https://apify.com/xsi/ats-jobs-api) Actor on Apify.
Zapier has no importable template file for this, so build the Zap in 4 steps
(about 5 minutes). Template version 2026-12-27.

- Index: at least 413,000 open jobs across 18,000+ active career sites counted
  27 Dec 2026 (Greenhouse, Ashby, Personio, Teamtailor, Recruitee, Lever,
  Pinpoint; JazzHR/Breezy pilots). Partial index, growing daily: absence of a
  job does not prove it does not exist.
- No company list needed: search by keywords/countries. `onlyNew` + one
  `stateStore` name per Zap returns each job once; already-seen jobs are free.
- Price: $1.50 per 1,000 jobs returned on the Apify Free plan until 9 Jan 2027.
  First test `maxJobs: 20` caps one run at $0.03. Filtered-out jobs are free.
- Free 10-job sample, no payment: https://jobs-index.xsi-ai.com/free-search?q=data%20analyst

## Build the Zap

1. **Trigger:** Schedule by Zapier, every weekday at 07:00.
2. **Action:** Webhooks by Zapier → POST
   `https://api.apify.com/v2/acts/xsi~ats-jobs-api/run-sync-get-dataset-items`
   - Header: `Authorization: Bearer YOUR_APIFY_TOKEN`
     (your token from Apify Console → Settings → API & Integrations;
     never share a Zap export containing it)
   - Header: `Content-Type: application/json`
   - Body (JSON): `{"keywords":["data analyst"],"countries":["DE"],"onlyNew":true,"stateStore":"my-jobs-alerts","maxJobs":20}`
   - Edit keywords/countries for your search, or remove `countries` to search
     everywhere. One `stateStore` name per Zap. Sales variant: replace
     keywords/countries with `"companies":["greenhouse:acme", ...]` (your
     target accounts) + the role keyword.
   - If the Apify app is available in your Zapier account, its "Run Actor"
     action can replace the webhook with the same input; check in your account.
3. **Filter:** Formatter/Filter — keep only records with non-empty `title`
   AND `url` (drops any status rows).
4. **Action:** create the CRM record / Slack message / email with
   title, company, locations, url, postedAt. An already-delivered job never
   returns thanks to `onlyNew`, so no daily duplicates.

Run the Zap once manually with `maxJobs: 20` (at most $0.03) and check the
destination before turning the schedule on. First only-new run returns current
matching stock capped by maxJobs; later runs return only new postings.

## Agent alternative (no Apify account)

The same search is a pay-per-call x402 API at $0.009 USDC/call (maxJobs 1-48,
Base `eip155:8453`; external payers sign Base only — the Sepolia accept in
the quote is internal-test only):
`POST https://api.xsi-ai.com/v1/actors/ats-jobs-api` with body
`{"input":{"keywords":["data analyst"],"countries":["DE"],"maxJobs":20}}`.
Unpaid valid call = HTTP 402 exact quote (cap at the accepts amount,
9000 = $0.009); invalid input = free HTTP 400; send an `Idempotency-Key`
(UUID) and replay the identical body + `PAYMENT-SIGNATURE` on retry (24h, no
double charge); the response carries a signed Ed25519 proof
(`payment.signed_proof`), verify free via `POST https://api.xsi-ai.com/v1/verify-proof`.
`onlyNew` alerts are Apify-only (not offered on the x402 route).
MCP discovery (free): `https://api.xsi-ai.com/mcp`.

## Limits

Some postings lack postedAt, country or description when the source does not
publish them; country is missing for 7.83% of indexed jobs (counted
27 Dec 2026) and country filters only match jobs with a known country.
Salary is included only when published. Independent project; not affiliated
with the ATS platforms indexed.
