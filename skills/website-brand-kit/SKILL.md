---
name: website-brand-kit
description: "Extracts a company's brand kit from its public website: logo (SVG/PNG, verified URL or inline SVG), favicon and app icons, og:image, primary/secondary/accent colours, heading and body fonts, company name, tagline and official social profile links. Bulk, one row per site, up to 5,000 sites per run. $0.001 per site with at least one brand signal on the FREE plan; invalid, duplicate, unreachable, bot-walled, robots-refused and empty sites are free."
license: MIT
compatibility: Needs the Apify MCP server (https://mcp.apify.com) or the Apify API, and an Apify account (runs are paid per event).
metadata:
  publisher: xsi
  actor: xsi/website-brand-kit
  store-url: https://apify.com/xsi/website-brand-kit
  pricing-checked: "2026-12-12 Europe/Brussels"
---

# Website Brand Kit: Logo, Colors, Fonts & Socials

Apify Actor `xsi/website-brand-kit` by xsi. Store page: https://apify.com/xsi/website-brand-kit

Give it domains or URLs and get one row per site: best `logo` (schema.org logo first, then header/home-link image or inline SVG, apple-touch and manifest icons, then `og:image`; customer/partner logo strips are never picked as the site's logo, and the best logo URL is checked so a broken link falls back to the next candidate), the full icon set (`favicon`, `bestIcon`, `appleTouchIcon`, `maskIcon`, manifest 192/512 icons), `ogImage`, hex colours (`primaryColor`, `secondaryColor`, `accentColor`, `buttonColor`, `backgroundColor`, `textColor`, plus ranked `brandColors`, `neutralColors` and CSS `colorTokens`; neutrals and colours inside `pre`/`code` blocks are kept apart), typography (`headingFont`, `bodyFont` with source, `googleFonts`, `customFonts`, `fontFaces`), identity (`companyName`, `tagline`, `description`, `language`, `canonical`) and official company social profiles (`socialProfiles` list and `social` platform map: LinkedIn company/school/showcase, X, Facebook, Instagram, YouTube, TikTok, GitHub orgs and 15+ other platforms; personal profiles, share buttons, `mailto:` and phone numbers are dropped). No login, no browser, no third-party logo database, no personal contact details. $0.001 per site on the FREE plan (prices read 2026-12-12). Store stats read 2026-12-12: 1 user, 0 reviews.

## When to use it

- Enriching a CRM, directory or account list with logos, colours and social links for up to 5,000 company domains per run.
- Link previews and onboarding flows that need a favicon, `og:image` and brand colour for a domain the user just typed.
- An agent preparing a deck, mockup or outreach asset that must match a company's real logo, palette and fonts.

## When not to use it

- The site is behind a login or a bot wall: only public homepages (or the exact public URL given) are read, bot challenges are never solved or bypassed, and `robots.txt` refusals are respected — those rows come back free with a typed status.
- You need pixel-perfect brand guidelines or print assets: colours and fonts are inferred from the homepage, linked stylesheets and the logo itself, so treat them as the web brand, not a brand book.
- You need personal contact details: none are returned, by design.

## How to call it over MCP

Pin the Actor on Apify's MCP server with `https://mcp.apify.com?tools=xsi/website-brand-kit`. Per the Apify MCP documentation, the `tools` parameter replaces the default selection, so `call-actor` is not loaded; the Actor is exposed as the tool `xsi--website-brand-kit`, and the server also adds `get-actor-run`, `get-dataset-items`, `get-key-value-store-record` and `abort-actor-run`. Authenticate with `Authorization: Bearer <your Apify token>`.

Call `xsi--website-brand-kit` with the Actor's input (fields from the input schema, read 2026-12-12):

```json
{
  "urls": ["stripe.com", "github.com", "https://www.apify.com"]
}
```

Store the best logo and icon files in the run's key-value store, preferring an icon of at least 192 px:

```json
{
  "urls": ["example.com"],
  "downloadAssets": true,
  "preferredSize": 192
}
```

Other fields: `includeStylesheets` (default true; up to 6 linked CSS files and their `@import` for CSS variables, palette and `@font-face`), `includeManifest` (default true; `site.webmanifest`/`manifest.json` icons, short name, `theme_color`), `verifyAssets` (default true; HEAD with GET fallback on the best logo/icon, broken links dropped, PNG/SVG logo palette sampled), `downloadAssets` (default false; original format, keys returned as `logoStoredKey`/`iconStoredKey`), `preferredSize` (default 0 = largest icon, SVG counts as largest; otherwise smallest icon at or above the size, max 2048), `maxConcurrency` (default 10, max 50) and `requestTimeoutSecs` (default 20, 5–60). A `body` JSON string with the same fields is also accepted.

The Actor tool starts a run and returns the dataset ID, not the rows. Read them with `get-dataset-items`: one row per site, charged only when at least one brand signal was found; failures carry a typed status (for example invalid/duplicate input, unreachable, HTTP error, bot wall, robots refusal, nothing usable, `max_cost_reached`) and are free.

Plain HTTP alternative: `POST https://api.apify.com/v2/acts/xsi~website-brand-kit/run-sync-get-dataset-items` with the same input as JSON and `Authorization: Bearer <APIFY_TOKEN>`.

## Price (pay per event)

Read from the Actor's `pricingInfos` on 2026-12-12 (current pricing since 2026-12-07). One event: `brand-extracted`, one website whose public homepage loaded and returned at least one brand signal (logo, icon, colour, font, company name or company social profile) — FREE $0.001, BRONZE $0.0009, SILVER $0.0008, GOLD/PLATINUM/DIAMOND $0.0007, i.e. $1.00 per 1,000 sites on FREE down to $0.70 per 1,000 on Gold and above. No start fee. Invalid or duplicate inputs (including `www.` variants), DNS/TLS/connection/timeout failures, HTTP 4xx/5xx, bot-challenge pages, `robots.txt` refusals, non-HTML responses and pages with no usable brand signal are free. Stylesheet reads, the manifest request, logo/icon verification and optional file storage are included in the price. Minimum `maxTotalChargeUsd` is $0.01, and the Maximum cost per run is respected: remaining sites are listed as `max_cost_reached` and are free. No scheduled price rise was listed on 2026-12-12. Prices can change with Apify's notice period: check the Store page before a large run.

## Limits

- Public homepages only (or the exact public URL given): no login, no browser rendering, so brand assets injected only by JavaScript may be missed.
- Bot walls (Cloudflare, DataDome, PerimeterX, CAPTCHA) are never solved or bypassed, and `robots.txt` refusals are respected; those sites return a free typed status.
- Colours and fonts are inferred from markup, CSS and the logo file; a site with weak or inconsistent styling can yield an approximate palette.
- Stored logo/icon files last only as long as the run's storage is kept on your Apify account.
- Default run options are 512 MB and a 3600-second timeout; compute is HTTP only, with no paid proxy.
