---
name: ats-jobs-api
description: "Returns live job postings from company career sites on Greenhouse, Lever, Ashby and Workable in one schema: title, department, locations, remote flag, employment type, salary when published, posting date, job and apply links, and the description as Markdown. Use for job-alert bots, recruiting tools, competitor hiring monitoring and labour-market research."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/ats-jobs-api
  store-url: https://apify.com/xsi/ats-jobs-api
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# Career Site Jobs API: Company Job Postings Feed

Apify Actor `xsi/ats-jobs-api` by xsi. Store page: https://apify.com/xsi/ats-jobs-api

Live jobs from company career sites (Greenhouse, Lever, Ashby, Workable): salary, remote flag, Markdown description, only-new alerts. $2.50 per 1,000 jobs on the FREE plan. No login. Filtered-out and failed results are free.

## When to use it

- Job alerts: "new remote engineer jobs at these companies", with `onlyNew: true` so each posting is delivered once.
- Competitor hiring monitoring: which roles, departments and locations a named company is hiring for.
- Recruiting and labour-market research: one normalized schema across four ATS vendors instead of four integrations.

## When not to use it

- You need postings from job boards or aggregators (LinkedIn, Indeed, ...): this Actor reads only the named companies' own career sites on Greenhouse, Lever, Ashby and Workable.
- You need candidate data or application submission: it returns public postings only.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/ats-jobs-api`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--ats-jobs-api`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--ats-jobs-api` with the Actor's input (fields from the input schema, read 2026-12-12; none are required, but give `companies` or `companyPresets`):

```json
{
  "companies": ["greenhouse:anthropic"],
  "keywords": ["engineer"],
  "maxJobsPerCompany": 20
}
```

`companies` accepts career-site links (e.g. `job-boards.greenhouse.io/anthropic`, `jobs.lever.co/palantir`, `jobs.ashbyhq.com/openai`), `ats:slug` entries, or bare slugs (vendors are tried in `detectOrder`, default greenhouse, lever, ashby, workable). Useful filters: `keywords` with `keywordScope` (`title` or `titleAndDescription`), `excludeKeywords`, `locations`, `remoteOnly`, `workplaceTypes`, `employmentTypes`, `departments`, `postedWithinDays`, `minSalary` with `salaryCurrency`, and `maxJobs` as a hard stop. Monitoring: `onlyNew: true` with a named `stateStore` (default `ats-jobs-state`) skips already-delivered jobs for free; `resetState: true` starts again. Set `includeDescription: false` for smaller rows, or `maxDescriptionChars` to truncate.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`. One free `company_status` row per company reports what happened to that board.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~ats-jobs-api/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-05). One event, `job` ("Job posting returned"): FREE $0.0025, BRONZE $0.00225, SILVER $0.001875, GOLD/PLATINUM/DIAMOND $0.0015625 per job returned. Jobs removed by your filters, already-seen jobs in only-new mode, unknown companies, boards with no matching job, invalid inputs and failed requests are free. No start event; minimum `maxTotalChargeUsd` is $0.01. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Only Greenhouse, Lever, Ashby and Workable boards; a company on another ATS returns no jobs (its `company_status` row says so, free).
- Salary appears only when the employer publishes it on the posting; `minSalary` drops jobs without a published salary.
- Data is what the company publishes on its own career page, read from the public job-board endpoints; the Actor never logs in and never bypasses a block.
- Empty results, duplicates and failed runs are free.

## Facts about this tool

- Public on the Apify Store; 1 total user and no reviews yet (API, 2026-12-12). It is a new tool.
- Source of every fact in this file: the Actor's Store page, README, input schema and `pricingInfos`, read 2026-12-12. Report errors at https://github.com/xsi-hq/xsi-agent-tools/issues
