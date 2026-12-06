// Public HTML pages audited: every HTML URL of sitemap.xml + legal.html (noindex, kept out of the sitemap),
// 404.html and the two standalone MCP guide pages. Redirect stubs and the Search Console file are excluded.
import fs from 'node:fs';
import path from 'node:path';
export function pageList(root) {
  const sm = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  const locs = [...sm.matchAll(/<loc>https:\/\/tools\.xsi-ai\.com\/([^<]*)<\/loc>/g)].map(m => m[1]);
  const html = locs.filter(p => p === '' || p.endsWith('.html') || p.endsWith('/'));
  for (const extra of ['legal.html', '404.html', 'google-ads-transparency-mcp/', 'google-ads-transparency-mcp/fr.html']) if (!html.includes(extra)) html.push(extra);
  return html;
}
export function fileFor(root, p) {
  let f = p === '' || p.endsWith('/') ? p + 'index.html' : p;
  return path.join(root, f);
}
export function slug(p) { return (p === '' ? 'index' : p.replace(/\/$/, '/index').replace(/\.html$/, '')).replace(/\//g, '__'); }
