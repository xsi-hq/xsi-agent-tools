// Full audit: Lighthouse (mobile + desktop presets, 4 categories, LCP/CLS/TBT, page weight),
// axe-core (WCAG 2.0/2.1/2.2 A+AA + best practices, light AND dark scheme, desktop and mobile),
// Nu HTML Checker (vnu.jar) on the source files, internal links/anchors and external links.
// usage: node audit.mjs <siteRoot> <baseUrl> <out.json> [--no-lh] [--no-ext] [--runs=N]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pageList, fileFor } from './pages.mjs';
const require = createRequire(import.meta.url);
const TOOLS = process.env.XSI_AUDIT_TOOLS || path.resolve('node_modules');
const imp = m => import(path.join(TOOLS, m));
const [root0, base, outFile] = process.argv.slice(2); const root = path.resolve(root0);
const flags = process.argv.slice(5);
const runs = Number((flags.find(f => f.startsWith('--runs=')) || '--runs=1').split('=')[1]);
const exe = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const pages = pageList(root);
const result = { base, date: new Date().toISOString(), pages: {}, nu: {}, links: {} };

// ---------- Lighthouse ----------
if (!flags.includes('--no-lh')) {
  const lighthouse = (await imp('lighthouse/core/index.js')).default;
  const chromeLauncher = await imp('chrome-launcher/dist/index.js');
  const desktopConfig = (await imp('lighthouse/core/config/desktop-config.js')).default;
  const chrome = await chromeLauncher.launch({ chromePath: exe, chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
  for (const p of pages) {
    const r = result.pages[p] ||= {};
    for (const [preset, cfg] of [['mobile', undefined], ['desktop', desktopConfig]]) {
      const samples = [];
      for (let i = 0; i < runs; i++) {
        const rr = await lighthouse(base + p, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] }, cfg);
        const l = rr.lhr; const a = l.audits;
        const failing = Object.values(a).filter(x => x.scoreDisplayMode !== 'notApplicable' && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'manual' && typeof x.score === 'number' && x.score < 0.9).map(x => `${x.id}:${x.score}`);
        samples.push({
          performance: Math.round(l.categories.performance.score * 100), accessibility: Math.round(l.categories.accessibility.score * 100),
          bestPractices: Math.round(l.categories['best-practices'].score * 100), seo: Math.round(l.categories.seo.score * 100),
          lcpMs: Math.round(a['largest-contentful-paint'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(4),
          tbtMs: Math.round(a['total-blocking-time'].numericValue), fcpMs: Math.round(a['first-contentful-paint'].numericValue),
          bytes: a['total-byte-weight'].numericValue, requests: (a['network-requests'].details?.items || []).length,
          renderBlocking: (a['render-blocking-resources']?.details?.items || a['render-blocking-insight']?.details?.items || []).length,
          failing,
        });
      }
      // median by performance score
      samples.sort((x, y) => x.performance - y.performance);
      r['lh_' + preset] = samples[Math.floor(samples.length / 2)];
      if (runs > 1) r['lh_' + preset].allPerf = samples.map(s => s.performance);
      console.error('LH', preset, p, JSON.stringify(r['lh_' + preset]));
    }
  }
  await chrome.kill();
}

// ---------- axe-core ----------
{
  const { chromium } = await imp('playwright-core/index.mjs');
  const axeSrc = fs.readFileSync(path.join(TOOLS, 'axe-core/axe.min.js'), 'utf8');
  const browser = await chromium.launch({ executablePath: exe });
  for (const [name, vp, scheme] of [['desktop-light', { width: 1440, height: 900 }, 'light'], ['desktop-dark', { width: 1440, height: 900 }, 'dark'], ['mobile-light', { width: 390, height: 844 }, 'light'], ['mobile-dark', { width: 390, height: 844 }, 'dark']]) {
    const ctx = await browser.newContext({ viewport: vp, colorScheme: scheme });
    const page = await ctx.newPage();
    for (const p of pages) {
      await page.goto(base + p, { waitUntil: 'networkidle' });
      await page.addScriptTag({ content: axeSrc });
      const v = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, sample: x.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
      const r = result.pages[p] ||= {};
      (r.axe ||= {})[name] = v;
      if (v.length) console.error('AXE', name, p, JSON.stringify(v));
    }
    await ctx.close();
  }
  await browser.close();
}


// ---------- interactions (theme toggle, menu, reflow at 320 px, reduced motion) ----------
{
  const { chromium } = await imp('playwright-core/index.mjs');
  const browser = await chromium.launch({ executablePath: exe });
  const out = result.interactions = { overflow320: [], theme: null, menu: null, reducedMotion: null };
  const ctx = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    if (w > 320) out.overflow320.push(`${p}: ${w}px`);
  }
  await ctx.close();
  const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const pg = await c2.newPage();
  await pg.goto(base, { waitUntil: 'networkidle' });
  const btn = pg.locator('[data-theme-toggle]');
  if (await btn.count()) {
    const seq = [];
    for (let i = 0; i < 3; i++) { await btn.click(); seq.push([await pg.evaluate(() => document.documentElement.getAttribute('data-theme') || 'system'), await btn.getAttribute('aria-label'), await pg.evaluate(() => getComputedStyle(document.body).backgroundColor)]); }
    await btn.click(); // -> light
    await pg.reload({ waitUntil: 'networkidle' });
    const persisted = await pg.evaluate(() => document.documentElement.getAttribute('data-theme'));
    out.theme = { seq, persistedAfterReload: persisted };
    await pg.evaluate(() => localStorage.removeItem('xsi-theme'));
  }
  await c2.close();
  const c3 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pm = await c3.newPage();
  await pm.goto(base, { waitUntil: 'networkidle' });
  const navHidden0 = !(await pm.locator('.nav').isVisible());
  await pm.click('.menu');
  const expanded = await pm.getAttribute('.menu', 'aria-expanded');
  const navVisible = await pm.locator('.nav').isVisible();
  await pm.keyboard.press('Escape');
  const afterEsc = await pm.getAttribute('.menu', 'aria-expanded');
  const focusBack = await pm.evaluate(() => document.activeElement && document.activeElement.classList.contains('menu'));
  out.menu = { navHiddenAtStart: navHidden0, expanded, navVisible, afterEsc, focusBack };
  await c3.close();
  const c4 = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const pr = await c4.newPage();
  await pr.goto(base, { waitUntil: 'networkidle' });
  out.reducedMotion = await pr.evaluate(() => document.getAnimations().length);
  const c5 = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const pn = await c5.newPage();
  await pn.goto(base, { waitUntil: 'networkidle' });
  out.animationsWithoutPreference = await pn.evaluate(() => document.getAnimations().length);
  await c4.close(); await c5.close();
  await browser.close();
  console.error('INTERACTIONS', JSON.stringify(out));
}

// ---------- Nu HTML Checker ----------
{
  const jar = path.join(TOOLS, 'vnu-jar/build/dist/vnu.jar');
  const files = pages.map(p => fileFor(root, p));
  let out = '';
  try { out = execFileSync('java', ['-jar', jar, '--format', 'json', '--also-check-css', '--also-check-svg', ...files], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { out = e.stderr || e.stdout || ''; }
  // vnu writes JSON to stderr
  let msgs = [];
  try { msgs = JSON.parse(out).messages; } catch { try { msgs = JSON.parse(execFileSync('sh', ['-c', `java -jar "${jar}" --format json ${files.map(f => `"${f}"`).join(' ')} 2>&1 || true`], { encoding: 'utf8' })).messages; } catch (e2) { msgs = [{ type: 'error', message: 'vnu output unreadable: ' + e2 }]; } }
  for (const p of pages) {
    const f = 'file:' + fileFor(root, p);
    const mine = msgs.filter(m => m.url === f);
    result.nu[p] = { errors: mine.filter(m => m.type === 'error').length, warnings: mine.filter(m => m.type === 'info' && m.subType === 'warning').length, sample: mine.filter(m => m.type === 'error').slice(0, 5).map(m => `${m.lastLine}: ${m.message}`) };
  }
  const orphan = msgs.filter(m => !m.url || !pages.some(p => m.url === 'file:' + fileFor(root, p)));
  if (orphan.length) result.nu._other = orphan.slice(0, 5);
}

// ---------- links ----------
{
  const ext = new Set(); const broken = [];
  for (const p of pages) {
    const file = fileFor(root, p); const html = fs.readFileSync(file, 'utf8');
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
    for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      let h = m[1].replace(/&amp;/g, '&');
      if (/^(mailto:|tel:|data:|javascript:)/.test(h)) continue;
      if (/^https?:\/\//.test(h) && !h.startsWith('https://tools.xsi-ai.com/')) { ext.add(h.split('#')[0]); continue; }
      if (h.startsWith('https://tools.xsi-ai.com/')) h = '/' + h.slice('https://tools.xsi-ai.com/'.length);
      const [pth, frag] = h.split('#');
      let target;
      if (pth === '') target = file;
      else if (pth.startsWith('/')) target = path.join(root, pth.split('?')[0]);
      else target = path.join(path.dirname(file), pth.split('?')[0]);
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
      if (!fs.existsSync(target)) { broken.push(`${p} -> ${h}`); continue; }
      if (frag && target.endsWith('.html')) {
        const t = target === file ? ids : new Set([...fs.readFileSync(target, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(x => x[1]));
        if (!t.has(frag)) broken.push(`${p} -> ${h} (missing anchor)`);
      }
    }
  }
  result.links.internalBroken = broken;
  result.links.external = {};
  if (!flags.includes('--no-ext')) {
    for (const u of [...ext].sort()) {
      let status = 0;
      for (const method of ['HEAD', 'GET']) {
        try { const r = await fetch(u, { method, redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) xsi-link-check' }, signal: AbortSignal.timeout(20000) }); status = r.status; if (status < 400) break; } catch (e) { status = 'ERR ' + (e.cause?.code || e.name); }
      }
      result.links.external[u] = status;
    }
  }
}
fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
console.error('written', outFile);
