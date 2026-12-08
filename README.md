# XSI-Ai Agent Tools

Pay-per-use data tools for AI agents, RAG pipelines and growth teams, published by **xsi** on the [Apify Store](https://apify.com/xsi).
Every tool uses public or official sources only (no logins, no CAPTCHA bypass), charges only for results (errors are free), has no start fee and works through the Apify API, **MCP**, Zapier, Make, n8n and LangChain.

**10 public tools.** Prices below are the base (FREE plan) price per result; higher Apify plans pay less. Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.

## Use them from any MCP client

Example bundle (Apify MCP server, Streamable HTTP):

```json
{
  "mcpServers": {
    "xsi-agent-tools": {
      "url": "https://mcp.apify.com?tools=xsi/ad-signals-clay,xsi/ai-visibility-tracker,xsi/agent-readiness-audit",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

One tool only: `https://mcp.apify.com?tools=xsi/<tool-name>`. Google Ads Transparency is not in the three-tool bundle above; call it on its own via the Apify MCP server, `https://mcp.apify.com?tools=xsi/google-ads-transparency` (same Apify token; see [google-ads-transparency-mcp](https://github.com/xsi-hq/google-ads-transparency-mcp)). Get a token at https://console.apify.com/settings/integrations (the free plan includes monthly credit). Agents without an account can buy a capped prepaid token with x402 or a card at https://agi.apify.com.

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


## Jobs, company and pricing data

| Tool | What it does | Price |
|---|---|---|
| [Career Site Jobs API: Company Job Postings Feed](https://apify.com/xsi/ats-jobs-api) | Live jobs from Greenhouse, Lever, Ashby and Workable career sites: salary, remote, Markdown, only-new alerts. | $2.50 / 1,000 jobs |
| [Official Company Registries: France SIRENE + GLEIF LEI](https://apify.com/xsi/official-company-registries) | Official company records from France's SIRENE and GLEIF LEI: legal name, status, office, activity, LEI. | $0.0035 per company |
| [SaaS Pricing Page Extractor: plans, prices & limits to JSON](https://apify.com/xsi/saas-pricing-page-extractor) | Extract plans, prices, currency, billing period, limits, free tier, trial and enterprise flags from SaaS pricing pages as stable JSON. | $5 / 1,000 pages, failures free |

## Developer tools and official sources

| Tool | What it does | Price |
|---|---|---|
| [MCP Tool Change & Agent Skills Security Monitor](https://apify.com/xsi/mcp-tool-change-monitor) | Watch MCP tools for rug-pulls and poisoning; audit public Agent Skills (SKILL.md) and alert on changes. | $0.001 per check, $0.01 per skill; unchanged free |
| [Federal Register and eCFR for AI Agents](https://apify.com/xsi/federal-register-ecfr-for-agents) | Official US Federal Register documents and in-force eCFR sections as Markdown for AI agents. No API key. Errors free. Not legal advice. | See Store listing |
| [OpenAPI Spec Finder & Breaking-Change Diff + Agent Tools](https://apify.com/xsi/openapi-spec-finder-diff) | Find OpenAPI/Swagger specs, or compare two specs: breaking vs non-breaking changes, plus MCP, OpenAI and Anthropic tool definitions. | $3 / 1,000 |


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

Machine-readable descriptions: [llms.txt](llms.txt) · [llms-full.txt](llms-full.txt) · MCP registry entry: [server.json](server.json) · [API docs (ARA via Apify)](https://tools.xsi-ai.com/api/). Updated 2026-12-08.

License of this repository: MIT. The tools themselves run on Apify under the Apify terms.

## Guides and research

Website: https://tools.xsi-ai.com/

- [Is there a Google Ads Transparency Center API? 6 ways to get the data (2026)](https://tools.xsi-ai.com/guides/google-ads-transparency-api.html)
- [Best tools to test a brand’s AI visibility in 2026 (brand mentions in AI answers)](https://tools.xsi-ai.com/guides/best-ai-visibility-trackers.html)
- [How to check if your website is ready for AI agents (llms.txt, GPTBot, schema)](https://tools.xsi-ai.com/guides/website-ai-agent-readiness.html)
- [Calling the AI Agent Readiness Audit through Apify (REST and MCP)](https://tools.xsi-ai.com/api/)
- [Which AI and SaaS companies advertise on Google? 50 companies checked (Nov 2026)](https://tools.xsi-ai.com/research/google-ads-ai-saas-2026-11.html) (CC BY 4.0)
- [Are big e-commerce sites ready for AI agents? 20 sites audited (Nov 2026)](https://tools.xsi-ai.com/research/agent-readiness-ecommerce-2026-11.html) (CC BY 4.0)

## Agent Skills

[Agent Skills](https://agentskills.io/specification) for the flagship tools in [`skills/`](skills/README.md) (when to use it, Apify MCP `call-actor` example, exact pay-per-event prices, limits). Web: https://tools.xsi-ai.com/skills/index.html

_xsi is an independent publisher of pay-per-result data tools for AI agents, RAG pipelines and growth teams, available as Actors on the Apify Store. Every xsi tool uses public or official data sources, charges only for results (errors are free, no start fee) and works over MCP, the Apify API, Zapier, Make and n8n._
