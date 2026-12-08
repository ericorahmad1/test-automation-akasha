/**
 * MIGRATION: every URL of the old Wix site (www.akashayogaacademy.com before Dec 2026) must keep working.
 *
 *   Old URL → follows the 301 → lands on the page agreed in data/legacy-wix-redirects.json (path + query)
 *   If it lands on /checkout?product=X, X must be a product the checkout knows (no silent 200hr fallback)
 *
 * The baseline is the redirect map live on 2026-12-07 (262 URLs, reviewed). A deploy that drops or changes
 * a redirect shows up here. Only HTTP requests, no browser, one request per test: read-only and fast.
 */
import { readFileSync } from 'node:fs';
import { COURSE_CHECKOUT_PRODUCTS } from '../config';
import { test } from '../fixtures';
import { Issues } from '../../../core/findings/issues';
import { siteDir } from '../../../core/config';

const { redirects } = JSON.parse(readFileSync(siteDir('course', 'data', 'legacy-wix-redirects.json'), 'utf8')) as {
  redirects: Record<string, string>;
};

/** The server never sees the #fragment, so compare path + query only. */
const withoutHash = (pathAndQuery: string) => pathAndQuery.split('#')[0];

test.describe('Migration: old Wix URLs still land on the right page', { tag: '@migration' }, () => {
  for (const [from, to] of Object.entries(redirects)) {
    test(`${decodeURI(from)} → ${to}`, async ({ request, findings }) => {
      findings.pageUrl = from;
      const steps = [`Open ${from}`];

      let status = 0;
      let finalUrl = '';
      try {
        const res = await request.get(from, { maxRedirects: 10, failOnStatusCode: false, timeout: 30_000 });
        status = res.status();
        finalUrl = res.url();
      } catch (e) {
        finalUrl = (e as Error).message.split('\n')[0];
      }

      if (status === 0 || status >= 400) {
        await findings.report(Issues.legacyUrlBroken, { expected: to, actual: status ? `HTTP ${status} at ${finalUrl}` : finalUrl, steps });
        return;
      }

      const landed = new URL(finalUrl);
      if (landed.pathname + landed.search !== withoutHash(to)) {
        await findings.report(Issues.legacyUrlRedirectChanged, { expected: to, actual: landed.pathname + landed.search, steps });
      }

      const product = landed.pathname === '/checkout' ? landed.searchParams.get('product') : null;
      if (product !== null && !COURSE_CHECKOUT_PRODUCTS[product]) {
        await findings.report(Issues.checkoutLinkUnknownProduct, {
          element: `${from} → ${landed.pathname}${landed.search}`, expected: `One of: ${Object.keys(COURSE_CHECKOUT_PRODUCTS).join(', ')}`, actual: product, steps,
        });
      }
    });
  }
});
