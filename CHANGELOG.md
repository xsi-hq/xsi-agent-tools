# Changelog

## 2026-12-27 — api v0.24.1007: Jobs counters, support/versioning docs

Machine-readable summary (live-verified 2026-12-27; healthz prevails):

```json
{"date":"2026-12-27","apiVersion":"0.24.1007","routes":1617,"products":862,"presets":755,"jobs":{"openJobsAtLeast":413000,"activeCareerSitesAtLeast":18000,"counted":"2026-12-27","x402UsdPerCall":0.009,"apifyUsdPer1000Jobs":1.50,"apifyPriceUntil":"2027-01-09"},"support":{"url":"https://xsi-ai.com/support","email":"bilal@xsi-ai.com","status":"https://api.xsi-ai.com/v1/support/status","sla":"none sold or guaranteed"},"deprecation":{"noticeDays":90,"sunsetHeader":"Sunset (RFC 8594), sent once a route is deprecated; none deprecated 2026-12-27","breakingChange":"new major path /v2, /v1 kept >=90 days after notice","priceChange":"live 402 quote prevails; increases announced >=7 days before in llms.txt + changelog"},"sdk":{"npm":"@xsi-ai/x402","pypi":"xsi-ai-x402","published":false,"semver":"0.x minor may break with changelog entry"}}
```

### Changed

- README: versioning/deprecation/support section added; the example
  `Idempotency-Key` placeholder now states the real 32–128 character rule
  (the old 16-character placeholder would have been rejected free, HTTP 400).
- Jobs index counters aligned on the 27 Dec 2026 count (at least 413,000 open
  jobs / 18,000+ active career sites) on the live surfaces; repo counter
  alignment rides PR #157, templates PR #158.

## 2026-12-05 — QX-43: About label (H1, nav, breadcrumb) from catalog.yaml

### Changed

- The about page `<h1>`, visible breadcrumb, JSON-LD `BreadcrumbList` `ListItem.name`, and the “About xsi” footer/nav links on every page are now generated from `catalog.yaml` (`marque.libelle_a_propos` = “About XSI-Ai”).
- Out of scope and unchanged: `Organization.name`, “xsi tools” in body copy, address-form titles (“Connect xsi/…”, `apify.com/xsi`), and `server.json`.

## 2026-12-05 — QX-42 r2: hidden files, skills title, title suffix

### Changed

- The generator and its tests now include hidden files (`glob(..., include_hidden=True)`). The public title in `.well-known/mcp.json` is generated from `catalog.yaml` (`marque.nom_site`).
- `skills/index.html` `<title>`, `og:title` and `twitter:title` are generated from `marque.titre_skills` (no “xsi tools”, no “| xsi”).
- The title suffix “ | xsi” in `<title>`, Open Graph, Twitter and page JSON-LD name/headline is generated as `marque.suffixe_titre` (“ | XSI-Ai”). “About xsi:” in those title tags becomes `marque.titre_a_propos` (“About XSI-Ai:”). Address-form titles such as “Connect xsi/ad-signals-clay …” are unchanged.

### Notes

- `server.json` is **not** modified in this commit. It is the versioned MCP manifest (`version` 1.2.0). It will be aligned with `.well-known/mcp.json` at the next published MCP version. Until then the two files may differ on `title` only. Tests exclude `server.json` for that reason.

## 2026-12-05 — Site titles use the brand name XSI-Ai

### Changed

- Page titles, Open Graph / Twitter titles, JSON-LD site name, `site.webmanifest` and visible “xsi Agent Tools” labels are now generated from `catalog.yaml` (`marque.nom_site` = “XSI-Ai Agent Tools”), per mandate v3 points 9.a and 9.c.3. `CHANGELOG.md` history and `server.json` (versioned MCP manifest) are left unchanged.

## 2026-12-04 — Showcases generated from catalog.yaml (QX-40, PR #31) and finishing touches

### Changed

