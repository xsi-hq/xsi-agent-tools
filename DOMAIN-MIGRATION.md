# Domain migration: tools.xsi-ai.com -> xsi-ai.com

Status on 2026-12-08: https://xsi-ai.com/ already serves the site, while GitHub Pages CNAME still contains tools.xsi-ai.com. This PR updates canonical, Open Graph, schema, sitemap, robots and manifest references to https://xsi-ai.com without changing CNAME, so the existing tools host is not broken before redirects are verified.

Before changing CNAME or GitHub Pages custom domain:
1. In Cloudflare DNS, confirm apex xsi-ai.com points to GitHub Pages (A records 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153, or the current GitHub Pages apex configuration) and www/tools redirect to https://xsi-ai.com/ with 301.
2. In GitHub repository Settings > Pages, set custom domain to xsi-ai.com and enable Enforce HTTPS after the certificate is issued.
3. Only then update CNAME to xsi-ai.com in a follow-up commit and verify https://xsi-ai.com/, https://www.xsi-ai.com/ and https://tools.xsi-ai.com/ all resolve, with tools/www redirecting to the apex.
