---
name: mcp-remote-conformance-interop-qa
description: "Pre-flight QA for public remote MCP servers: initialize handshake and negotiated protocol, tools/resources/prompts inventory, tool schema quality and risk annotations (read-only/destructive/open-world), OAuth protected-resource discovery (RFC 9728) and WWW-Authenticate handling, client interop matrix, staging-vs-prod diff, latency, recommendations and a hashed proof, with SARIF/JUnit/Markdown CI reports. Read-only: tools/call is never invoked. $0.25 per report + $0.002 per tool analyzed on the FREE plan; endpoints where initialize fails are not charged."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/mcp-remote-conformance-interop-qa
  store-url: https://apify.com/xsi/mcp-remote-conformance-interop-qa
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# MCP Conformance & Interop QA: Auth, Staging vs Prod

Apify Actor `xsi/mcp-remote-conformance-interop-qa` by xsi. Store page: https://apify.com/xsi/mcp-remote-conformance-interop-qa

Give it public HTTPS remote MCP endpoint URLs (max 50) and get one row per endpoint: `verdict`, `checks[]`, `protocol_version`, `server_info`, `capabilities`, `tools_count`, `resources_count`, `prompts_count`, `tool_risk`, `interop_matrix`, `auth`, `recommendations`, `proof_hash` and `duration_ms`. Checks cover the `initialize` handshake and negotiated protocol version, `tools/list` inventory with schema quality, required fields and token footprint, tool risk annotations (read-only / destructive / open-world / unannotated counts), `resources/list` and `prompts/list` when advertised, OAuth protected-resource discovery (RFC 9728) and `WWW-Authenticate` handling, and a client interop matrix. Pairs mode diffs staging vs production: protocol, tools added/removed, auth and interop changes. Each row also carries CI reports (`reports.sarif`, `reports.junit`, `reports.markdown`) by default. Read-only pre-flight: `tools/call` is never invoked. $0.25 per report + $0.002 per tool analyzed on the FREE plan (prices read 2026-12-12). Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- Directory/listing QA before submitting a remote MCP server to Claude, ChatGPT, Cursor, VS Code, Copilot Studio or Gemini CLI directories: handshake, tool inventory, annotations and auth discovery checked in one report.
- Release gating and staging/prod regression checks in CI: diff staging against production for protocol, tool, auth and interop changes, with SARIF/JUnit/Markdown reports.
- Auth-discovery debugging: verifying RFC 9728 protected-resource metadata and `WWW-Authenticate` handling on a public endpoint without sending credentials.

## When not to use it

- You need to test actual tool behaviour, side effects or result quality: `tools/call` is never invoked, by design.
- The server is local/stdio, private, non-HTTPS or only reachable with credentials: only public HTTPS endpoints are checked; credential-protected servers can be assessed for discovery/auth metadata, but their authenticated tool inventory may be incomplete.
- You need a guarantee of directory acceptance: the interop matrix is an assessment from the handshake and metadata, not a promise that a given client will accept or correctly render the server.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/mcp-remote-conformance-interop-qa`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--mcp-remote-conformance-interop-qa`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--mcp-remote-conformance-interop-qa` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "urls": ["https://mcp.deepwiki.com/mcp"]
}
```

Or diff staging against production, and pick CI report formats (`[]` disables reports):

```json
{
  "pairs": [
    {
      "label": "release-1.2",
      "stagingUrl": "https://staging.example.com/mcp",
      "prodUrl": "https://example.com/mcp"
    }
  ],
  "reportFormats": ["sarif", "junit", "markdown"]
}
```

Other fields: `url` (single endpoint URL, alternative to `urls`), `body` (the whole input object as a JSON string; fields inside `body` take priority over top-level fields) and `contentType` (for the body form, e.g. `application/json`). Outbound fetches are HTTPS/port-443 only, reject URL credentials and private/reserved IPs after DNS resolution, pin the validated IP for the TLS connection (SNI preserved), revalidate redirects, strip credential headers cross-origin, and cap time/response size.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per endpoint or pair, charged per report plus per tool analyzed; error / non-MCP rows where `initialize` fails are not charged.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~mcp-remote-conformance-interop-qa/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-11). Two events: `conformance-interop-report`, one endpoint report with interop matrix, auth discovery and proof hash — FREE $0.25, BRONZE $0.225, SILVER $0.20, GOLD/PLATINUM/DIAMOND $0.1875; and `tool-analyzed`, one MCP tool schema analyzed — FREE $0.002, BRONZE $0.0018, SILVER $0.0016, GOLD/PLATINUM/DIAMOND $0.0015. Charged only when the MCP `initialize` handshake succeeds; error / non-MCP rows are not charged, and a public server that needs no auth is not penalized for missing OAuth metadata. Minimum `maxTotalChargeUsd` is $0.05. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Read-only pre-flight: `tools/call` is never invoked, so individual tool behaviour, side effects and result quality are not tested.
- Only public HTTPS endpoints are reachable; servers requiring credentials can be checked for discovery/auth metadata, but authenticated tool inventories may be incomplete.
- The client interop matrix is an assessment from the handshake and metadata, not a guarantee that a given client directory will accept or correctly render the server.
- Network/auth/absence-of-signal outcomes are reported as inconclusive, not as proof of failure, compatibility, authenticity or compliance.
- Results are a point-in-time snapshot; re-run after deploys or protocol changes. Default run options are 256 MB and a 300-second timeout.
