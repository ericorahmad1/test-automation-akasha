/**
 * Test data: the sitemap URLs of one site, written by `npm run discover`
 * (scripts/discover-urls.mjs → sites/<site>/data/urls.json).
 *
 * Tests are generated from this list when Playwright loads the spec files,
 * so it has to exist before `playwright test` starts.
 */
import { existsSync, readFileSync } from 'node:fs';
import { siteDir, type SiteKey } from '../config';

const SMOKE_PAGES_PER_SITE = 8;

/** Every URL of the site, homepage first, then sorted (stable between runs). */
export function allUrls(site: SiteKey): string[] {
  const file = siteDir(site, 'data', 'urls.json');
  if (!existsSync(file)) throw new Error(`${file} is missing: run \`npm run discover -- ${site}\` first.`);
  return (JSON.parse(readFileSync(file, 'utf8')) as { urls: string[] }).urls;
}

/**
 * Pages for the page-health crawl.
 *   SMOKE=1               → only the first 8 pages
 *   MAX_PAGES_PER_SITE=N  → only the first N pages
 */
export function sitemapUrls(site: SiteKey): string[] {
  const cap = process.env.SMOKE === '1' ? SMOKE_PAGES_PER_SITE : Number(process.env.MAX_PAGES_PER_SITE || Infinity);
  return allUrls(site).slice(0, cap);
}
