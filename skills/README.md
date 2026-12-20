# xsi Agent Skills

[Agent Skills](https://agentskills.io/specification) for xsi tools, updated 2026-12-20. New calls are sold via x402 pay-per-call APIs (USDC on Base, no account or API key): 830 routes = 75 distinct products + 755 preset configurations. Discovery: https://xsi-ai.com/llms.txt · https://api.xsi-ai.com/openapi-priority.json · MCP https://api.xsi-ai.com/mcp. Invalid input is rejected free (HTTP 400); an unpaid valid POST returns HTTP 402 with the exact amount.

## Paused, not sold (HTTP 503 — do not send payment)

- [google-ads-transparency](google-ads-transparency/SKILL.md) and [ad-signals-clay](ad-signals-clay/SKILL.md): paused for source-rights review. Their skill files are paused stubs — no Apify listing, price or call instructions.
- [ai-visibility-tracker](ai-visibility-tracker/SKILL.md): BYOK route paused pending remediation. Its skill file is a paused stub — no Apify listing, price or call instructions.

## Install

- With the open-source `skills` CLI (github.com/vercel-labs/skills, which discovers `skills/<name>/SKILL.md`): `npx skills add xsi-hq/xsi-agent-tools --skill <name>`.
- Any Agent Skills client: use the folder as is (`SKILL.md` with `name` and `description` frontmatter).

## Live skill kept for reference

| Skill | Actor | What it does | Base price |
|---|---|---|---|
| [agent-readiness-audit](agent-readiness-audit/SKILL.md) | [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit) | Audits whether AI assistants, AI search crawlers and AI shopping agents can read a website: 20 checks on AI crawler rules in robots.txt, bot walls, content without JavaScript, schema.org Product/Offer, llms.txt, sitemap, noindex/nosnippet, speed and MCP/OpenAPI discovery, with a 0-100 score and fixes | $0.004 per `domain-audited` (FREE plan) |

Prices change: the live skill states the date its price was read. Website: https://xsi-ai.com/skills/index.html
