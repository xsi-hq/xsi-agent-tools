---
name: web-bot-auth-identity-monitor
description: "Monitor public Web Bot Auth identity signals for agent/crawler domains: HTTP Message Signatures directory and JWKS discovery, signature agent card, key inventory and health (kid/kty/alg/use, thumbprints, duplicate or missing kid, weak/unknown algorithms), robots.txt Signature-Agent coherence, separated evidence with source URLs and hashes, rotation change detection via proof_hash, and SARIF/JUnit/Markdown CI reports. $0.03 per agent domain checked on the FREE plan; error rows are not charged."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/web-bot-auth-identity-monitor
  store-url: https://apify.com/xsi/web-bot-auth-identity-monitor
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# Web Bot Auth Monitor: JWKS, Agent Card, Key Health

Apify Actor `xsi/web-bot-auth-identity-monitor` by xsi. Store page: https://apify.com/xsi/web-bot-auth-identity-monitor

Give it public agent domains or HTTPS URLs (max 100) and get one row per domain: `verdict`, `conclusion`, `well_known_found`, `keys_count`, `keys[]`, `key_health`, `robots`, `coherence`, `evidence`, `recommendations`, `change_detection`, `proof_hash`, `checked_at` and `duration_ms`. It discovers `/.well-known/http-message-signatures-directory` and `/.well-known/jwks.json`, fetches signature agent cards, inventories key metadata (`kid`, `kty`, `alg`, `use`, thumbprints), flags duplicate or missing `kid` and weak/unknown algorithms, checks the robots.txt `Signature-Agent` declaration for coherence with the discovered keys, and keeps evidence separated per proof type with source URLs and hashes — no invented reputation score. Each row also carries CI reports (`reports.sarif`, `reports.junit`, `reports.markdown`) by default. $0.03 per agent domain checked on the FREE plan (prices read 2026-12-12). Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- Agent identity readiness checks before launching a signed crawler or bot: are the signature directory, JWKS, agent card and robots.txt `Signature-Agent` declaration published and coherent?
- Key-rotation monitoring: store `proof_hash` and key thumbprints from a run and diff the next run to detect rotation or key removal.
- WAF and bot-management audits that need dated, sourced evidence of an agent's signing identity signals rather than a score.

## When not to use it

- You need to verify that a crawler's HTTP Message Signatures actually validate in production: this Actor reads published public signals only; it does not sign requests or verify live signatures.
- You need a cryptographic audit of the keys: key-health checks flag observable issues (duplicate/missing `kid`, weak or unknown algorithms) only.
- The domain publishes no signals and you need proof of absence: a domain with nothing found is reported as such, which is not proof the operator has no identity setup elsewhere.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/web-bot-auth-identity-monitor`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--web-bot-auth-identity-monitor`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--web-bot-auth-identity-monitor` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "domains": ["cloudflare.com"]
}
```

Or pick CI report formats (`[]` disables reports):

```json
{
  "domains": ["example.com", "agent.example.org"],
  "reportFormats": ["sarif", "junit", "markdown"]
}
```

Other fields: `domain` (single domain or HTTPS URL, alternative to `domains`), `body` (the whole input object as a JSON string; fields inside `body` take priority over top-level fields) and `contentType` (for the body form, e.g. `application/json`). Outbound fetches are HTTPS/port-443 only, reject URL credentials and private/reserved IPs after DNS resolution, pin the validated IP for the TLS connection (SNI preserved), revalidate redirects, strip credential headers cross-origin, and cap time/response size.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per domain, charged per agent domain checked; error rows are not charged.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~web-bot-auth-identity-monitor/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-11). One event: `agent-domain-checked`, one agent domain identity check with JWKS/card/coherence signals — FREE $0.03, BRONZE $0.027, SILVER $0.024, GOLD/PLATINUM/DIAMOND $0.0225. Error rows are not charged. Minimum `maxTotalChargeUsd` is $0.05. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Public-signal monitoring only: published well-known/JWKS/agent-card/robots signals are read; live signature verification in production is not performed.
- Absence of published signals is reported as found, not as proof that no identity setup exists elsewhere; network/auth/absence-of-signal outcomes are inconclusive, not proof of failure, compatibility, authenticity or compliance.
- Key-health flags are observable-signal checks, not a cryptographic audit of the keys.
- Change detection compares against the `proof_hash` and thumbprints you store from a previous run; the Actor keeps no history between runs.
- Results are a point-in-time snapshot; re-run after key rotations or deploys. Default run options are 256 MB and a 300-second timeout.
