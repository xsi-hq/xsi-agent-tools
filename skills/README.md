# xsi Agent Skills

[Agent Skills](https://agentskills.io/specification) for xsi tools, updated 2026-12-20. New calls are sold via x402 pay-per-call APIs (USDC on Base, no account or API key): 830 routes = 75 distinct products + 755 preset configurations. Discovery: https://xsi-ai.com/llms.txt · https://api.xsi-ai.com/openapi-priority.json · MCP https://api.xsi-ai.com/mcp. Invalid input is rejected free (HTTP 400); an unpaid valid POST returns HTTP 402 with the exact amount.

## Paused, not sold (HTTP 503 — do not send payment)

- [google-ads-transparency](google-ads-transparency/SKILL.md) and [ad-signals-clay](ad-signals-clay/SKILL.md): paused for source-rights review. Their skill files are paused stubs — no Apify listing, price or call instructions.
- [ai-visibility-tracker](ai-visibility-tracker/SKILL.md): BYOK route paused pending remediation. Its skill file is a paused stub — no Apify listing, price or call instructions.

## Install

- With the open-source `skills` CLI (github.com/vercel-labs/skills, which discovers `skills/<name>/SKILL.md`): `npx skills add xsi-hq/xsi-agent-tools --skill <name>`.
- Any Agent Skills client: use the folder as is (`SKILL.md` with `name` and `description` frontmatter).

## Live x402 skills

Prices read live on 2026-12-20; always re-read the HTTP 402 amount before paying. These two routes are live but not featured and not Tier 1.

| Skill | Endpoint | What it does | Price |
|---|---|---|---|
| [supplier-payment-preflight](supplier-payment-preflight/SKILL.md) | `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` | Preflight 1 supplier invoice payment: IBAN format/mod-97 checksum (masked in output), optional RF reference checksum, duplicate fingerprint vs buyer-supplied history (max 500), amount anomaly, due-date age; allow/review/block with named reasons. Format checks only: no bank or account-holder verification, decision is not a payment authorization | $0.05 per call |
| [product-feed-validator](product-feed-validator/SKILL.md) | `POST https://api.xsi-ai.com/v1/product-feed-validator` | Validate up to 5,000 buyer-supplied feed items (body max 2 MiB) in one settlement: duplicate/missing ids, price/sale_price, currency, availability/condition, HTTPS links, GTIN checksum, brand+MPN, variants, shipping/returns; ready/block verdict, score, per-item errors (max 500 detailed), safe proposed fixes. Landing-page agreement and channel approval are not checked; ready is not channel approval | $0.09 per call |

## Live skill kept for reference

| Skill | Actor | What it does | Base price |
|---|---|---|---|
| [agent-readiness-audit](agent-readiness-audit/SKILL.md) | [AI Agent & AI Search Readiness Audit: llms.txt, Schema](https://apify.com/xsi/agent-readiness-audit) | Audits whether AI assistants, AI search crawlers and AI shopping agents can read a website: 20 checks on AI crawler rules in robots.txt, bot walls, content without JavaScript, schema.org Product/Offer, llms.txt, sitemap, noindex/nosnippet, speed and MCP/OpenAPI discovery, with a 0-100 score and fixes | $0.004 per `domain-audited` (FREE plan) |

Prices change: the live skill states the date its price was read. Website: https://xsi-ai.com/skills/index.html
