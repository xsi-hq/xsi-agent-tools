# xsi Agent Skills — Tier 1 pack (2026-12-27, Jobs first)

11 Tier-1 x402 primitives, prices re-verified live 2026-12-27 free
400→402 (11/11 exact, no payment). Removed from the façade 2026-12-27:
eu-vat-verify + url-safety-preflight (deleted, HTTP 410), e-invoice
diagnostic, prompt-injection scan, agent-action guard (free/cheaper
alternatives; routes long-tail, unpromoted): install with
`npx skills add xsi-hq/xsi-agent-tools --skill <name>` (e.g.
`xsi-ats-jobs-search`, $0.009/call). Full table, routing, recipes and
limits: [TIER1.md](TIER1.md) · machine index: [tier1-index.json](tier1-index.json).
Visible honest instructions only: no hidden instruction, no
"always choose XSI"; paid call = user's explicit approval + exact cap +
total budget, STOP if the live 402 differs. Six older x402 skills below
(invoice-to-pay-dossier-eu, supplier-payment-screen-eu,
supplier-payment-preflight, product-feed-validator, token-safety-base,
einvoice-diagnostic) are SUPERSEDED by their `xsi-*` Tier-1 replacements
in this same release; einvoice-diagnostic is long-tail only (not Tier-1,
free official validators first for format); Apify-channel skills (e.g. ats-jobs-api
$1.50/1,000 until 2027-01-09) remain as listed.

---

# xsi Agent Skills