- Actor section of `index.html`, headers of the 4 tool pages, `llms.txt`, `actors.html` and the Actor titles across the site (head, og/twitter, JSON-LD, `pricing.html`, `llms-full.txt`, `README.md`, `skills/`, Clay guides) are now generated from `catalog.yaml` by `gen_vitrines.py`. Titles equal the public Apify Store titles (GET `/v2/store?username=xsi`, 2026-12-04).
- AI Visibility Tracker is presented as covering ChatGPT only (the only engine proven by a run).
- The "Tools" sub-navigation (short names and order) is generated from `catalog.yaml` (`nom_court`, `ordre_nav`).
- `sitemap.xml`: `actors.html` added; lastmod 2026-12-04 for the regenerated pages.

### Removed

- Pages for the private Website Screenshot API Actor: `tools/website-screenshot-api.html`, `compare/website-screenshot-api-vs-screenshotone.html`, `guides/website-screenshot-api-cheap.html`. Each is now a noindex redirect (meta refresh, canonical) to `actors.html` and is out of the sitemap.

## Unreleased — 2026-12-03 (GEO Tool Index badge, pending Quality gate; do not merge to main before a PASS)

### Added

- Official "Listed on GEO Tool Index" badge (light and dark inline SVG from https://geotoolindex.com/badge/) on the AI Visibility Tracker page. The backlink points at https://geotoolindex.com/ until the tool profile is published (the earlier guessed slug https://geotoolindex.com/tools/xsi-ai-visibility-tracker/ still returns 404 and was removed on 2026-11-30 for that reason).

Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.



## Unreleased — 2026-12-01 (FX-45, pending Quality gate; do not merge to main before a PASS)

### Changed

- Removed the unverified dedicated MCP URL `https://xsi--google-ads-transparency.apify.actor/mcp` (retirée le 01/12/2026) from this site (`llms.txt`, `llms-full.txt`, `README.md`, `index.html`, the Google Ads Transparency tool page, its skill, its guide pages, and the comparison guide). Proof: `GET /v2/acts/xsi~google-ads-transparency` returns `actorStandby.isEnabled=false` and `standbyUrl=null`. Google Ads Transparency remains usable via the Apify API and the Apify MCP server `https://mcp.apify.com?tools=xsi/google-ads-transparency` ([Apify MCP docs](https://docs.apify.com/mcp); the Actor's `actorPermissionLevel` is `LIMITED_PERMISSIONS`, so it is not among the full-permission Actors excluded from that server).
- Price tables no longer list the `mcp-tool-call` / « MCP tool call » row (retirée le 01/12/2026). That event still exists in the live `pricingInfos` (GET 2026-12-01, Europe/Brussels, $0.003), but it can only be charged by the Actor's own Standby MCP server, which is disabled. Published prices are the run events only (`ad`, `ad-detail`, `ad-text`, `media-file`, `advertiser`, `new-ad-alert`, `monitor-check`).
- MCP instructions for `https://mcp.apify.com?tools=xsi/google-ads-transparency` no longer mention `call-actor` on that URL: the `tools` parameter replaces the default set, so `call-actor` is not loaded. The Actor is exposed as `xsi--google-ads-transparency`, plus `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run` ([Apify MCP docs](https://docs.apify.com/mcp)).
- Historical CHANGELOG entries that still quote the dedicated URL or « its own MCP server » keep that text as history, marked « retirée le 01/12/2026 ».

Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.


## Unreleased — 2026-12-01 (FX-39, pending Quality gate; do not merge to main before a PASS)

### Added

- Home page: a visible FAQ whose questions match the existing FAQPage JSON-LD, and a canonical URL (`https://tools.xsi-ai.com/`).
- `/api/`: Organization and WebSite JSON-LD (the page already had TechArticle).
- Agent discovery at the site origin: `/.well-known/api-catalog` (RFC 9727 linkset pointing to `/api/openapi.json`) and `/.well-known/mcp.json` (same content as the public `server.json`).
- `llms.txt` and `llms-full.txt` now list the `/api/` page.

### Changed

- `/api/` cites the public Actor build 1.0.7 as the verifiable source (`GET https://api.apify.com/v2/actor-builds/PdbbPKUSKWvmhDfnq`, read-only, without running the Actor), addressing Quality reserve R-1.
- The home FAQ answer for AI Visibility Tracker now says each prompt is sent to ChatGPT (the Actor's coverage), not "each engine".

The current XSI logo and favicon are unchanged.

Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.



## Unreleased — 2026-12-01 (FX-37, pending Quality gate; do not merge to main before a PASS)

### Removed

- Six Actors with 0 users over 30 days are no longer listed on this site: RSS Feed Reader, Sitemap URL Extractor, PDF to Markdown, Website Brand Kit, Domain RDAP Checker and Tech Stack Detector. Their tool pages, skills, two guides (sitemap, PDF) and archive/pricing mentions are removed. They will be made private on the Apify Store only after this change is live.
- The public catalogue is the four showcase tools: Google Ads Transparency, Ad Signals for Clay, AI Visibility Tracker and Agent Readiness Audit. The bundled MCP URL is `https://mcp.apify.com?tools=xsi/ad-signals-clay,xsi/ai-visibility-tracker,xsi/agent-readiness-audit` (Google Ads Transparency keeps its own MCP server; retirée le 01/12/2026).

Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.


## 1.2.0 — unreleased (VGX-18c remote, pending Quality gate; publish after the façade Worker is live)

### Removed

- **Google Ads Transparency (`xsi/google-ads-transparency`) is no longer part of this bundle.** It is removed from the `mcp.apify.com` remote (`?tools=` now lists `xsi/ad-signals-clay,xsi/ai-visibility-tracker,xsi/agent-readiness-audit`) and from the façade catalog (`/agent-tools/mcp`, 3 tools instead of 7). Nothing changes on the Actor itself.
- Use its own MCP server instead: registry entry [`io.github.xsi-hq/google-ads-transparency`](https://github.com/xsi-hq/google-ads-transparency-mcp), remote `https://xsi--google-ads-transparency.apify.actor/mcp` (retirée le 01/12/2026) (and, once deployed, the token-free listing façade `https://xsi-mcp.xsi-ai.workers.dev/gatc/mcp`). Same Apify token, same prices.

### Changed

- `server.json` 1.2.0: title and description no longer mention Google Ads Transparency; README, `index.html`, `llms.txt`, `llms-full.txt`, the Google Ads Transparency tool page and its skill point to the dedicated MCP server instead of the bundle. The skill no longer routes MCP tool calls through the Apify MCP server's `fetch-actor-mcp-tool-list` / `call-actor-mcp-tool` (which wake the Actor's Standby container); the batch `call-actor` path is kept.

Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.

## 1.1.2 — unreleased (VGX-18c-SRV, pending Quality gate and Worker deployment)

Registry listing only; the hosted Actors, their tools and pricing are unchanged.

- `server.json` lists a second remote first: the token-free façade `https://xsi-mcp.xsi-ai.workers.dev/agent-tools/mcp` (Cloudflare Worker). `initialize`, `tools/list` and `ping` are answered from a static catalog without an Apify token and without starting any Actor; `tools/call` still requires your Apify token and is forwarded to the existing remotes (you pay the run, as before).
- The existing `mcp.apify.com` remote is kept unchanged as the second entry.
- Publish only after the Worker answers the public checks of `DEPLOY.md`.

Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.

## 1.1.1 — 2026-11-30

Documentation / registry listing (VGX-18c). The hosted tools and pricing are unchanged.

- Add a public icon to `server.json` (`https://tools.xsi-ai.com/assets/brand/icon.svg`, already served as HTTP 200) so the official MCP Registry entry — and mcptry's Complete listing score — can include the 4 icon points that 1.1.0 was missing (11/15).
- Harden `.github/workflows/publish-mcp.yml`: the Quality gate is a separate job; `publish` has `needs: [quality_gate]`; both jobs run only when `github.ref == 'refs/heads/main'` (including `workflow_dispatch`).

Pay per result. No xsi subscription; volume discount tiers require a paid Apify plan.

## 1.1.0 — 2026-11-30

First listing under the `xsi-hq` GitHub organization (`io.github.xsi-hq/xsi-agent-tools`).

- Official MCP Registry manifest: Streamable HTTP remote limited to the four active Apify Actors (`xsi/google-ads-transparency`, `xsi/ad-signals-clay`, `xsi/ai-visibility-tracker`, `xsi/agent-readiness-audit`), website `https://tools.xsi-ai.com/`, pricing formula on the Authorization header description.
- Publish workflow (OIDC, no stored registry token), originally as a single job; split in 1.1.1 as described above.
