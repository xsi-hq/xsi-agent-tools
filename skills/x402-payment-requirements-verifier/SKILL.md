---
name: x402-payment-requirements-verifier
description: "Pre-flight QA for agent-payable x402 endpoints: fetch the unpaid HTTP 402 response and validate accepts (scheme, CAIP-2 network, asset, payTo, amount with USD estimate), Bazaar discovery extension, /.well-known/x402 discovery, and expected-vs-observed requirements, with SARIF/JUnit/Markdown CI reports. No payment is ever sent. $0.02 per endpoint report on the FREE plan; error rows are free."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/x402-payment-requirements-verifier
  store-url: https://apify.com/xsi/x402-payment-requirements-verifier
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# x402 Payment Verifier: 402, Bazaar, Expected vs Observed

Apify Actor `xsi/x402-payment-requirements-verifier` by xsi. Store page: https://apify.com/xsi/x402-payment-requirements-verifier

Give it endpoint URLs expected to answer HTTP 402 with x402 payment requirements and get one row per endpoint: `url`, `status`/`verdict`, `validation_score`, `x402_version`, the parsed `accepts[]` entries (scheme, CAIP-2 network, asset, payTo, `maxAmountRequired`), `amount_usd_estimate[]`, `bazaar_extension`, the `well_known` discovery document result, the per-field `comparison[]` against your expected requirements, `mismatches[]`, `issues[]`, `warnings[]`, `recommendations[]`, and CI-style `reports` (SARIF, JUnit, Markdown) by default. It decodes the base64 `PAYMENT-REQUIRED` header and JSON body, checks EVM payTo format, integer amounts, duplicate accepts entries, timeout sanity and HTTPS resource, and detects the Bazaar discovery extension and `/.well-known/x402`. Network, auth or absence-of-signal outcomes are reported as inconclusive, not as proof of failure. No payment is ever sent. $0.02 per endpoint report on the FREE plan (price read 2026-12-12); error rows are not charged. Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- Pre-launch QA of an agent-payable x402 endpoint: verify the unpaid 402 response is parseable and declares the scheme, network, asset, payTo and amount you intend before agents try to pay.
- Deploy gating and change detection: pass `expected` (or `expectedByUrl`) and fail CI on `mismatches[]` when a price, payTo or network drifts from the declared configuration.
- Bazaar listing readiness: check the discovery extension and `/.well-known/x402` document are present and readable.

## When not to use it

- You need to prove a payment settles or the paid resource is delivered: no payment is sent, so settlement, facilitator acceptance and paid delivery are not tested.
- The endpoint is not public HTTPS, or requires authentication before returning 402: only public HTTPS endpoints are checked and such cases may come back inconclusive.
- You need directory listing or ranking decisions: Bazaar/discovery presence is reported as observed only.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/x402-payment-requirements-verifier`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--x402-payment-requirements-verifier`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--x402-payment-requirements-verifier` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "urls": ["https://example.com/paid"],
  "method": "POST",
  "expected": { "scheme": "exact", "network": "eip155:8453" }
}
```

Other fields: `url` (single endpoint, alternative to `urls`), `expectedByUrl` (map of URL to expected `{scheme, network, asset, payTo, maxAmountRequired}`), `reportFormats` (subset of `["sarif", "junit", "markdown"]`, `[]` disables reports), and `body`/`contentType` for the wrapped-JSON input form (fields inside `body` take priority).

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per endpoint, plus free error/guidance rows.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~x402-payment-requirements-verifier/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-11). One event: `x402-requirements-report`, one endpoint report — FREE $0.02, BRONZE $0.018, SILVER $0.016, GOLD/PLATINUM/DIAMOND $0.015. Error rows are not charged. Minimum `maxTotalChargeUsd` is $0.05. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- No payment is ever sent: only the unpaid HTTP 402 response is fetched and validated, so settlement, facilitator acceptance and paid-resource delivery are not tested.
- Amounts are estimated in USD assuming 6-decimal stablecoins; other assets/decimals can make the estimate inapplicable — the raw `maxAmountRequired` is always reported.
- Only public HTTPS endpoints are checked (HTTPS/port 443 only, URL credentials and private/reserved IPs rejected, redirects revalidated, response time/size capped); endpoints requiring authentication before returning 402 may be reported as inconclusive.
- Inconclusive is not proof of failure, compatibility, authenticity or compliance; Bazaar/discovery presence is observed, not a listing decision.
- Default run options are 256 MB and a 300-second timeout.
