# xsi Agent Skills

Agent Skills for 19 of the public xsi Actors on the Apify Store (19 skills, updated 2026-12-12). xsi now publishes 20 public tools (see the [catalog](../README.md)); the other 1 is callable the same way via MCP (`https://mcp.apify.com?tools=xsi/<actor>`) and do not have a SKILL.md yet. Each `SKILL.md` says when to use the tool and when not to, shows a `call-actor` example for the [Apify MCP server](https://docs.apify.com/platform/integrations/mcp), lists the exact pay-per-event prices read from the public Apify API, and the tool's limits.

## Install

- With the open-source `skills` CLI (github.com/vercel-labs/skills, which discovers `skills/<name>/SKILL.md`): `npx skills add xsi-hq/xsi-agent-tools --skill <name>`.
- Any Agent Skills client: use the folder as is (`SKILL.md` with `name` and `description` frontmatter).
- The tools themselves run on Apify: connect `https://mcp.apify.com` (OAuth) or pin tools with `?tools=xsi/<actor>`.

## Skills

| Skill | Actor | What it does | Base price |
|---|---|---|---|
| [ad-signals-clay](ad-signals-clay/SKILL.md) | [Check If a Domain Is Running Google Ads (Clay)](https://apify.com/xsi/ad-signals-clay) | Checks whether a company (by domain) is running Google Ads and returns one flat row per domain: running or not, ad count range, formats, first/last seen, new launches, advertiser name and Transparency Center link | $0.003 per `domain-checked` (FREE plan) |
| [agent-readiness-audit](agent-readiness-audit/SKILL.md) | [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit) | Audits whether AI assistants, AI search crawlers and AI shopping agents can read a website: 20 checks on AI crawler rules in robots.txt, bot walls, content without JavaScript, schema.org Product/Offer, llms.txt, sitemap, noindex/nosnippet, speed and MCP/OpenAPI discovery, with a 0-100 score and fixes | $0.004 per `domain-audited` (FREE plan) |
| [ai-visibility-tracker](ai-visibility-tracker/SKILL.md) | [Know If ChatGPT Cites Your Brand This Week](https://apify.com/xsi/ai-visibility-tracker) | Measures brand mentions in AI answers: whether a brand is mentioned, ranked and cited when buyers' prompts are sent to ChatGPT, with share of voice against named competitors, citations, sentiment and run-to-run changes, through model APIs (the user's own keys, or the Apify OpenRouter gateway) | $0.008 per `prompt-check` (FREE plan) |
| [google-ads-transparency](google-ads-transparency/SKILL.md) | [Google Ads Transparency Center API & Scraper](https://apify.com/xsi/google-ads-transparency) | Returns the Google ads a company runs, from the public Google Ads Transparency Center, as flat rows: headline, description, CTA, landing and YouTube URLs, first/last shown dates, days active, winning ads, new launches, optional EU DSA impressions per country, and a monitor mode for new or stopped ads | $0.001 per `ad` (FREE plan) |

| [ats-jobs-api](ats-jobs-api/SKILL.md) | [Career Site Jobs API: Company Job Postings Feed](https://apify.com/xsi/ats-jobs-api) | Live job postings from company career sites on Greenhouse, Lever, Ashby and Workable in one schema: title, department, locations, remote flag, employment type, salary when published, posting date, job and apply links, Markdown description, only-new alerts | $0.0025 per `job` (FREE plan) |

| [official-company-registries](official-company-registries/SKILL.md) | [Official Company Registries: France SIRENE + GLEIF LEI](https://apify.com/xsi/official-company-registries) | Official company records from France's SIRENE and GLEIF LEI in one row: legal name, registration number, status, registered office, activity code, LEI; no directors, no PSC, no emails | $0.0035 per `company` (FREE plan) |

| [saas-pricing-page-extractor](saas-pricing-page-extractor/SKILL.md) | [SaaS Pricing Page Extractor: Plans, Prices & Limits to JSON](https://apify.com/xsi/saas-pricing-page-extractor) | Turns a public SaaS pricing page (or domain) into one normalized JSON row: plans, prices, currency, billing period, monthly equivalent, per-seat unit, limits, free plan/trial and enterprise flags, with a confidence level; static HTML only, failures and low-confidence pages free | $0.005 per `pricing-page` (FREE plan) |

| [mcp-tool-change-monitor](mcp-tool-change-monitor/SKILL.md) | [MCP Tool Change & Agent Skills Security Monitor](https://apify.com/xsi/mcp-tool-change-monitor) | Watches public MCP servers for tool changes between runs (added/removed/rewritten tools, breaking schemas, permission escalations, tool-poisoning flags) and statically audits public Agent Skills (SKILL.md) for risky patterns, alerting when a skill changes; unchanged skills and failed sources free | $0.001 per `check` (FREE plan) |

| [openapi-spec-finder-diff](openapi-spec-finder-diff/SKILL.md) | [OpenAPI Spec Finder & Breaking-Change Diff + Agent Tools](https://apify.com/xsi/openapi-spec-finder-diff) | Finds a domain's public OpenAPI/Swagger spec and diffs it against the previous run, or compares two specs (base vs head) for breaking vs non-breaking changes, optionally emitting MCP/OpenAI/Anthropic tool definitions | $0.003 per `spec` (FREE plan) |

| [federal-register-ecfr-for-agents](federal-register-ecfr-for-agents/SKILL.md) | [Federal Register and eCFR for AI Agents](https://apify.com/xsi/federal-register-ecfr-for-agents) | Official US Federal Register documents and in-force eCFR sections as JSON rows with clean Markdown: search documents by terms/agency/type/dates/CFR citation, fetch by number, public-inspection list, CFR part/section text, eCFR search, titles and structure; no API key, failures free | $0.0014 per `record-returned` (FREE plan) |

| [domain-rdap-checker](domain-rdap-checker/SKILL.md) | [Domain Availability Checker: RDAP Lookup & Expiry](https://apify.com/xsi/domain-rdap-checker) | Domain availability and expiry from official registry RDAP (1,200+ TLDs): available or registered, registrar, created/expiry dates, days to expiry, status codes, nameservers, keyword x TLD generator, DNS fallback, up to 10,000 domains per run; no personal contacts, never marked available without a registry RDAP not-found answer | $0.0004 per `domain-checked` (FREE plan) |

| [tech-stack-detector](tech-stack-detector/SKILL.md) | [Tech Stack Detector: BuiltWith & Wappalyzer Alternative](https://apify.com/xsi/tech-stack-detector) | Detects the tech stack of websites in bulk from homepage HTML, headers, cookies, scripts and meta tags matched against 7,700+ fingerprints (CMS, ecommerce, analytics, ads, CRM, chat, payments, CDN, hosting), with versions, confidence and evidence, plus email provider, SPF tools, DNS host and DMARC from public DNS; failures and sites with nothing detected free | $0.0012 per `site-analyzed` (FREE plan) |

| [pdf-to-markdown](pdf-to-markdown/SKILL.md) | [PDF to Markdown for AI & RAG: Tables, OCR, Chunks](https://apify.com/xsi/pdf-to-markdown) | Converts PDF URLs to clean Markdown for LLMs and RAG: headings, lists, tables, 2-column papers in reading order, headers/footers removed, page-cited chunks, metadata and links, OCR for scanned pages in 7 languages; failures free | $0.002 per `pdf-converted` (FREE plan) |

| [website-brand-kit](website-brand-kit/SKILL.md) | [Website Brand Kit: Logo, Colors, Fonts & Socials](https://apify.com/xsi/website-brand-kit) | Extracts a company's brand kit from its public website: verified logo (SVG/PNG), favicon and app icons, og:image, primary/secondary/accent colours, heading and body fonts, company name, tagline and official social profile links; bulk up to 5,000 sites per run, failures and empty sites free | $0.001 per `brand-extracted` (FREE plan) |

| [agent-tool-schema-linter](agent-tool-schema-linter/SKILL.md) | [Agent Tool Schema Linter: Strict, MCP, Anthropic, Gemini](https://apify.com/xsi/agent-tool-schema-linter) | Lints MCP/OpenAI/Anthropic/Gemini tool schemas recursively: strict-mode readiness, descriptions, defaults, sensitive parameters, token footprint, per-provider verdicts and fixes, SARIF/JUnit/Markdown CI reports; static analysis only, error rows free | $0.02 per `tool-schema-report` (FREE plan) |

| [c2pa-ai-disclosure-validator](c2pa-ai-disclosure-validator/SKILL.md) | [C2PA & AI Disclosure Validator: Credentials, IPTC, Diff](https://apify.com/xsi/c2pa-ai-disclosure-validator) | Checks whether AI-content provenance signals survive publication: C2PA/Content Credentials and manifest links, IPTC digitalSourceType, AI disclosure text, JSON-LD types and provenance metadata on public pages, plus an original-vs-published diff of signals lost/gained after CDN/social re-encoding; signal detection only, no cryptographic manifest validation, error rows free | $0.02 per `disclosure-report` (FREE plan) |

| [mcp-remote-conformance-interop-qa](mcp-remote-conformance-interop-qa/SKILL.md) | [MCP Conformance & Interop QA: Auth, Staging vs Prod](https://apify.com/xsi/mcp-remote-conformance-interop-qa) | Pre-flight QA for public remote MCP servers: initialize handshake, tools/resources/prompts inventory, tool schema quality and risk annotations, OAuth discovery (RFC 9728), client interop matrix, staging-vs-prod diff and hashed proof; read-only, tools/call never invoked, failed handshakes free | $0.25 per `conformance-interop-report` + $0.002 per `tool-analyzed` (FREE plan) |

| [sitemap-url-extractor](sitemap-url-extractor/SKILL.md) | [Sitemap URL Extractor: All URLs, Lastmod & Status](https://apify.com/xsi/sitemap-url-extractor) | Extracts every URL of a website from its sitemaps: robots.txt discovery, nested indexes, .gz, text and RSS/Atom sitemaps, lastmod, hreflang alternates, image/news/video metadata, path and lastmod filters, optional live HTTP status check with redirect target and indexable flag; failed sites, duplicates and filtered URLs free | $0.0002 per `url` ($0.0005 checked, FREE plan) |

| [web-bot-auth-identity-monitor](web-bot-auth-identity-monitor/SKILL.md) | [Web Bot Auth Monitor: JWKS, Agent Card, Key Health](https://apify.com/xsi/web-bot-auth-identity-monitor) | Monitors public Web Bot Auth identity signals: HTTP Message Signatures directory and JWKS discovery, signature agent card, key inventory and health, robots.txt Signature-Agent coherence, separated evidence and rotation change detection via proof_hash; public signals only, error rows free | $0.03 per `agent-domain-checked` (FREE plan) |

Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.


Prices change: each skill states the date it was read. Website: https://xsi-ai.com
