# xsi Agent Skills

[Agent Skills](https://agentskills.io/specification) for xsi tools, updated 2026-12-21. New calls are sold via x402 pay-per-call APIs (USDC on Base, no account or API key): 832 routes = 77 distinct products + 755 preset configurations. Discovery: https://xsi-ai.com/llms.txt · https://api.xsi-ai.com/openapi-priority.json · MCP https://api.xsi-ai.com/mcp. Structurally invalid input is rejected free (HTTP 400), except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free); an unpaid valid POST returns HTTP 402 with the exact amount.

## Paused, not sold (HTTP 503 — do not send payment)

- [google-ads-transparency](google-ads-transparency/SKILL.md) and [ad-signals-clay](ad-signals-clay/SKILL.md): paused for source-rights review. Their skill files are paused stubs — no Apify listing, price or call instructions.
- [ai-visibility-tracker](ai-visibility-tracker/SKILL.md): BYOK route paused pending remediation. Its skill file is a paused stub — no Apify listing, price or call instructions.

## Install

- With the open-source `skills` CLI (github.com/vercel-labs/skills, which discovers `skills/<name>/SKILL.md`): `npx skills add xsi-hq/xsi-agent-tools --skill <name>`.
- Any Agent Skills client: use the folder as is (`SKILL.md` with `name` and `description` frontmatter).

## Live x402 skills

Prices read live on 2026-12-20/21; always re-read the HTTP 402 amount before paying. These routes are live but not featured; invoice-to-pay-dossier-eu is PRIORITY #1 (Tier 1) and supplier-payment-screen-eu is Priority (Tier 1), the others below are not Tier 1.

| Skill | Endpoint | What it does | Price |
|---|---|---|---|
| [invoice-to-pay-dossier-eu](invoice-to-pay-dossier-eu/SKILL.md) | `POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu` | Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim. | $0.09 per call |
| [supplier-payment-screen-eu](supplier-payment-screen-eu/SKILL.md) | `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` | One-call pre-payment screen for 1 supplier invoice: required payment (IBAN format/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat/domains/urls; advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity | $0.059 per call |
| [supplier-payment-preflight](supplier-payment-preflight/SKILL.md) | `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` | Preflight 1 supplier invoice payment: IBAN format/mod-97 checksum (masked in output), optional RF reference checksum, duplicate fingerprint vs buyer-supplied history (max 500), amount anomaly, due-date age; allow/review/block with named reasons. Limits: format/duplicate/anomaly only; no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full | $0.009 per call |
| [product-feed-validator](product-feed-validator/SKILL.md) | `POST https://api.xsi-ai.com/v1/product-feed-validator` | Validate up to 5,000 buyer-supplied JSON feed items (body max 2 MiB) in one settlement: duplicate/missing ids, title/description (description required), price/sale_price + dates, strict ISO 4217 currency, availability/condition, HTTPS links, strict GTIN, brand/identifiers, variants, shipping/returns; ready/block verdict, score (warnings count), per-item errors/warnings with suggestions (max 500 detailed), safe proposed fixes. JSON only, no feed_text/feed_url; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator | $0.03 per call |
| [token-safety-base](token-safety-base/SKILL.md) | `POST https://api.xsi-ai.com/v1/token-safety-base` | Verifiable Base token contract facts for 1 address: pinned-block bytecode/implementation hashes, ERC-20 metadata and selector presence, owner share of supply, proxy detection, privileged selectors, flags and explicit unknowns with evidence hash. Facts only, not a trading signal or safety guarantee; honeypot/liquidity/holders/source not measured; public RPC, no SLA; EOA = unknown (INSUFFICIENT_DATA); failed RPC execution not settled | $0.006 per call |
| [einvoice-diagnostic](einvoice-diagnostic/SKILL.md) | `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` | Beta pre-check of 1 UBL/CII e-invoice XML (max 512 KiB): findings with rule/severity/XPath/correction, ordered repair_plan, 64-rule (incl. BT-151) EN 16931 subset plus XRechnung BR-DE, explicit rules_not_evaluated. Not official, not full EN 16931/XRechnung/Peppol/Factur-X validation; malformed/DOCTYPE/non-invoice XML in a valid envelope is charged | $0.02 per call |

## Live skill kept for reference

| Skill | Actor | What it does | Base price |
|---|---|---|---|
| [agent-readiness-audit](agent-readiness-audit/SKILL.md) | [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit) | Audits whether AI assistants, AI search crawlers and AI shopping agents can read a website: 20 checks on AI crawler rules in robots.txt, bot walls, content without JavaScript, schema.org Product/Offer, llms.txt, sitemap, noindex/nosnippet, speed and MCP/OpenAPI discovery, with a 0-100 score and fixes | $0.004 per `domain-audited` (FREE plan) |

## Paid on Apify, no Base USDC wallet

These three Actors are public and paid on Apify, pay per event. Running them needs an Apify account; it does not require a Base USDC wallet. Prices read from the public Apify API on 2026-12-25 10:27 Europe/Brussels (FREE plan).

| Skill | Actor | What it does | Base price |
|---|---|---|---|
| [pdf-to-markdown](pdf-to-markdown/SKILL.md) | [PDF to Markdown for AI & RAG: Tables, OCR, Chunks](https://apify.com/xsi/pdf-to-markdown) | Converts PDF files to Markdown for LLMs and RAG: headings, lists, tables, 2-column reading order, page-cited chunks, OCR for scanned pages | $0.002 per `pdf-converted` (FREE plan) |
| [sitemap-url-extractor](sitemap-url-extractor/SKILL.md) | [Sitemap URL Extractor: All URLs, Lastmod & Status](https://apify.com/xsi/sitemap-url-extractor) | Extracts every URL of a website from its sitemaps, with lastmod and an optional live HTTP status check | $0.0002 per `url` (FREE plan) |
| [ats-jobs-api](ats-jobs-api/SKILL.md) | [Career Site Jobs API: Company Job Postings Feed](https://apify.com/xsi/ats-jobs-api) | Live job postings from company career sites (Greenhouse, Lever, Ashby, Workable) as structured records | $0.0025 per `job` (FREE plan) |

Prices change: the live skill states the date its price was read. Website: https://github.com/xsi-hq/xsi-agent-tools/tree/main/skills
