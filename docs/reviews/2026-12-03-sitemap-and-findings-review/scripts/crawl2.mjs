// Slow, polite re-crawl of www (Wix rate-limits at ~5 parallel requests). Read-only.
// Usage: node crawl2.mjs <projectDir> <outDir>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [projectDir, outDir] = process.argv.slice(2);
const require = createRequire(join(projectDir, 'package.json'));
const { chromium } = require('@playwright/test');
const evidence = JSON.parse(readFileSync(join(outDir, 'evidence.json'), 'utf8'));
const live = JSON.parse(readFileSync(join(projectDir, 'data/urls.json'), 'utf8')).sites;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 AkashaQA/1.0';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);

async function get(url, redirect = 'follow') {
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA }, redirect });
      if (r.status === 429) { await sleep(5000 * (i + 1)); continue; }
      return { status: r.status, finalUrl: r.url, location: r.headers.get('location'), text: await r.text() };
    } catch (e) { await sleep(2000); if (i === 5) return { status: 0, error: String(e.cause?.code || e.message), text: '' }; }
  }
  return { status: 429, text: '' };
}

const removed = [...evidence.sites.course.removed, ...evidence.sites.main.removed].map((r) => r.url.replace(/\/$/, ''));
const added = [...evidence.sites.course.added, ...evidence.sites.main.added].map((r) => r.url.replace(/\/$/, ''));
const liveSet = new Set([...live.course, ...live.main].map((u) => u.replace(/\/$/, '')));
const pages = live.main;
const inbound = {}, productLinks = new Map(), failed = [];

log(`crawling ${pages.length} www pages slowly`);
for (const [n, page] of pages.entries()) {
  const r = await get(page);
  if (r.status !== 200) failed.push({ page, status: r.status });
  for (const m of r.text.matchAll(/href="([^"#]+)/g)) {
    let h; try { h = new URL(m[1].replace(/&amp;/g, '&'), page).href; } catch { continue; }
    const k = h.split('?')[0].replace(/\/$/, '');
    if ((removed.includes(k) || added.includes(k)) && k !== page.replace(/\/$/, '')) (inbound[k] ??= new Set()).add(page);
    if (/akashayogaacademy\.com\/product-page\/|checkout\.akashayogaacademy\.com\/|thrivecart\.com\//.test(h)) (productLinks.get(h.split('?')[0]) ?? productLinks.set(h.split('?')[0], new Set()).get(h.split('?')[0])).add(page);
  }
  if (n % 40 === 0) log(n, page, r.status);
  await sleep(700);
}

// merge in the course-site crawl from the first scan (no 429s there) + collect its product links again
for (const [k, v] of Object.entries(evidence.crawl.inbound)) for (const p of v) if (p.includes('course.')) (inbound[k] ??= new Set()).add(p);
for (const p of evidence.crawl.productAndCheckoutLinks) for (const s of p.linkedFrom) if (s.includes('course.')) (productLinks.get(p.url.split('?')[0]) ?? productLinks.set(p.url.split('?')[0], new Set()).get(p.url.split('?')[0])).add(s);

log(`checking ${productLinks.size} product/checkout links`);
const productChecks = [];
for (const u of productLinks.keys()) {
  const r = await get(u);
  productChecks.push({ url: u, status: r.status, finalUrl: r.finalUrl, inSitemap: liveSet.has(u.replace(/\/$/, '')), linkedFrom: [...productLinks.get(u)] });
  await sleep(500);
}

// AKS-005 screenshot of where "Go to the app" now lands (desktop)
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, userAgent: UA });
const p = await ctx.newPage();
const target = evidence.findings['AKS-005'].goToApp?.href;
let aks005 = null;
if (target) {
  const resp = await p.goto(target, { waitUntil: 'load', timeout: 60_000 }).catch((e) => e);
  await p.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  aks005 = { status: resp instanceof Error ? 0 : resp?.status(), finalUrl: p.url(), title: await p.title(), text: (await p.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300) };
  await p.screenshot({ path: join(outDir, 'screenshots', 'AKS-005-go-to-the-app.png') });
}
await browser.close();

evidence.crawl = {
  note: 'course pages: first scan (concurrency 5, no rate limit). www pages: slow re-crawl (1 request at a time, 700 ms apart, retry on 429).',
  pages: pages.length + live.course.length,
  failed,
  inbound: Object.fromEntries([...removed, ...added].map((k) => [k, [...(inbound[k] ?? [])]])),
  productAndCheckoutLinks: productChecks,
};
evidence.findings['AKS-005'].landing = aks005;
writeFileSync(join(outDir, 'evidence.json'), JSON.stringify(evidence, null, 2));
log('done', 'failed', failed.length);
