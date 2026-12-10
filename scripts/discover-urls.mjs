/**
 * Reads a site's sitemap (following sitemap indexes) and writes sites/<site>/data/urls.json,
 * which the tests use to create one test per page. Prints what changed since the last discovery.
 *
 *   node scripts/discover-urls.mjs            # every active site (legacy sites only when named)
 *   node scripts/discover-urls.mjs www        # one site
 *
 * Domains and sitemaps come from sites/<site>/site.json (the same file the tests read).
 * URLs are written homepage first, then sorted, so a git diff only shows real additions/removals
 * (Wix returns its sitemap in a different order on every request).
 * Always writes the FULL list. SMOKE=1 / MAX_PAGES_PER_SITE are applied when the tests load it.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const ALL = readdirSync('sites', { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(`sites/${d.name}/site.json`)).map((d) => d.name);
const requested = process.argv.slice(2);
const unknown = requested.filter((s) => !ALL.includes(s));
if (unknown.length) {
  console.error(`Unknown site: ${unknown.join(', ')}. Use one of: ${ALL.join(', ')}`);
  process.exit(1);
}
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AkashaQA/1.0';

async function readSitemap(url, seen = new Set()) {
  if (seen.has(url)) return [];
  seen.add(url);
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`Sitemap ${url} → HTTP ${res.status}`);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  if (/<sitemapindex/i.test(xml)) {
    const nested = [];
    for (const l of locs) nested.push(...(await readSitemap(l, seen))); // one at a time: Wix rate-limits bursts
    return nested;
  }
  return locs.filter((l) => !/\.(jpg|jpeg|png|webp|gif|pdf)$/i.test(l));
}

let failed = false;
// Legacy sites ("legacy": true in site.json) keep their URL list frozen unless named explicitly.
const isLegacy = (key) => JSON.parse(readFileSync(`sites/${key}/site.json`, 'utf8')).legacy === true;
for (const key of requested.length ? requested : ALL.filter((k) => !isLegacy(k))) {
  const dir = `sites/${key}`;
  const lock = `${dir}/.qa-run.lock`;
  // Never overwrite the URL list while a test run of this site is using it (see core/global-setup.ts)
  if (existsSync(lock)) {
    const pid = Number(readFileSync(lock, 'utf8'));
    let alive = false;
    try { process.kill(pid, 0); alive = true; } catch { /* process is gone */ }
    if (alive) {
      console.error(`[${key}] a test run is active (pid ${pid}). Wait until it finishes, then try again.`);
      failed = true;
      continue;
    }
  }

  const site = JSON.parse(readFileSync(`${dir}/site.json`, 'utf8'));
  let found;
  try {
    found = await readSitemap(site.sitemap);
  } catch (e) {
    console.error(`[${key}] ${e.message}: keeping the previous URL list.`);
    failed = true;
    continue;
  }
  // new URL().href normalises "https://x.com" → "https://x.com/" so the homepage is not tested twice
  const extra = site.extraUrls.map((u) => new URL(u).href);
  const rest = [...new Set(found.map((u) => new URL(u).href))].filter((u) => !extra.includes(u)).sort();
  const urls = [...extra, ...rest];

  const file = `${dir}/data/urls.json`;
  const previous = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  mkdirSync(`${dir}/data`, { recursive: true });
  writeFileSync(file, JSON.stringify({ generatedAt: new Date().toISOString(), site: key, count: urls.length, urls }, null, 2) + '\n');

  console.log(`[${key}] ${urls.length} URLs → ${file}`);
  if (previous) {
    const before = new Set(previous.urls);
    const added = urls.filter((u) => !before.has(u));
    const removed = previous.urls.filter((u) => !urls.includes(u));
    console.log(`[${key}] since ${previous.generatedAt.slice(0, 10)}: +${added.length} added, -${removed.length} removed`);
    for (const u of added) console.log(`   + ${u}`);
    for (const u of removed) console.log(`   - ${u}`);
  }
}
// exitCode instead of process.exit(): exiting while fetch sockets are still closing
// crashes Node 24 on Windows (libuv "UV_HANDLE_CLOSING" assertion).
process.exitCode = failed ? 1 : 0;
