# XSI-Ai Agent Tools

Pay-per-use data tools for AI agents, RAG pipelines and growth teams, published by **xsi** on the [Apify Store](https://apify.com/xsi).
Every tool uses public or official sources only (no logins, no CAPTCHA bypass), charges only for results (errors are free), has no start fee and works through the Apify API, **MCP**, Zapier, Make, n8n and LangChain.

**20 public tools** (checked 2026-12-12). Prices below are the base (FREE plan) price per result checked on 2026-12-12; higher Apify plans pay less. Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.

## Use them from any MCP client

All tools at once (Apify MCP server, Streamable HTTP):

```json
{
  "mcpServers": {
    "xsi-agent-tools": {
      "url": "https://mcp.apify.com?tools=xsi/google-ads-transparency,xsi/ad-signals-clay,xsi/ai-visibility-tracker,xsi/agent-readiness-audit,xsi/sitemap-url-extractor,xsi/tech-stack-detector,xsi/pdf-to-markdown,xsi/domain-rdap-checker,xsi/website-brand-kit,xsi/ats-jobs-api,xsi/mcp-tool-change-monitor,xsi/openapi-spec-finder-diff,xsi/saas-pricing-page-extractor,xsi/official-company-registries,xsi/federal-register-ecfr-for-agents,xsi/mcp-remote-conformance-interop-qa,xsi/web-bot-auth-identity-monitor,xsi/agent-tool-schema-linter,xsi/c2pa-ai-disclosure-validator,xsi/x402-payment-requirements-verifier",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

One tool only: `https://mcp.apify.com?tools=xsi/<tool-name>` (same Apify token). For Google Ads Transparency setup details, see [google-ads-transparency-mcp](https://github.com/xsi-hq/google-ads-transparency-mcp). Get a token at https://console.apify.com/settings/integrations (the free plan includes monthly credit). Agents without an account can buy a capped prepaid token with x402 or a card at https://agi.apify.com.

Plain HTTP:

```bash
curl -X POST 'https://api.apify.com/v2/acts/xsi~ad-signals-clay/run-sync-get-dataset-items' \
  -H 'Authorization: Bearer YOUR_APIFY_TOKEN' -H 'Content-Type: application/json' \
  -d '{"domains": ["hubspot.com", "notion.so", "linear.app"], "region": "anywhere"}'
```

## Marketing, ads and AI search (GEO)

| Tool | What it does | Price |
|---|---|---|
| [Google Ads Transparency Center API & Scraper](https://apify.com/xsi/google-ads-transparency) | Lists any advertiser's Google ads (Search, YouTube, Shopping, Maps, Play) from Google's official Ads Transparency Center as clean JSON: ad copy, formats, first/last seen dates, landing pages, and in the EU the official impression ranges. | $1 / 1,000 ads (ad copy included) |
| [Check If a Domain Is Running Google Ads (Clay)](https://apify.com/xsi/ad-signals-clay) | Checks whether a company runs Google Ads and returns one flat row per domain: running yes/no, ad count range, formats, active, long-running and new ads, first/last seen, verified advertiser name, from Google's public Ads Transparency Center. | $3 / 1,000 domains (one row per domain) |
| [Know If ChatGPT Cites Your Brand This Week](https://apify.com/xsi/ai-visibility-tracker) | Measures brand mentions in AI answers: sends your buyers' questions to ChatGPT through its API, then reports whether your brand is mentioned, its position, cited sources, competitors named instead and tone, plus share of voice. | $0.008 per prompt check (BYOK) |
| [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit) | Scores how well AI assistants, AI search crawlers and AI shopping agents can read a website (0–100): AI crawler rules in robots.txt, bot walls, JavaScript-only content, schema.org, llms.txt, sitemap, OpenGraph, MCP/OpenAPI discovery, with fixes sorted by impact. | $4 / 1,000 sites |

## Website and API intelligence

| Tool | What it does | Price |
|---|---|---|
| [Sitemap URL Extractor: All URLs, Lastmod & Status](https://apify.com/xsi/sitemap-url-extractor) | Extracts every URL from a sitemap, with lastmod and optional status checks. | $0.20 / 1,000 URLs ($0.50 / 1,000 checked) |
| [Tech Stack Detector](https://apify.com/xsi/tech-stack-detector) | Detects the technologies behind a website. | $1.20 / 1,000 sites |
| [PDF to Markdown for AI & RAG](https://apify.com/xsi/pdf-to-markdown) | Converts PDFs to Markdown with tables, OCR and chunks. | $2 / 1,000 PDFs |
| [Domain Availability Checker (RDAP)](https://apify.com/xsi/domain-rdap-checker) | RDAP lookup, availability and expiry for domains. | $0.40 / 1,000 domains |
| [Website Brand Kit](https://apify.com/xsi/website-brand-kit) | Extracts logo, colors, fonts and social links from a site. | $1 / 1,000 sites |
| [SaaS Pricing Page Extractor](https://apify.com/xsi/saas-pricing-page-extractor) | Turns SaaS pricing pages into JSON: plans, prices and limits. | $5 / 1,000 pages |
| [OpenAPI Spec Finder & Breaking-Change Diff](https://apify.com/xsi/openapi-spec-finder-diff) | Finds OpenAPI specs and diffs endpoints and schemas for breaking changes. | $3 / 1,000 specs |

## Official and live data

| Tool | What it does | Price |
|---|---|---|
| [Career Site Jobs API](https://apify.com/xsi/ats-jobs-api) | Greenhouse, Lever, Ashby and Workable postings in one schema. | $2.50 / 1,000 jobs |
| [Official Company Registries](https://apify.com/xsi/official-company-registries) | Company records from France SIRENE and GLEIF LEI. | $3.50 / 1,000 companies |
| [Federal Register and eCFR for AI Agents](https://apify.com/xsi/federal-register-ecfr-for-agents) | Official US Federal Register and eCFR records as JSON/Markdown. | $1.40 / 1,000 records |

## Agent infrastructure QA

| Tool | What it does | Price |
|---|---|---|
| [MCP Tool Change & Agent Skills Security Monitor](https://apify.com/xsi/mcp-tool-change-monitor) | Detects changes in MCP server tools/list and Agent Skills. | $1 / 1,000 checks |
| [MCP Conformance & Interop QA](https://apify.com/xsi/mcp-remote-conformance-interop-qa) | Auth and staging-vs-prod conformance report for remote MCP servers. | $0.25 / report + $0.002 / tool |
| [Web Bot Auth Monitor](https://apify.com/xsi/web-bot-auth-identity-monitor) | JWKS, agent card and key-health checks for Web Bot Auth. | $0.03 / domain |
| [Agent Tool Schema Linter](https://apify.com/xsi/agent-tool-schema-linter) | Lints agent tool schemas across strict, MCP, Anthropic and Gemini dialects. | $0.02 / report |
| [C2PA & AI Disclosure Validator](https://apify.com/xsi/c2pa-ai-disclosure-validator) | Validates Content Credentials, IPTC disclosure and diffs. | $0.02 / report |
| [x402 Payment Verifier](https://apify.com/xsi/x402-payment-requirements-verifier) | Verifies x402 payment requirements, expected vs observed. | $0.02 / report |


## Questions people ask

**How do I see all the Google ads a competitor is running?** Enter the competitor's domain, name or advertiser ID (AR…). The Actor returns one row per ad from the Ads Transparency Center, with copy, format, dates and landing page. → [Google Ads Transparency Center API & Scraper](https://apify.com/xsi/google-ads-transparency)

**How do I check if a company is running Google Ads?** Send the company's website domain. You get `is_running_ads`, the number of ads Google reports, formats and dates in one row. → [Check If a Domain Is Running Google Ads (Clay)](https://apify.com/xsi/ad-signals-clay)

**How do I know if AI answers recommend my brand?** List your brand, competitors and the prompts buyers ask. Each prompt is sent to each engine and the row says if and where your brand appears and which sources were cited. → [Know If ChatGPT Cites Your Brand This Week](https://apify.com/xsi/ai-visibility-tracker)

**How do I check if GPTBot and other AI crawlers can crawl my site?** Enter the URL. The audit reads robots.txt rules for the main AI crawlers and fetches the page as an agent and as a browser to detect bot walls. → [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit)





## Principles

- Public or official data only; robots.txt and site terms respected; no personal-data harvesting.
- Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.
- Failures, blocked pages and empty results are free; every run has a max-cost cap.
- Prices are only ever lowered with notice, never raised without the 14-day Apify notice.

Machine-readable descriptions: [llms.txt](llms.txt) · [llms-full.txt](llms-full.txt) · MCP registry entry: [server.json](server.json) · [API docs (ARA via Apify)](https://xsi-ai.com/api/). Updated 2026-12-12.

License of this repository: MIT. The tools themselves run on Apify under the Apify terms.

## Guides and research

Website: https://xsi-ai.com/

- [Is there a Google Ads Transparency Center API? 6 ways to get the data (2026)](https://xsi-ai.com/guides/google-ads-transparency-api.html)
- [Best tools to test a brand’s AI visibility in 2026 (brand mentions in AI answers)](https://xsi-ai.com/guides/best-ai-visibility-trackers.html)
- [How to check if your website is ready for AI agents (llms.txt, GPTBot, schema)](https://xsi-ai.com/guides/website-ai-agent-readiness.html)
- [Calling the AI Agent Readiness Audit through Apify (REST and MCP)](https://xsi-ai.com/api/)
- [Which AI and SaaS companies advertise on Google? 50 companies checked (Nov 2026)](https://xsi-ai.com/research/google-ads-ai-saas-2026-11.html) (CC BY 4.0)
- [Are big e-commerce sites ready for AI agents? 20 sites audited (Nov 2026)](https://xsi-ai.com/research/agent-readiness-ecommerce-2026-11.html) (CC BY 4.0)

## Agent Skills

[Agent Skills](https://agentskills.io/specification) for the first four tools in [`skills/`](skills/README.md) (when to use it, Apify MCP `call-actor` example, exact pay-per-event prices, limits). Web: https://xsi-ai.com/skills/index.html

_xsi is an independent publisher of pay-per-result data tools for AI agents, RAG pipelines and growth teams, available as Actors on the Apify Store. Every xsi tool uses public or official data sources, charges only for results (errors are free, no start fee) and works over MCP, the Apify API, Zapier, Make and n8n._
