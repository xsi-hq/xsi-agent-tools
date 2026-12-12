---
name: official-company-registries
description: "Looks up a company in official public registries only — France's SIRENE (Annuaire des Entreprises) and GLEIF LEI — and returns one JSON row per company: legal name, registration number, status, registered office, activity code and LEI. Use to verify a French counterparty by SIREN/SIRET or attach/check a 20-character LEI before contracting, invoicing or onboarding."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/official-company-registries
  store-url: https://apify.com/xsi/official-company-registries
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# Official Company Registries: France SIRENE + GLEIF LEI

Apify Actor `xsi/official-company-registries` by xsi. Store page: https://apify.com/xsi/official-company-registries

Official company records from France's SIRENE (Annuaire des Entreprises) and GLEIF (Legal Entity Identifier), one row per company: legal name, registration number, status, registered office, activity code, LEI. $0.0035 per company on the FREE plan (price read 2026-12-12; a rise to $0.005 is scheduled on the Store for 2026-12-22). French and LEI lookups need no key. Not-found, failed, invalid and duplicate results are free.

## When to use it

- Verify who you are contracting with: look up a French counterparty by SIREN (9 digits), SIRET (14 digits) or French VAT number and compare the official legal name, status and registered office with the document in front of you.
- Attach or check a LEI: look up a 20-character LEI on GLEIF, or let the Actor attach one when a legal name has exactly one GLEIF match (`enrichLei`, default true).
- Bulk official records in one call: mix SIREN/SIRET and LEIs in a single `queries` list; each successful company is one event, duplicates in the same run are free.

## When not to use it

- You need directors, officers, persons with significant control (PSC) or e-mails: this Actor returns none of them.
- You need UK Companies House records or an EU VIES VAT validity check: neither is offered. The `vatNumber` on a French row is the official checksum derived from the SIREN, not a VIES check.
- You need a registry other than SIRENE/GLEIF, or private/commercial data: sources are the official keyless APIs only (recherche-entreprises.api.gouv.fr and GLEIF); no website scraping, no CAPTCHA or anti-bot bypass.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/official-company-registries`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--official-company-registries`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--official-company-registries` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "queries": ["130025265", "HWUPKR0MPOU8FGXBT394", "name:US:Apple Inc."],
  "enrichLei": true
}
```

A plain string is auto-detected as a LEI, a French SIREN/SIRET, or a French VAT number (converted to a SIREN lookup). Prefixed forms also work: `siren:130025265`, `lei:HWUPKR0MPOU8FGXBT394`, `FR:130025265`, or a name search `name:US:Apple Inc.` (`FR`, or a GLEIF country such as `US`, `DE`, `IT`). Objects `{type, value, jurisdiction}` are still accepted on the platform API. Caps: `maxCompanies` (default 100, max 5000), `maxResultsPerSearch` (default 5, max 25), `maxConcurrency` (default 3, max 8 — recherche-entreprises is limited to 7 requests/second), `timeoutSecs` (default 20, 5–60), `includeMarkdown` (default true, short report per company for LLM context).

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`; keep rows with `status: "ok"`. The run summary (`companies_charged`, `checked`, `not_found`, `errors`, `invalid`, `duplicates`, `stopped_by_max_cost`) is in the key-value store record `OUTPUT`.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~official-company-registries/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-11-29). One event, `company` ("Company record returned"): FREE $0.0035, BRONZE $0.00315, SILVER $0.0028, GOLD/PLATINUM/DIAMOND $0.00245 per company successfully retrieved. Not found, source failures, invalid input and duplicates are free. No start event; minimum `maxTotalChargeUsd` is $0.01. A scheduled rise takes effect 2026-12-22: FREE $0.005, BRONZE $0.0045, SILVER $0.004, GOLD/PLATINUM/DIAMOND $0.0035. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Sources are SIRENE (France) and GLEIF only; a company outside both returns not-found (free).
- A LEI is attached by name only when exactly one GLEIF record matches the legal name; ambiguous names get no LEI rather than a guess.
- Name searches return up to `maxResultsPerSearch` companies, each charged once — cap it for bulk work.
- Empty, duplicate and failed results are free; only successfully retrieved companies are charged.
