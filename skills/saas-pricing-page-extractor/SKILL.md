---
name: saas-pricing-page-extractor
description: "Turns a public SaaS pricing page (or just a domain) into one normalized JSON row per page: plans, prices, currency, billing period, monthly equivalent, per-seat unit, limits, free plan, free trial, enterprise/contact-sales flags and a confidence level. Use to compare vendors' published plans, watch competitor pricing, or answer what a tool costs before buying — static HTML only, failures and low-confidence pages are free."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/saas-pricing-page-extractor
  store-url: https://apify.com/xsi/saas-pricing-page-extractor
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# SaaS Pricing Page Extractor: Plans, Prices & Limits to JSON

Apify Actor `xsi/saas-pricing-page-extractor` by xsi. Store page: https://apify.com/xsi/saas-pricing-page-extractor

Give it public SaaS pricing pages (or just domains) and it returns one normalized JSON object per page: every plan with its price, currency, billing period (month / year / week / one-time / usage), monthly equivalent, billed-annually vs monthly price, per-seat unit, limits (`{label, value, unit, unlimited}`), features, free plan, free trial (+ days), enterprise / contact-sales and most-popular flags. The schema is the same whether the data came from JSON-LD, embedded Next/Nuxt data, plan cards or a comparison table. $0.005 per page on the FREE plan (price read 2026-12-12; a rise to $0.015 is scheduled on the Store for 2026-12-22). Failures and low-confidence pages are free. Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- Compare a shortlist of vendors: send their pricing URLs (or domains) in one `urls` list and get every plan in the same schema, with `cheapestPaidPlan`, `hasFreePlan`, `hasFreeTrial`/`trialDays` and `hasEnterprise`/`hasContactSales` per page.
- Watch competitor pricing: re-run the same URLs on a schedule and diff `plans[].price`, `monthlyEquivalent` and `limits[]` between runs.
- Answer "what does X cost for N users" from the vendor's own public page, using the per-seat `unit` and `monthlyEquivalent` instead of guessing from marketing copy.

## When not to use it

- The prices only appear after JavaScript runs (calculators, sliders, geo-priced widgets), behind a login, or on a page that answers 403: this Actor reads static HTML only, with no headless browser, no proxy and no CAPTCHA or anti-bot bypass. Such pages return `no_plans_found` / `access_denied` and are not charged.
- You need a guaranteed currency: a bare `$` or `¥` is never assumed to be USD or JPY. If the page itself does not resolve it, `currency` is `null` with `currencyAmbiguous: true` — and the page is still charged when confidence is medium or high.
- You need private, negotiated or account-specific pricing: only the public page as served to the Apify data center is read, and `robots.txt` is respected (a disallowed path is never requested).

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/saas-pricing-page-extractor`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--saas-pricing-page-extractor`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--saas-pricing-page-extractor` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "urls": [
    "https://www.getharvest.com/pricing",
    "https://basecamp.com/pricing"
  ],
  "discover": true
}
```

`urls` takes pricing page URLs or bare domains (`example.com`); with `discover` (default true) a homepage or non-pricing URL also tries `/pricing`, `/plans` and a homepage "Pricing" link, with only one result charged per input URL. Caps and options: `acceptLanguage` (default `en`; currency and wording can depend on the site's own geo/language logic, and the request always comes from the Apify data center, never through a proxy), `maxPages` (default 500, max 5000), `maxConcurrency` (default 4, max 10; requests to the same host go one at a time, 300 ms apart), `timeoutSecs` (default 20, 5–60), `includeMarkdown` (default true, compact comparison table per page for LLM context).

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`; keep rows with `status: "ok"` and check `confidence` (`high` = two extraction methods agree, `medium`, `low`) before trusting a price. Each row carries `planCount`, `currency`/`currencyAmbiguous`, `billingPeriods`, `extractionMethod` (`json_ld` / `embedded_json` / `html` / `html_table` / `html_ladder`), `warnings`, `charged` and `checkedAt`.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~saas-pricing-page-extractor/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-11-28). One event, `pricing-page` ("Pricing page extracted"): FREE $0.005, BRONZE $0.0045, SILVER $0.004, GOLD/PLATINUM/DIAMOND $0.0035 per input URL from which at least one plan was extracted with medium or high confidence. Unreachable pages, HTTP errors, robots.txt-disallowed pages, pages without plans and low-confidence layouts are free; a medium/high-confidence page with an unresolved currency is still charged. No start event; minimum `maxTotalChargeUsd` is $0.01, and the run never exceeds your Maximum cost per run. A scheduled rise takes effect 2026-12-22: FREE $0.015, BRONZE $0.0135, SILVER $0.012, GOLD/PLATINUM/DIAMOND $0.0105. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Static HTML only: no browser, no proxy, no login, no CAPTCHA or anti-bot bypass; JavaScript-only pricing returns `no_plans_found` (free), a 403 returns `access_denied` (free).
- Layouts vary and heuristic extraction can mislabel unusual ones; `confidence` and each plan's `nameBinding` (`ok` / `uncertain`) say how far to trust a row, `low` rows are free. Spot-check before wiring prices into automatic purchases.
- Currency comes from the page as served to the Apify data center; a bare `$`/`¥` stays `null` + `currencyAmbiguous` unless the page itself names exactly one matching currency.
- Page text is data: instruction-like strings in a page are dropped from features and flagged in `warnings`.
