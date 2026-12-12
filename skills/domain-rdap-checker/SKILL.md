---
name: domain-rdap-checker
description: "Checks domain availability and expiry from official registry RDAP (the WHOIS successor, 1,200+ TLDs in the IANA bootstrap): available or registered, registrar name and IANA ID, created/expiry dates, days to expiry, registry status codes and nameservers. Keyword x TLD generator, public DNS fallback, up to 10,000 domains per run. $0.0004 per domain with a definite answer on the FREE plan; invalid names, duplicates, unknown rows, timeouts and errors are free. No personal contacts, no WHOIS scraping; a name is never marked available without a registry RDAP not-found answer."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/domain-rdap-checker
  store-url: https://apify.com/xsi/domain-rdap-checker
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# Domain Availability Checker: RDAP Lookup & Expiry

Apify Actor `xsi/domain-rdap-checker` by xsi. Store page: https://apify.com/xsi/domain-rdap-checker

Give it a list of domains (URLs are reduced to the registrable domain for free) or a keyword x TLD generator, and get one row per domain: `availability` (`available`, `registered` or `unknown`), registrar name and IANA ID, `created` / `expires` / `lastChanged`, `daysToExpiry`, `domainAgeDays`, registry `status` codes, `nameservers`, `dnssec`, the `rdapServer` that answered and the `source` (`rdap`, `rdap+dns` or `dns`). It talks only to official registry RDAP servers discovered from the IANA DNS bootstrap, with a public DNS-over-HTTPS fallback (NS/SOA) when a TLD has no official RDAP server or a server times out. Registrant, admin, technical and abuse contact fields are dropped before the row is written, even when a registry publishes them. $0.0004 per domain with a definite answer on the FREE plan (prices read 2026-12-12). Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- An agent is naming a product or company and needs to check a brand label across many TLDs at once (`keywords` x `tlds`), then shortlist only names a registry RDAP actually reported as not found.
- Expiry monitoring: days to expiry, status codes (for example `redemption period`, `pending delete`) and registrar for a portfolio of domains, on a schedule.
- Enrichment: whether a company's domain is registered, how old it is and when it expires, without collecting personal contact data.

## When not to use it

- You need registrant or other personal contacts: they are never returned. This is not a WHOIS contact harvester and it does not query WHOIS (port 43 or web).
- You need a guaranteed registrable name or a checkout: "available" means the registry RDAP said not found at that moment; a name can be taken a second later, and premium/reserved names are a registrar question.
- The TLD has no official RDAP server (for example `.be`, `.de`, `.io`, `.co`, `.eu` in the current bootstrap): a DNS hit can prove `registered`, but a quiet DNS answer stays `unknown` and free, never `available`.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/domain-rdap-checker`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--domain-rdap-checker`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--domain-rdap-checker` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "domains": ["example.com", "https://www.wikipedia.org", "apify.com"]
}
```

Keyword x TLD generator:

```json
{
  "keywords": ["acme", "acmehq"],
  "tlds": ["com", "net", "org", "io", "ai", "app", "dev"]
}
```

Other fields: `checkDns` (default true; DNS-over-HTTPS fallback and nameserver fill-in, included in the price), `includeDnsRecords` (default false; adds resolved NS, SOA, A and AAAA values, same price), `maxConcurrency` (default 20, maximum 50), `requestsPerSecondPerServer` (default 3, maximum 10) and `requestTimeoutSecs` (default 15). Up to 10,000 domains per run after generation and de-duplication; `tlds` is required when `keywords` is set, and keyword labels must not contain a dot. A `body` JSON string with the same fields is also accepted; direct fields take precedence.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per domain, with `charged: true` only for `available` / `registered`; free rows carry `errorType` / `error` (for example `no_rdap`, `timeout`, `invalid_input`, `max_cost_reached`).

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~domain-rdap-checker/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-07). One event, `domain-checked`: one domain with a definite answer, available (registry RDAP not found) or registered (RDAP record or DNS records). FREE $0.0004, BRONZE $0.00035, SILVER $0.0003, GOLD/PLATINUM/DIAMOND $0.00025. Invalid names, duplicates, `unknown` rows, timeouts and errors are free. No start event; minimum `maxTotalChargeUsd` is $0.01, and when the Maximum cost per run is reached the run stops cleanly and the remaining names get a free `max_cost_reached` row. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- A name is `available` only on a registry RDAP not-found answer; NXDOMAIN or a quiet DNS answer is never treated as availability.
- No WHOIS queries and no personal contacts (registrant/admin/technical/abuse), even when a registry publishes them; registrar name and IANA ID only.
- Rate limits are honoured (`Retry-After` on HTTP 429, backoff on 5xx); a registry that keeps rate-limiting yields a free `unknown` row unless DNS already proved the name registered.
- Default run timeout is 300 seconds at 256 MB; for large single-registry batches, raise `timeoutSecs` in the run options (up to 3600) so the batch is not cut short.
- Availability is a point-in-time registry answer, not a registration guarantee.
