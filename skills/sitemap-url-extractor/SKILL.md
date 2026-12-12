---
name: sitemap-url-extractor
description: "Extract every URL of a website from its sitemaps: robots.txt discovery, nested sitemap indexes, .gz, text and RSS/Atom sitemaps, lastmod, hreflang alternates, image/news/video metadata, path and lastmod filters, and an optional live HTTP status check (status, redirect target, X-Robots-Tag, indexable flag). $0.0002 per URL returned on the FREE plan ($0.0005 with status checks); sites without a readable sitemap, duplicates and filtered URLs are free."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/sitemap-url-extractor
  store-url: https://apify.com/xsi/sitemap-url-extractor
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# Sitemap URL Extractor: All URLs, Lastmod & Status

Apify Actor `xsi/sitemap-url-extractor` by xsi. Store page: https://apify.com/xsi/sitemap-url-extractor

Give it domains, sitemap URLs or robots.txt URLs (up to 500 inputs per run) and get one row per unique page URL: `url`, `site`, `source` (`sitemap`, or `homepage_links` for the opt-in fallback), `lastmod`, `changefreq`, `priority`, the `sitemap` it was found in, `imageCount`/`images`, hreflang `alternates`, and news/video/feed fields (`newsTitle`, `newsPublicationDate`, `newsLanguage`, `videoTitle`, `videoThumbnail`, `title`) when present. With `checkStatus` on, each row also carries the live `status`, `finalUrl`, `redirected`/`redirectChain`, `contentType`, `xRobotsTag` and an `indexable` flag. Error rows carry `errorType`/`error` and are never charged; a per-site summary (sitemaps found/failed, counts found/returned/filtered/duplicated, newest lastmod, limits hit) is written to the run's OUTPUT record. Discovery reads robots.txt first, then the usual sitemap locations, follows nested indexes, and parses compressed .xml.gz (including gzip mislabelled by content type), text sitemaps and RSS/Atom feeds. $0.0002 per URL returned on the FREE plan, $0.0005 with status checks (prices read 2026-12-12). Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- Building a site-wide URL inventory before a crawl, migration or SEO audit, without crawling every page: the sitemap is the site's own declaration of its URLs, with lastmod dates attached.
- Feeding a downstream crawler, RAG ingestion or AI agent a curated URL list, filtered by path glob/regex (`includePatterns`/`excludePatterns`) or by recency (`lastmodSince`, e.g. `"7 days"`).
- Checking that sitemap URLs are still live and indexable: `checkStatus` flags redirected, broken and noindex (X-Robots-Tag) entries listed in sitemaps.

## When not to use it

- You need the pages' content, not their URLs: this returns URL rows and sitemap metadata only; pair it with a crawler/extractor for content.
- The site publishes no sitemap and you need full discovery: the opt-in `homepageLinksFallback` only returns same-site links from the home page, not a full crawl.
- You need JavaScript-rendered discovery or authenticated areas: fetching is plain HTTP, robots.txt is respected, and paths disallowed by robots.txt are not requested during status checks.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/sitemap-url-extractor`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--sitemap-url-extractor`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--sitemap-url-extractor` with the Actor's input (fields from the input schema, read 2026-12-12). A domain finds its sitemaps itself; cap the volume while testing:

```json
{
  "urls": ["docs.apify.com"],
  "maxUrlsPerSite": 100,
  "checkStatus": false
}
```

Or recent blog URLs only, with live status checks:

```json
{
  "urls": ["example.com"],
  "includePatterns": ["*/blog/*"],
  "lastmodSince": "7 days",
  "checkStatus": true,
  "maxUrlsPerSite": 5000
}
```

Other fields: `excludePatterns` (glob or `/regex/`), `sameSiteOnly` (default true; subdomains kept), `homepageLinksFallback` (default false), `maxDepth` (default 5, max 10), `maxSitemapsPerSite` (default 1000), `maxSecondsPerSite` (default 900), `requestTimeoutSecs` (default 30), `maxConcurrency` (default 5), `statusConcurrency` (default 5), and `body`/`contentType` for the wrapped-JSON input form (used only when `urls` is empty). `maxUrlsPerSite` defaults to 5000 and can go up to 1,000,000 — set it deliberately, since every returned URL is charged.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per unique URL, plus free error rows (e.g. `no_sitemap`, with `pathsTried`/`pathsSkippedByRobots`). The per-site summary is the `OUTPUT` record in the run's key-value store (`get-key-value-store-record`).

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~sitemap-url-extractor/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-09). Two events, never charged together for the same URL: `url`, one unique page URL returned — FREE $0.0002, BRONZE $0.00015, SILVER $0.0001, GOLD/PLATINUM/DIAMOND $0.00008; and `url-checked`, which replaces `url` when `checkStatus` is on and adds the live HTTP status, redirect target, X-Robots-Tag and indexable flag — FREE $0.0005, BRONZE $0.0003, SILVER $0.0002, GOLD/PLATINUM/DIAMOND $0.0001. Sites without a readable sitemap, unreachable sites, invalid input, duplicates and URLs removed by your filters are free. Minimum `maxTotalChargeUsd` is $0.01. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Sitemap-declared URLs only: pages missing from every sitemap are not discovered (except the opt-in home-page-links fallback, which is not a crawl).
- `lastmod` is whatever the site declares; it can be absent, stale or wrong, and `lastmodSince` drops URLs without a lastmod.
- Status checks are point-in-time HEAD requests (small ranged GET fallback when HEAD is refused); robots-disallowed paths are reported, not requested.
- Per-site safety limits apply (sitemap files, depth, seconds per site); the OUTPUT summary says when a limit stopped processing, so a truncated inventory is visible rather than silent.
- Default run options are 512 MB and a 3600-second timeout; very large sites should raise `maxSecondsPerSite` and memory deliberately.
