# Daily only-new job alerts from company career sites → Slack / Sheets

Disclosure: this guide is published by XSI-Ai, the maker of the Apify Actor
below. It has no external users or reviews yet (26 Dec 2026); the pattern is
reusable with any jobs source.

**Use case:** a freelance automation builder or niche job board wants a daily
digest of *new* openings straight from employer career sites (Europe, one
role family), without maintaining a company list and without re-sending the
same postings every day.

## The source

[`xsi/ats-jobs-api`](https://apify.com/xsi/ats-jobs-api) on Apify searches an
index counted 26 Dec 2026 at 395,000+ open jobs across 17,200+ active career
sites on 9 ATS platforms (Greenhouse, Ashby, Personio, Teamtailor, Recruitee,
Lever, Pinpoint, plus JazzHR/Breezy pilots). One normalized schema:
`title`, `company`, `location`, `country`, `remote`, `postedAt`, `url`,
`applyUrl`, salary fields when published, Markdown description.

Price test 26 Dec 2026 – 9 Jan 2027: **$1.50 per 1,000 jobs returned** on
Apify's Free plan (re-read the live price before budgeting). Filtered-out and
already-seen jobs are not charged.

## Hero input (only-new alerts)

```json
{
  "keywords": ["data analyst"],
  "countries": ["DE"],
  "onlyNew": true,
  "stateStore": "my-data-analyst-de-alerts",
  "maxJobs": 20
}
```

- `onlyNew` + `stateStore`: each job is delivered once per store; use one
  store per alert. State is isolated per Apify account.
- First run returns the current matching stock (capped by `maxJobs`); later
  runs return only new postings.
- Cost cap: `maxJobs: 20` ⇒ at most **$0.03 per run**; a daily alert
  returning 20 new jobs every day costs at most **$0.90 per 30 days**.

## Run it from anywhere (Apify API)

```bash
curl -X POST \
  "https://api.apify.com/v2/acts/xsi~ats-jobs-api/run-sync-get-dataset-items?maxTotalChargeUsd=0.03" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"keywords":["data analyst"],"countries":["DE"],"onlyNew":true,"stateStore":"my-data-analyst-de-alerts","maxJobs":20}'
```

Keep only rows with a `title` and `url` (free status rows explain empty
boards), then map `title / company / location / url / postedAt` into Google
Sheets, Airtable or a Slack message.

## n8n / Make shape

1. Schedule trigger (e.g. every morning 07:00).
2. HTTP node → the `run-sync-get-dataset-items` URL above with your Apify
   token in an `Authorization: Bearer …` header credential.
3. Filter node: keep items where `title` and `url` are non-empty.
4. Set/iterator node shaping the five fields above → Sheets append or Slack
   post. In Make, add a filter after the Iterator so empty bundles never
   create blank Sheet rows.

## Honest limits (measured 26 Dec 2026)

- Partial, growing index — absence of a job does not prove it does not exist.
- No Workday. JazzHR/Breezy are pilots with partial coverage.
- Country is unknown for about 13.0% of indexed jobs (51,504 of 395,148,
  measured 26 Dec 2026 15:18 CET); those never match a `countries` filter — add a
  `locations` text filter if you need wider recall.
- Posting date is missing for 6.7% of indexed jobs; some postings lack a
  description or salary.

Free 10-result sample and live counters: https://xsi-ai.com ·
Actor: https://apify.com/xsi/ats-jobs-api
