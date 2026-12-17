// Read-only price snapshot of the live site. Never types into a form and never clicks Pay / Complete Order.
//
//   node snapshot.mjs <projectDir> <outFile.json> [baseline.json]
//
// 1. promos.json: the price table the Next.js site is built from (found in its JS bundle)
// 2. Every sales page: the US$ amounts shown, the struck-through ones, payment-plan texts and checkout links
// 3. Every ThriveCart product: the "Payment information" block (price options + total)
// With a baseline file, prints what changed since then (exit code 1 when something changed).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [projectDir, outFile, baselineFile] = process.argv.slice(2);
if (!projectDir || !outFile) {
  console.error('Usage: node snapshot.mjs <projectDir> <outFile.json> [baseline.json]');
  process.exit(2);
}
const require = createRequire(join(projectDir, 'package.json'));
const { chromium } = require('@playwright/test');

const BASE = 'https://www.akashayogaacademy.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 AkashaQA/1.0';
const PAGES = ['/', '/courses', '/promo', '/200h-essential', '/200h-premium', '/300h-ytt', '/80h-yin', '/80h-meditation', '/80h-hatha-pranayama', '/kundalini-india', '/feminine-wisdom'];
const CHECKOUTS = ['essential', 'essential-plan', 'premium', '300h-ytt', '80h-yin', '80h-meditation', '80h-hatha-pranayama', 'kundalini-india', 'feminine-wisdom'];
const log = (...a) => console.error(new Date().toISOString().slice(11, 19), ...a);
const get = async (url) => (await fetch(url, { headers: { 'user-agent': UA } })).text();
const uniq = (a) => [...new Set(a)].sort();
const money = (s) => uniq((s.match(/US\$\s?[\d,]+/g) ?? []).map((m) => m.replace(/[\s,]/g, '')));

/* ---------- 1. promos.json from the JS bundle ---------- */
async function promos() {
  const html = await get(`${BASE}/checkout?product=essential`);
  for (const src of uniq(html.match(/\/_next\/static\/chunks\/[^"]+\.js/g) ?? [])) {
    const js = await get(BASE + src);
    const m = js.match(/JSON\.parse\('(\{"r":\{"essential":.*?)'\)\.r/);
    if (m) return { chunk: src, table: JSON.parse(m[1].replace(/\\'/g, "'")).r };
  }
  return { chunk: null, table: null };
}

/* ---------- 2 + 3. pages and ThriveCart (one browser, sequential) ---------- */
async function rendered() {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ userAgent: UA, viewport: { width: 1366, height: 900 } })).newPage();
  const pages = {};
  for (const path of PAGES) {
    log('page', path);
    await page.goto(BASE + path, { waitUntil: 'load', timeout: 60_000 });
    await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
    pages[path] = await page.evaluate(() => {
      const text = document.body.innerText;
      const struck = [...document.querySelectorAll('.line-through, del, s')].map((e) => e.textContent.replace(/[\s,]/g, ''));
      const plans = [...text.matchAll(/[^\n]{0,40}(?:\d+[ -]?(?:×|x)\s?US\$\s?[\d,]+|\d+[- ]month plan[^\n]{0,40}|monthly payments? of US\$\s?[\d,]+)[^\n]{0,60}/gi)].map((m) => m[0].replace(/\s+/g, ' ').trim());
      const checkoutLinks = [...document.querySelectorAll('a[href*="/checkout"]')].map((a) => a.getAttribute('href'));
      return { text, struck, plans, checkoutLinks };
    });
    pages[path] = {
      prices: money(pages[path].text),
      struck: uniq(pages[path].struck.filter((s) => /\d/.test(s))),
      plans: uniq(pages[path].plans),
      checkoutLinks: uniq(pages[path].checkoutLinks),
    };
  }
  const checkouts = {};
  for (const product of CHECKOUTS) {
    log('checkout', product);
    await page.goto(`${BASE}/checkout?product=${product}`, { waitUntil: 'load', timeout: 60_000 });
    const frame = page.frameLocator('iframe[src*="thrivecart"]');
    await frame.getByText(/payment information/i).first().waitFor({ timeout: 30_000 }).catch(() => {});
    const iframe = await page.locator('iframe[src*="thrivecart"]').first().getAttribute('src').catch(() => null);
    const body = (await frame.locator('body').innerText({ timeout: 5_000 }).catch(() => '')).replace(/\s+/g, ' ');
    const heading = await page.locator('h1').first().innerText({ timeout: 2_000 }).catch(() => null);
    checkouts[product] = {
      thrivecart: iframe ? new URL(iframe).pathname : null,
      payment: body.match(/Payment information.*?(?=Pay with|Complete Order|$)/i)?.[0] ?? null,
      couponField: /have a coupon code/i.test(body),
      heading: iframe ? null : heading,
    };
  }
  await browser.close();
  return { pages, checkouts };
}

function diff(before, after, path = '') {
  const out = [];
  if (JSON.stringify(before) === JSON.stringify(after)) return out;
  if (before && after && typeof before === 'object' && typeof after === 'object' && !Array.isArray(before)) {
    for (const k of uniq([...Object.keys(before), ...Object.keys(after)])) out.push(...diff(before[k], after[k], `${path}.${k}`));
    return out;
  }
  return [`${path.slice(1)}:\n    before ${JSON.stringify(before)}\n    after  ${JSON.stringify(after)}`];
}

const snapshot = { takenAt: new Date().toISOString(), site: BASE, promos: await promos(), ...(await rendered()) };
writeFileSync(outFile, JSON.stringify(snapshot, null, 2) + '\n');
log('written', outFile);

if (baselineFile) {
  const baseline = JSON.parse(readFileSync(baselineFile, 'utf8'));
  const changes = diff({ promos: baseline.promos.table, pages: baseline.pages, checkouts: baseline.checkouts }, { promos: snapshot.promos.table, pages: snapshot.pages, checkouts: snapshot.checkouts });
  console.log(changes.length ? `${changes.length} change(s) since ${baseline.takenAt}:\n  ${changes.join('\n  ')}` : `No change since ${baseline.takenAt}.`);
  process.exit(changes.length ? 1 : 0);
}
