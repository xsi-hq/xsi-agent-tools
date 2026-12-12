---
name: agent-tool-schema-linter
description: "Lints agent tool definitions (MCP inputSchema, OpenAI function/strict mode, Anthropic tools, Gemini function declarations) recursively before they break in production: portable names, descriptions, nested parameter types, additionalProperties strict-mode readiness, required vs nullable, default vs type/enum mismatches, sensitive parameters that should stay server-side, token footprint estimate, per-provider verdicts with fix suggestions, plus SARIF/JUnit/Markdown CI reports. $0.02 per tool report on the FREE plan; error rows are not charged."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/agent-tool-schema-linter
  store-url: https://apify.com/xsi/agent-tool-schema-linter
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# Agent Tool Schema Linter: Strict, MCP, Anthropic, Gemini

Apify Actor `xsi/agent-tool-schema-linter` by xsi. Store page: https://apify.com/xsi/agent-tool-schema-linter

Give it tool definitions (inline, or public JSON URLs) and get one row per tool: `score`, `status`, `issues[]`, `warnings[]`, `provider_verdicts{openai_strict,anthropic,mcp,gemini}` with reasons, `fix_suggestions[]`, `token_estimate`, `complexity` and `strict_ready`. Checks cover portable tool names, descriptions and root object schema; nested parameters recursively (missing descriptions/types, deep nesting); `additionalProperties` strict-mode readiness, required vs nullable and required-with-default; default values against type/enum; sensitive parameters (`password`/`secret`/`token`/`api_key`) that should stay server-side; and a token footprint estimate. Each row also carries CI reports (`reports.sarif`, `reports.junit`, `reports.markdown`) by default. Static analysis only: definitions are linted, never executed. $0.02 per tool report on the FREE plan (prices read 2026-12-12). Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- CI gating for an MCP server or agent-tool catalogue: fail the build on strict-mode breakers, missing descriptions or sensitive parameters exposed to the model.
- Migrating tools to OpenAI strict mode, or porting the same tools across MCP, Anthropic and Gemini, and needing per-provider verdicts instead of trial-and-error rejections.
- Controlling token cost: spotting oversized descriptions and deep schemas via the token footprint estimate before shipping a tool list.

## When not to use it

- You need runtime behaviour tested: tools are never executed, so handler bugs, auth and upstream failures are out of scope.
- You need a guarantee a provider will accept a schema: verdicts reflect the documented rules checked here; a provider can still reject for account limits, undocumented constraints or later rule changes. Network/auth/absence-of-signal outcomes are reported as inconclusive, not as proof of failure or compatibility.
- Your tool catalogue is private or behind auth: URL inputs must be public HTTPS JSON — pass the definitions inline instead.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/agent-tool-schema-linter`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--agent-tool-schema-linter`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--agent-tool-schema-linter` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "tools": [
    {
      "name": "search_docs",
      "description": "Search public documentation by query.",
      "inputSchema": {
        "type": "object",
        "properties": {
          "query": { "type": "string", "description": "Search query" }
        },
        "required": ["query"],
        "additionalProperties": false
      }
    }
  ]
}
```

Or lint definitions served as public JSON, and pick CI report formats (`[]` disables reports):

```json
{
  "urls": ["https://example.com/tools.json"],
  "reportFormats": ["sarif", "junit", "markdown"]
}
```

Other fields: `body` (the whole input object as a JSON string; fields inside `body` take priority over top-level fields) and `contentType` (for the body form, e.g. `application/json`). URL fetches are HTTPS/port-443 only, reject URL credentials and private/reserved IPs after DNS resolution, pin the validated IP for the TLS connection (SNI preserved), revalidate redirects, strip credential headers cross-origin, and cap time/response size.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per tool, charged per tool report; error rows are not charged.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~agent-tool-schema-linter/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-11). One event: `tool-schema-report`, one linted tool — FREE $0.02, BRONZE $0.018, SILVER $0.016, GOLD/PLATINUM/DIAMOND $0.015, i.e. $20.00 per 1,000 tools on FREE down to $15.00 per 1,000 on Gold and above. Error rows are not charged. Minimum `maxTotalChargeUsd` is $0.05. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Static analysis only: tool definitions are linted, never executed, so runtime behaviour of your tools is not tested.
- Provider verdicts reflect the documented schema rules checked here; a provider can still reject a schema for reasons outside this lint (account limits, undocumented constraints, later rule changes).
- The token footprint is an estimate, not a provider-billed token count.
- URL inputs must be public HTTPS JSON; authenticated or private tool catalogues cannot be fetched — pass the definitions inline instead.
- Default run options are 256 MB and a 300-second timeout.
