---
name: c2pa-ai-disclosure-validator
description: "Checks whether AI-content provenance signals survive publication on public pages: C2PA/Content Credentials mentions and manifest links, IPTC digitalSourceType (incl. trainedAlgorithmicMedia), visible AI-generated disclosure text, schema.org CreativeWork/ImageObject/VideoObject JSON-LD, generator and provenance/creator/credit metadata, media count, plus an original-vs-published diff of signals lost or gained after CDN/social re-encoding, with SARIF/JUnit/Markdown CI reports. Signal detection only, no cryptographic manifest validation. $0.02 per URL or pair report on the FREE plan; error rows are not charged."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/c2pa-ai-disclosure-validator
  store-url: https://apify.com/xsi/c2pa-ai-disclosure-validator
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# C2PA & AI Disclosure Validator: Credentials, IPTC, Diff

Apify Actor `xsi/c2pa-ai-disclosure-validator` by xsi. Store page: https://apify.com/xsi/c2pa-ai-disclosure-validator

Give it public page URLs (or original→published pairs) and get one row per URL/pair: `score`, `signals{}`, `signals_found[]`, `manifest_links[]`, `json_ld_types[]`, `media_count` and `recommendations[]`; pairs add `signals_lost[]` / `signals_gained[]`. Checks cover C2PA / Content Credentials mentions and extracted manifest links, IPTC `digitalSourceType` including `trainedAlgorithmicMedia`, visible AI-generated disclosure text, schema.org CreativeWork/ImageObject/VideoObject JSON-LD types, generator meta, provenance/creator/credit metadata and media count. Each row also carries CI reports (`reports.sarif`, `reports.junit`, `reports.markdown`) by default. Signal detection only: absence of signals does not prove content is human-made, AI-made or non-compliant, and manifests are not cryptographically validated. $0.02 per URL or pair report on the FREE plan (prices read 2026-12-12). Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- Publisher provenance QA: verifying that Content Credentials, IPTC source-type and disclosure text are actually present on the published page, not just in the source asset.
- CDN/social stripping detection: diffing an original against its published version to see which provenance signals were lost or gained after re-encoding.
- EU AI Act transparency readiness and brand-safety audits: collecting technical evidence of disclosure signals across many public URLs, with CI reports to gate a publishing pipeline.

## When not to use it

- You need cryptographic proof: C2PA manifests are not validated and signer identity is not verified; manifest links are extracted for your own validation step.
- You need a legal compliance determination: this report is technical evidence, not legal advice, and absence of signals proves neither compliance nor non-compliance.
- The pages are private or behind authentication/bot walls, or not HTTPS: they cannot be checked and come back as inconclusive/error rows. Network/auth/absence-of-signal outcomes are reported as inconclusive, not as proof of failure, authenticity or compliance.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/c2pa-ai-disclosure-validator`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--c2pa-ai-disclosure-validator`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--c2pa-ai-disclosure-validator` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "urls": ["https://example.com/article-with-ai-image"]
}
```

Or diff originals against their published versions, and pick CI report formats (`[]` disables reports):

```json
{
  "pairs": [
    {
      "label": "hero-image",
      "originalUrl": "https://example.com/original",
      "publishedUrl": "https://example.com/published"
    }
  ],
  "reportFormats": ["sarif", "junit", "markdown"]
}
```

Other fields: `url` (single public page URL, alternative to `urls`), `body` (the whole input object as a JSON string; fields inside `body` take priority over top-level fields) and `contentType` (for the body form, e.g. `application/json`). Outbound fetches are HTTPS/port-443 only, reject URL credentials and private/reserved IPs after DNS resolution, pin the validated IP for the TLS connection (SNI preserved), revalidate redirects, strip credential headers cross-origin, and cap time/response size.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per URL or pair, charged per report; error rows are not charged.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~c2pa-ai-disclosure-validator/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-11). One event: `disclosure-report`, one URL or pair report — FREE $0.02, BRONZE $0.018, SILVER $0.016, GOLD/PLATINUM/DIAMOND $0.015, i.e. $20.00 per 1,000 reports on FREE down to $15.00 per 1,000 on Gold and above. Error rows are not charged. Minimum `maxTotalChargeUsd` is $0.05. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Signal detection only: only provenance/disclosure signals observable on public pages are reported; absence of signals does not prove content is human-made, AI-made, or non-compliant.
- No cryptographic validation of C2PA manifests and no signer-identity verification; use the extracted `manifest_links[]` for your own validation step.
- Pages behind authentication, bot walls or non-HTTPS URLs cannot be checked and are reported as inconclusive/error rows.
- A legal compliance determination (for example under the EU AI Act) remains your responsibility; this report is technical evidence, not legal advice.
- Default run options are 256 MB and a 300-second timeout.
