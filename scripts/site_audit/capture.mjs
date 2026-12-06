// Full-page captures, desktop 1440 px and mobile 390 px, light scheme and (desktop) dark scheme.
// The postal address on legal.html is masked in every capture (it must not be copied anywhere).
// usage: node capture.mjs <siteRoot> <baseUrl> <outDir> [--dark]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { pageList, slug } from './pages.mjs';
const [root, base, out] = process.argv.slice(2);
const exe = process.env.CHROME_PATH || '/usr/bin/google-chrome';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: exe });
const modes = [
  { name: 'desktop-1440', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, scheme: 'light' },
  { name: 'mobile-390', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, scheme: 'light' },
];
if (process.argv.includes('--dark')) modes.push({ name: 'desktop-1440-dark', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, scheme: 'dark' }, { name: 'mobile-390-dark', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, scheme: 'dark' });
for (const m of modes) {
  const ctx = await browser.newContext({ viewport: m.viewport, deviceScaleFactor: m.deviceScaleFactor, isMobile: !!m.isMobile, hasTouch: !!m.hasTouch, colorScheme: m.scheme, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  for (const p of pageList(root)) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    const mask = await page.locator('li:has-text("Postal address")').all();
    const file = path.join(out, `${slug(p)}--${m.name}.png`);
    await page.screenshot({ path: file, fullPage: true, mask, maskColor: '#888' });
    console.log(file);
  }
  await ctx.close();
}
await browser.close();