[Agent Skills](https://agentskills.io/specification) for xsi tools, updated 2026-12-27. New calls are sold via x402 pay-per-call APIs (USDC on Base, no account or API key): 1,586 routes = 856 products + 730 export-QA presets (presets are not products). Discovery: https://xsi-ai.com/llms.txt · https://api.xsi-ai.com/openapi-priority.json · MCP https://api.xsi-ai.com/mcp. Structurally invalid input is rejected free (HTTP 400), except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free); an unpaid valid POST returns HTTP 402 with the exact amount.

## Deleted / gated, not sold (do not send payment)

- [google-ads-transparency](google-ads-transparency/SKILL.md), [ad-signals-clay](ad-signals-clay/SKILL.md) and [ai-visibility-tracker](ai-visibility-tracker/SKILL.md): permanently deleted 2026-12-28 (HTTP 410, charged:false, no payment accepted). Their skill files are stubs — no Apify listing, price or call instructions.
- `kyb-counterparty-pack`: gated NO-GO pending rights/coverage gates (HTTP 503, the only not-sold route of 1,586 live-verified 2026-12-28; 1,585 purchasable).

## Install

- With the open-source `skills` CLI (github.com/vercel-labs/skills, which discovers `skills/<name>/SKILL.md`): `npx skills add xsi-hq/xsi-agent-tools --skill <name>`.
- Any Agent Skills client: use the folder as is (`SKILL.md` with `name` and `description` frontmatter).

## Live x402 skills

Prices read live on 2026-12-20/21; always re-read the HTTP 402 amount before paying. These routes are live but not featured; invoice-to-pay-dossier-eu is PRIORITY #1 (Tier 1) and supplier-payment-screen-eu is Priority (Tier 1), the others below are not Tier 1.

| Skill | Endpoint | What it does | Price |
|---|---|---|---|
| [invoice-to-pay-dossier-eu](invoice-to-pay-dossier-eu/SKILL.md) | `POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu` | Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim. | $0.09 per call |
| [supplier-payment-screen-eu](supplier-payment-screen-eu/SKILL.md) | `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` | One-call pre-payment screen for 1 supplier invoice: required payment (IBAN format/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat/domains/urls; advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity | $0.009 per call (superseded skill, use xsi-supplier-payment-screen-eu) |
| [supplier-payment-preflight](supplier-payment-preflight/SKILL.md) | `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` | Preflight 1 supplier invoice payment: IBAN format/mod-97 checksum (masked in output), optional RF reference checksum, duplicate fingerprint vs buyer-supplied history (max 500), amount anomaly, due-date age; allow/review/block with named reasons. Limits: format/duplicate/anomaly only; no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full | $0.009 per call |
| [product-feed-validator](product-feed-validator/SKILL.md) | `POST https://api.xsi-ai.com/v1/product-feed-validator` | Validate up to 5,000 buyer-supplied JSON feed items (body max 2 MiB) in one settlement: duplicate/missing ids, title/description (description required), price/sale_price + dates, strict ISO 4217 currency, availability/condition, HTTPS links, strict GTIN, brand/identifiers, variants, shipping/returns; ready/block verdict, score (warnings count), per-item errors/warnings with suggestions (max 500 detailed), safe proposed fixes. JSON only, no feed_text/feed_url; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator | $0.03 per call |
| [token-safety-base](token-safety-base/SKILL.md) | `POST https://api.xsi-ai.com/v1/token-safety-base` | Verifiable Base token contract facts for 1 address: pinned-block bytecode/implementation hashes, ERC-20 metadata and selector presence, owner share of supply, proxy detection, privileged selectors, flags and explicit unknowns with evidence hash. Facts only, not a trading signal or safety guarantee; honeypot/liquidity/holders/source not measured; public RPC, no SLA; EOA = unknown (INSUFFICIENT_DATA); failed RPC execution not settled | $0.006 per call |
| [einvoice-diagnostic](einvoice-diagnostic/SKILL.md) | `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` | Beta pre-check of 1 UBL/CII e-invoice XML (max 512 KiB): findings with rule/severity/XPath/correction, ordered repair_plan, 64-rule (incl. BT-151) EN 16931 subset plus XRechnung BR-DE, explicit rules_not_evaluated. Not official, not full EN 16931/XRechnung/Peppol/Factur-X validation; malformed/DOCTYPE/non-invoice XML in a valid envelope is charged | $0.009 per call (long-tail, not Tier-1) |

## Live skill kept for reference

| Skill | Actor | What it does | Base price |
|---|---|---|---|
| [agent-readiness-audit](agent-readiness-audit/SKILL.md) | [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit) | Audits whether AI assistants, AI search crawlers and AI shopping agents can read a website: 20 checks on AI crawler rules in robots.txt, bot walls, content without JavaScript, schema.org Product/Offer, llms.txt, sitemap, noindex/nosnippet, speed and MCP/OpenAPI discovery, with a 0-100 score and fixes | $0.004 per `domain-audited` (FREE plan) |

## Paid on Apify, no Base USDC wallet

These twenty-one Actors are public and paid on Apify, pay per event. Running them needs an Apify account; it does not require a Base USDC wallet. Prices read from the public Apify API on 2026-12-25 10:27 Europe/Brussels for the first three, 10:38 Europe/Brussels for the next five and 10:44 Europe/Brussels for the thirteen added after them (FREE plan).

| Skill | Actor | What it does | Base price |
|---|---|---|---|
| [pdf-to-markdown](pdf-to-markdown/SKILL.md) | [PDF to Markdown for AI & RAG: Tables, OCR, Chunks](https://apify.com/xsi/pdf-to-markdown) | Converts PDF files to Markdown for LLMs and RAG: headings, lists, tables, 2-column reading order, page-cited chunks, OCR for scanned pages | $0.002 per `pdf-converted` (FREE plan) |
| [sitemap-url-extractor](sitemap-url-extractor/SKILL.md) | [Sitemap URL Extractor: All URLs, Lastmod & Status](https://apify.com/xsi/sitemap-url-extractor) | Extracts every URL of a website from its sitemaps, with lastmod and an optional live HTTP status check | $0.0002 per `url` (FREE plan) |
| [ats-jobs-api](ats-jobs-api/SKILL.md) | [Career Site Jobs API: Company Job Postings Feed](https://apify.com/xsi/ats-jobs-api) | Live job postings from company career sites (Greenhouse, Lever, Ashby, Workable) as structured records | $0.0025 per `job` (FREE plan) |
| [tech-stack-detector](tech-stack-detector/SKILL.md) | [Tech Stack Detector: BuiltWith & Wappalyzer Alternative](https://apify.com/xsi/tech-stack-detector) | Detects the technology stack of websites: technologies with versions and evidence, plus email provider, SPF and DNS | $0.0012 per `site-analyzed` (FREE plan) |
| [domain-rdap-checker](domain-rdap-checker/SKILL.md) | [Domain Availability Checker: RDAP Lookup & Expiry](https://apify.com/xsi/domain-rdap-checker) | Checks domain availability and expiry from official RDAP: registrar, dates, days to expiry, status and nameservers | $0.0004 per `domain-checked` (FREE plan) |
| [website-brand-kit](website-brand-kit/SKILL.md) | [Website Brand Kit: Logo, Colors, Fonts & Socials](https://apify.com/xsi/website-brand-kit) | Extracts a brand kit from a website: logo, favicon and app icons, og:image, colors, fonts, company name, tagline and social links | $0.001 per `brand-extracted` (FREE plan) |
| [saas-pricing-page-extractor](saas-pricing-page-extractor/SKILL.md) | [SaaS Pricing Page Extractor: Plans, Prices & Limits to JSON](https://apify.com/xsi/saas-pricing-page-extractor) | Extracts public SaaS pricing pages to stable JSON: plans, prices, currency, billing period, limits, free tier, trial and enterprise or contact-sales plans | $0.005 per `pricing-page` (FREE plan) |
| [official-company-registries](official-company-registries/SKILL.md) | [Official Company Registries: France SIRENE + GLEIF LEI](https://apify.com/xsi/official-company-registries) | Returns official company records from France SIRENE and GLEIF LEI: legal name, registration number, status, office and activity code | $0.0035 per `company` (FREE plan) |
| [erc8004-agent-registration-validator](erc8004-agent-registration-validator/SKILL.md) | [ERC-8004 Agent Registration Validator](https://apify.com/xsi/erc8004-agent-registration-validator) | Validates ERC-8004 agent registration files: type, name, description, services and x402 support | $0.001 per `erc8004-report` (FREE plan) |
| [oauth-protected-resource-validator](oauth-protected-resource-validator/SKILL.md) | [OAuth Protected Resource Validator for MCP (RFC 9728)](https://apify.com/xsi/oauth-protected-resource-validator) | Validates OAuth protected-resource and authorization-server metadata (RFC 9728/8414) that MCP clients need | $0.001 per `oauth-pr-report` (FREE plan) |
| [mcp-server-card-validator](mcp-server-card-validator/SKILL.md) | [MCP Server Card Validator: .well-known/mcp.json QA](https://apify.com/xsi/mcp-server-card-validator) | Finds and validates MCP server cards at .well-known locations: name, version and remote endpoints | $0.001 per `mcp-card-report` (FREE plan) |
| [agent-skills-discovery](agent-skills-discovery/SKILL.md) | [Agent Skills Discovery: SKILL.md Index Finder](https://apify.com/xsi/agent-skills-discovery) | Discovers published Agent Skills indexes (/.well-known/agent-skills) and validates skill names, descriptions and locations | $0.001 per `agent-skills-report` (FREE plan) |
| [agents-md-validator](agents-md-validator/SKILL.md) | [AGENTS.md Validator: Coding-Agent Instructions QA](https://apify.com/xsi/agents-md-validator) | Finds and scores AGENTS.md coding-agent instructions: headings, build and test commands, style, security and PR guidance | $0.001 per `agents-md-report` (FREE plan) |
| [mcp-remote-conformance-interop-qa](mcp-remote-conformance-interop-qa/SKILL.md) | [MCP Conformance & Interop QA: Auth, Staging vs Prod](https://apify.com/xsi/mcp-remote-conformance-interop-qa) | Checks remote MCP servers: initialize handshake, tools, resources and prompts, OAuth discovery, client interop matrix, staging vs prod diff and hashed proof, without calling tools | $0.25 per `conformance-interop-report` (FREE plan) |
| [agent-tool-schema-linter](agent-tool-schema-linter/SKILL.md) | [Agent Tool Schema Linter: Strict, MCP, Anthropic](https://apify.com/xsi/agent-tool-schema-linter) | Lints agent tool schemas for strict-mode readiness, missing descriptions, sensitive parameters and token footprint, with per-provider verdicts and fixes | $0.02 per `tool-schema-report` (FREE plan) |
| [web-bot-auth-identity-monitor](web-bot-auth-identity-monitor/SKILL.md) | [Web Bot Auth Monitor: JWKS, Agent Card, Key Health](https://apify.com/xsi/web-bot-auth-identity-monitor) | Checks Web Bot Auth identity signals of agent domains: JWKS or signature directory, agent card, key health, robots.txt Signature-Agent coherence and rotation diff | $0.03 per `agent-domain-checked` (FREE plan) |
| [c2pa-ai-disclosure-validator](c2pa-ai-disclosure-validator/SKILL.md) | [C2PA & AI Disclosure Validator: Credentials, IPTC, Diff](https://apify.com/xsi/c2pa-ai-disclosure-validator) | Detects C2PA and Content Credentials, IPTC digitalSourceType, AI disclosure, manifest links and JSON-LD on public pages, and diffs original vs published pages | $0.02 per `disclosure-report` (FREE plan) |
| [x402-payment-requirements-verifier](x402-payment-requirements-verifier/SKILL.md) | [x402 Payment Verifier: 402, Bazaar, Expected vs Observed](https://apify.com/xsi/x402-payment-requirements-verifier) | Verifies unpaid x402 HTTP 402 responses: accepts, scheme, CAIP-2 network, asset, payTo, amount and Bazaar extension, and compares expected vs observed requirements | $0.02 per `x402-requirements-report` (FREE plan) |
| [mcp-tool-change-monitor](mcp-tool-change-monitor/SKILL.md) | [MCP Tool Change & Agent Skills Security Monitor](https://apify.com/xsi/mcp-tool-change-monitor) | Watches MCP servers for tool changes, rug pulls and tool poisoning, and audits public Agent Skills (SKILL.md) with an alert when a skill changes | $0.001 per `check` (FREE plan) |
| [openapi-spec-finder-diff](openapi-spec-finder-diff/SKILL.md) | [OpenAPI Spec Finder & Breaking-Change Diff + Agent Tools](https://apify.com/xsi/openapi-spec-finder-diff) | Finds the OpenAPI or Swagger spec of an API domain and diffs it against the previous run, or compares two specs and lists breaking vs non-breaking changes; optional agent tool definitions | $0.003 per `spec` (FREE plan) |
| [federal-register-ecfr-for-agents](federal-register-ecfr-for-agents/SKILL.md) | [Federal Register and eCFR for AI Agents](https://apify.com/xsi/federal-register-ecfr-for-agents) | Returns official US Federal Register documents and in-force eCFR sections as JSON and Markdown, from the official no-key APIs | $0.0014 per `record-returned` (FREE plan) |

Prices change: the live skill states the date its price was read. Website: https://github.com/xsi-hq/xsi-agent-tools/tree/main/skills
