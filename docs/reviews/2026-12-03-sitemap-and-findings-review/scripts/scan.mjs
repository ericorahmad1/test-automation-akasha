// Read-only verification scan. Usage: node scan.mjs <projectDir> <oldUrlsJson> <outDir>
// Never submits forms or payments: only GET requests and trial clicks.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [projectDir, oldFile, outDir] = process.argv.slice(2);
const require = createRequire(join(projectDir, 'package.json'));
const { chromium } = require('@playwright/test');
mkdirSync(join(outDir, 'screenshots'), { recursive: true });

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 AkashaQA/1.0';
const SITES = { course: 'https://course.akashayogaacademy.com/sitemap.xml', main: 'https://www.akashayogaacademy.com/sitemap.xml' };
const EXTRA = { course: ['https://course.akashayogaacademy.com/'], main: ['https://www.akashayogaacademy.com/'] };
const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);

async function get(url, opts = {}) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA }, ...opts });
      return { status: r.status, location: r.headers.get('location'), text: opts.method === 'HEAD' ? '' : await r.text() };
    } catch (e) {
      if (i === 2) return { status: 0, error: String(e.cause?.code || e.message), text: '' };
    }
  }
}

async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } }));
  return out;
}

/* ---------- 1. Raw sitemaps (2 independent reads) ---------- */
async function readTree(url, children, entries) {
  const r = await get(url);
  const xml = r.text;
  const blocks = [...xml.matchAll(/<(url|sitemap)>([\s\S]*?)<\/\1>/g)].map((m) => ({
    loc: (m[2].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1]?.replace(/&amp;/g, '&'),
    lastmod: (m[2].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || null,
  }));
  if (/<sitemapindex/i.test(xml)) {
    for (const b of blocks) {
      const before = entries.length;
      await readTree(b.loc, children, entries);
      children.push({ sitemap: b.loc, lastmod: b.lastmod, urls: entries.length - before });
    }
  } else {
    for (const b of blocks) if (b.loc && !/\.(jpg|jpeg|png|webp|gif|pdf)$/i.test(b.loc)) entries.push({ url: new URL(b.loc).href, lastmod: b.lastmod, source: url });
  }
  if (r.status !== 200) throw new Error(`${url} HTTP ${r.status}`);
}
async function readSite(key) {
  const children = [], entries = [];
  await readTree(SITES[key], children, entries);
  const urls = [...new Set([...EXTRA[key], ...entries.map((e) => e.url)])];
  return { children, entries, urls };
}

const old = JSON.parse(readFileSync(oldFile, 'utf8'));
const current = JSON.parse(readFileSync(join(projectDir, 'data/urls.json'), 'utf8'));
const evidence = { scannedAt: new Date().toISOString(), baseline: { generatedAt: old.generatedAt }, discover: { generatedAt: current.generatedAt }, sites: {} };

log('reading sitemaps x2');
for (const key of Object.keys(SITES)) {
  const a = await readSite(key);
  const b = await readSite(key);
  const setA = new Set(a.urls), setB = new Set(b.urls), setOld = new Set(old.sites[key]), setCur = new Set(current.sites[key]);
  const added = a.urls.filter((u) => !setOld.has(u));
  const removed = old.sites[key].filter((u) => !setA.has(u));
  evidence.sites[key] = {
    children: a.children,
    counts: { baseline: setOld.size, discover: setCur.size, liveRead1: setA.size, liveRead2: setB.size },
    read1EqualsRead2: setA.size === setB.size && [...setA].every((u) => setB.has(u)),
    discoverEqualsLive: setCur.size === setA.size && [...setA].every((u) => setCur.has(u)),
    orderOnlyChanges: old.sites[key].filter((u) => setA.has(u)).length,
    added: added.map((u) => ({ url: u, lastmod: a.entries.find((e) => e.url === u)?.lastmod ?? null, sitemap: a.entries.find((e) => e.url === u)?.source ?? 'EXTRA' })),
    removed: removed.map((u) => ({ url: u, inRawRead1: setA.has(u), inRawRead2: setB.has(u) })),
    liveUrls: a.urls,
  };
}

/* ---------- 2. Status of every changed URL ---------- */
async function inspect(url) {
  const chain = [];
  let u = url, r;
  for (let hop = 0; hop < 8; hop++) {
    r = await get(u, { redirect: 'manual' });
    chain.push({ url: u, status: r.status });
    if (r.status >= 300 && r.status < 400 && r.location) u = new URL(r.location, u).href; else break;
  }
  const html = r.text || '';
  const pick = (re) => (html.match(re) || [])[1]?.trim() ?? null;
  return {
    url, finalUrl: u, finalStatus: r.status, redirects: chain.length - 1, chain,
    title: pick(/<title[^>]*>([^<]*)<\/title>/i),
    canonical: pick(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i) ?? pick(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i),
    robots: pick(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/i),
    notFoundText: /page (you are looking for )?(does not exist|not found|isn.t available)|we couldn.t find (the|this) page|404 - not found/i.test(html.slice(0, 200000)),
  };
}
log('inspecting changed urls');
for (const key of Object.keys(SITES)) {
  const s = evidence.sites[key];
  s.addedStatus = await pool(s.added.map((a) => a.url), 4, inspect);
  s.removedStatus = await pool(s.removed.map((a) => a.url), 4, inspect);
}

/* ---------- 3. Crawl: who still links to changed pages, broken product/checkout links ---------- */
const allLive = [...evidence.sites.course.liveUrls, ...evidence.sites.main.liveUrls];
const removedSet = new Set([...evidence.sites.course.removed, ...evidence.sites.main.removed].map((r) => r.url.replace(/\/$/, '')));
const addedSet = new Set([...evidence.sites.course.added, ...evidence.sites.main.added].map((r) => r.url.replace(/\/$/, '')));
const liveSet = new Set(allLive.map((u) => u.replace(/\/$/, '')));
const inbound = {};
const productLinks = new Map(); // product/checkout/thrivecart url -> Set(source)
log(`crawling ${allLive.length} pages`);
const crawl = await pool(allLive, 5, async (page) => {
  const r = await get(page);
  const hrefs = new Set();
  for (const m of r.text.matchAll(/href="([^"#]+)/g)) {
    try { hrefs.add(new URL(m[1].replace(/&amp;/g, '&'), page).href); } catch { /* ignore */ }
  }
  for (const h of hrefs) {
    const k = h.split('?')[0].replace(/\/$/, '');
    if (removedSet.has(k) || addedSet.has(k)) (inbound[k] ??= new Set()).add(page);
    if (/akashayogaacademy\.com\/product-page\/|checkout\.akashayogaacademy\.com\/|thrivecart\.com\//.test(h)) (productLinks.get(h) ?? productLinks.set(h, new Set()).get(h)).add(page);
  }
  return { page, status: r.status, links: hrefs.size };
});
evidence.crawl = {
  pages: crawl.length,
  failed: crawl.filter((c) => c.status !== 200).map((c) => ({ page: c.page, status: c.status })),
  inbound: Object.fromEntries(Object.entries(inbound).map(([k, v]) => [k, [...v].filter((p) => p.replace(/\/$/, '') !== k)])),
};
log(`checking ${productLinks.size} product/checkout links`);
const productChecks = await pool([...productLinks.keys()], 4, async (u) => {
  const i = await inspect(u);
  return { url: u, finalStatus: i.finalStatus, finalUrl: i.finalUrl, inSitemap: liveSet.has(u.split('?')[0].replace(/\/$/, '')), linkedFrom: [...productLinks.get(u)] };
});
evidence.crawl.productAndCheckoutLinks = productChecks;

/* ---------- 4. Re-check Critical / High / Medium findings in a real browser ---------- */
log('browser re-check of AKS-001..006');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, userAgent: UA, locale: 'en-US' });
async function open(url) {
  const page = await ctx.newPage();
  const resp = await page.goto(url, { waitUntil: 'load', timeout: 60_000 }).catch((e) => e);
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  for (const sel of ['[data-hook="consent-banner-apply-button"]']) await page.locator(sel).first().click({ timeout: 3000 }).catch(() => {});
  await page.getByRole('button', { name: /^no thanks$/i }).first().click({ timeout: 2000 }).catch(() => {});
  return { page, status: resp instanceof Error ? 0 : resp?.status() ?? 0, error: resp instanceof Error ? resp.message.split('\n')[0] : undefined };
}
const ctas = (page, re) => page.locator('a, button, [role=button]').evaluateAll((els, src) => {
  const rx = new RegExp(src, 'i');
  return els.map((e, i) => ({ i, text: (e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60), href: e.getAttribute('href'), abs: e.href || null, visible: !!(e.offsetWidth || e.offsetHeight) }))
    .filter((c) => rx.test(c.text));
}, re);
const isHome = (abs) => { try { const u = new URL(abs); return /akashayogaacademy\.com$/.test(u.hostname) && (u.pathname === '/' || u.pathname === '') && !u.hash; } catch { return false; } };

const findings = {};
const AKS002 = ['ytt', 'online-200-hr-v2', '200-hr-ttc-special', '200-hr-online-enroll-now-special', '200-hour-online-curriculum', 'testimonial-online-200-hour', 'dates-and-prices', 'bali-bliss', 'bali-retreat-enroll-now', 'intro-videos', 'guided-to-shoulderstand', 'warrior-2', 'brochure-download', 'design-your-schedule', 'giving-back', '200hr-yoga-teacher-training-online', '200hr-yoga-teacher-training-online-old'].map((p) => `https://www.akashayogaacademy.com/${p}`);
findings['AKS-001/002'] = [];
for (const url of AKS002) {
  const { page, status, error } = await open(url);
  const list = status ? await ctas(page, 'enrol') : [];
  const toHome = list.filter((c) => c.visible && isHome(c.abs));
  const rec = { url, status, finalUrl: page.url(), error, enrollCtas: list.filter((c) => c.visible).length, toHomepage: toHome.map((c) => `${c.text} → ${c.abs}`), stillPresent: toHome.length > 0 };
  if (url.endsWith('200-hr-online-enroll-now-special')) {
    rec.anchorOnly = list.filter((c) => c.visible && c.href?.includes('#')).map((c) => `${c.text} → ${c.href}`);
    rec.faqMentionsOther = await page.locator('body').innerText().then((t) => ['Kundalini India', 'India Pilgrimage', 'Bali Bliss'].filter((w) => t.includes(w))).catch(() => []);
    if (toHome.length) {
      const el = page.locator('a, button, [role=button]').nth(toHome[0].i);
      await el.scrollIntoViewIfNeeded().catch(() => {});
      await el.evaluate((e) => { e.style.outline = '4px solid red'; e.style.outlineOffset = '2px'; }).catch(() => {});
    }
    await page.screenshot({ path: join(outDir, 'screenshots', 'AKS-001.png') }).catch(() => {});
  }
  findings['AKS-001/002'].push(rec);
  log('AKS-002', url, rec.stillPresent);
  await page.close();
}

findings['AKS-003'] = [];
for (const [path, re] of [['/ytt-meet-the-teachers', '^enroll now$'], ['/breath-challenge', '^sign up now$']]) {
  const url = 'https://www.akashayogaacademy.com' + path;
  const { page, status } = await open(url);
  const buttons = page.locator('a, button, [role=button]').filter({ hasText: new RegExp(re.replace(/[$^]/g, ''), 'i') });
  const results = [];
  for (let k = 0; k < Math.min(await buttons.count(), 4); k++) {
    const b = buttons.nth(k);
    if (!(await b.isVisible().catch(() => false))) continue;
    const res = await b.click({ trial: true, timeout: 6000 }).then(() => 'clickable', (e) => (e.message.match(/<[^>]+> (from .*?)?intercepts pointer events/) || [e.message.split('\n')[0]])[0].slice(0, 160));
    results.push({ index: k, text: (await b.innerText().catch(() => '')).trim(), result: res });
    if (res !== 'clickable' && results.filter((x) => x.result !== 'clickable').length === 1) {
      await b.scrollIntoViewIfNeeded().catch(() => {});
      await page.screenshot({ path: join(outDir, 'screenshots', `AKS-003${path.replace(/\//g, '_')}.png`) }).catch(() => {});
    }
  }
  findings['AKS-003'].push({ url, status, buttons: results, stillPresent: results.some((r) => r.result !== 'clickable') });
  await page.close();
}

{
  const url = 'https://course.akashayogaacademy.com/checkout?product=this-product-does-not-exist';
  const { page, status } = await open(url);
  const iframe = page.locator('iframe[src*="thrivecart"]');
  await iframe.first().waitFor({ state: 'attached', timeout: 20_000 }).catch(() => {});
  const src = await iframe.first().getAttribute('src').catch(() => null);
  await page.screenshot({ path: join(outDir, 'screenshots', 'AKS-004.png') }).catch(() => {});
  findings['AKS-004'] = { url, status, thrivecartIframe: src, stillPresent: !!src };
  await page.close();
}
{
  const url = 'https://course.akashayogaacademy.com/';
  const { page } = await open(url);
  const links = await page.locator('a[href]').evaluateAll((els) => els.map((e) => ({ text: (e.innerText || '').trim().slice(0, 40), href: e.getAttribute('href') })).filter((l) => /\/checkout/.test(l.href)));
  const noProduct = links.filter((l) => !/product=/.test(l.href));
  findings['AKS-006'] = { url, checkoutLinks: links, withoutProduct: noProduct, stillPresent: noProduct.length > 0 };
  await page.close();
}
{
  const url = 'https://www.akashayogaacademy.com/challenge-page/33418045-401b-4a21-91fa-b3185daf7a5b';
  const { page, status } = await open(url);
  const link = await page.locator('a').filter({ hasText: /go to the app/i }).first().getAttribute('href', { timeout: 5000 }).catch(() => null);
  let target = null;
  if (link) {
    const p2 = await ctx.newPage();
    const r = await p2.goto(new URL(link, url).href, { waitUntil: 'domcontentloaded', timeout: 30_000 }).catch((e) => e);
    target = { href: link, status: r instanceof Error ? 0 : r?.status(), finalUrl: p2.url() };
    await p2.close();
  }
  findings['AKS-005'] = { url, status, inSitemap: liveSet.has(url), goToApp: target, stillPresent: target ? target.status === 404 : null };
  await page.close();
}
findings['AKS-013/017'] = await pool(['https://course.akashayogaacademy.com/15th-anniversary', 'https://www.akashayogaacademy.com/calendar-sign-up', 'https://www.akashayogaacademy.com/akasha-calendar', 'https://www.akashayogaacademy.com/200hr-yoga-teacher-training-online-old'], 4, async (u) => ({ ...(await inspect(u)), inSitemap: liveSet.has(u) }));
await browser.close();
evidence.findings = findings;

for (const s of Object.values(evidence.sites)) delete s.liveUrls;
writeFileSync(join(outDir, 'evidence.json'), JSON.stringify(evidence, null, 2));
log('done');
