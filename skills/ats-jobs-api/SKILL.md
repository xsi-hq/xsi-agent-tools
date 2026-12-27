---
name: ats-jobs-api
description: "Search 413,000+ open jobs across 18,000+ company career sites (Greenhouse, Ashby, Personio, Teamtailor, Recruitee, Lever, Pinpoint; JazzHR/Breezy pilots, counted 27 Dec 2026) in one JSON schema: title, company, department, locations, remote flag, employment type, salary range when published, posting date, job and apply links, Markdown description. No company list needed; keyword/country/location/salary filters and an only-new monitoring mode (already-seen jobs free). Strong Europe coverage. Use when an agent needs current job openings or only-new job alerts. Paid on Apify, $1.50 per 1,000 jobs returned on the Free plan until 9 Jan 2027; does not require a Base USDC wallet."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per result on Apify).
metadata:
  publisher: xsi
  actor: xsi/ats-jobs-api
  store-url: https://apify.com/xsi/ats-jobs-api
  pricing-checked: "2026-12-26 18:33 Europe/Brussels"
---

# Career Site Jobs API

Apify Actor `xsi/ats-jobs-api` by xsi. Store page: https://apify.com/xsi/ats-jobs-api

Paid on Apify, pay per result. It does not require a Base USDC wallet: the run is
billed to the Apify account that runs it. Free 10-job sample, no payment:
https://jobs-index.xsi-ai.com/free-search?q=data%20analyst

Index counted 27 Dec 2026: 413,000+ open jobs across 18,000+ active career sites
(Greenhouse, Ashby, Personio, Teamtailor, Recruitee, Lever, Pinpoint; JazzHR and
Breezy pilots). Partial index, growing daily: absence of a job does not prove it
does not exist.

## When to use it

- An agent needs current job openings by keywords, countries, locations, workplace
  or employment type, department, platform, posting age or minimum salary — no
  company list needed. Named companies are also supported (`platform:slug`).
- A scheduled check should return only jobs not delivered by a previous run
  (`onlyNew` + one `stateStore` name per alert; already-seen jobs are free).

## When not to use it

- You need jobs from boards other than the public company career sites indexed
  (the ATS platforms above). Workable and Workday are not indexed.

## How to call it through the Apify MCP server

Connect the Apify MCP server with this Actor pinned as its own tool:
`https://mcp.apify.com?tools=xsi/ats-jobs-api` (it then appears as the tool
`xsi--ats-jobs-api`), or use the default tools and run it with `call-actor`.

1. Optional: `fetch-actor-details` with `{"actor": "xsi/ats-jobs-api"}` to read the
   current input schema, README and pricing.
2. Run it with `call-actor`. Run limits go in `callOptions`, not in the Actor
   input; `maxTotalChargeUsd` caps what the run can charge. First test below:
   `maxJobs: 20` costs at most $0.03 on the Free plan.

```json
{
  "actor": "xsi/ats-jobs-api",
  "input": {
    "keywords": ["data analyst"],
    "countries": ["DE"],
    "onlyNew": true,
    "stateStore": "my-jobs-alerts",
    "maxJobs": 20
  },
  "waitSecs": 30,
  "callOptions": {
    "maxTotalChargeUsd": 0.03
  }
}
```

3. `call-actor` returns the run status and storage IDs, not the results. Read them
   with `get-dataset-items` and the run's `datasetId` (supports `limit`, `offset`,
   `fields`). If the run is not finished within `waitSecs` (0-45 s), poll it with
   `get-actor-run`; for long jobs start with `waitSecs: 0`.

Plain HTTP alternative:
`POST https://api.apify.com/v2/acts/xsi~ats-jobs-api/run-sync-get-dataset-items`
with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.
n8n/Make only-new alert templates: `templates/career-site-jobs/` in
https://github.com/xsi-hq/xsi-agent-tools

## Price (pay per result, paid on Apify)

Read from the public Apify API on 2026-12-26. Pricing model `PAY_PER_EVENT`,
event `job` (one live job posting returned): FREE plan $0.0015 per job
($1.50 per 1,000 jobs returned, price test until 9 Jan 2027), BRONZE $0.00135,
SILVER $0.001125, GOLD and above $0.0009375. Jobs removed by your filters,
already-seen jobs in only-new mode, unknown companies, boards with no matching
job, invalid inputs and failed requests are free. Minimum `maxTotalChargeUsd`:
$0.01. Prices can change with Apify's notice period: check the Store page or
`fetch-actor-details` before a large run.

## Limits

- Partial index: absence of a job does not prove it does not exist.
- Some postings lack postedAt, country or description when the source does not
  publish them; country filters only match jobs with a known country.
- Salary is returned only when the employer publishes it.
- `onlyNew` needs a named state store (one per alert). The first only-new run
  returns current matching stock capped by `maxJobs`; later runs return only
  new postings.

## Facts about this tool

- Public and listed on the Apify Store; new tool, no reviews yet (26 Dec 2026).
- Source of every fact in this file: the public Apify API (Actor record, pricing)
  and the jobs index count dated above. Report errors at
  https://github.com/xsi-hq/xsi-agent-tools/issues
- Publisher site: https://xsi-ai.com
