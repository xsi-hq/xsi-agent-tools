# Career Site Jobs alerts — n8n & Make templates

Send only-new career-site jobs (Europe first) to Google Sheets, Airtable, Slack or email,
using the [Career Site Jobs API](https://apify.com/xsi/ats-jobs-api) Actor on Apify.

- Index: 395,000+ open jobs across 17,200+ active career sites counted 26 Dec 2026
  (Greenhouse, Ashby, Personio, Teamtailor, Recruitee, Lever, Pinpoint; JazzHR/Breezy pilots).
  Partial index, growing daily: absence of a job does not prove it does not exist.
- No company list needed: search by keywords/countries. `onlyNew` + one `stateStore`
  name per alert returns each job once; already-seen jobs are free.
- Price: $1.50 per 1,000 jobs returned on the Apify Free plan until 9 Jan 2027.
  First test `maxJobs: 20` caps one run at $0.03. Filtered-out jobs are free.
- Free 10-job sample, no payment: https://jobs-index.xsi-ai.com/free-search?q=data%20analyst

## n8n

Import `n8n-career-site-jobs-alerts.json` (Workflows → Import from File).
Replace `YOUR_APIFY_TOKEN` in the HTTP node — better, use an n8n Header Auth credential.
Edit keywords/countries in "Your search", connect your destination after the last node.
Never share an export containing your token.

## Make

Import `make-career-site-jobs-alerts.blueprint.json` (Scenarios → Create a new scenario →
Import Blueprint). Replace `YOUR_APIFY_TOKEN` in module 1, connect your own Google
account and pick the spreadsheet/sheet. Edit keywords/countries in the module 1 body.

## Limits

Some postings lack postedAt, country or description when the source does not publish
them; country filters only match jobs with a known country. Salary is included only
when published. Independent project; not affiliated with the ATS platforms indexed.
