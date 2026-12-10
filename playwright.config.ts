import { defineConfig, devices } from '@playwright/test';
import { ACTIVE_SITE_KEYS, isSiteKey, SITE_KEYS, SITES, type SiteKey } from './core/config';

/**
 * One project per website; the project name is the site key (course / www) used everywhere else.
 * Each site keeps its own tests, data, test-results and reports under sites/<site>/.
 *
 * SITE=<key> limits the run to one site AND puts Playwright's HTML report in that site's folder.
 * `npm run test:course` / `npm run test:www` (scripts/run-sites.mjs) set it for you.
 * https://playwright.dev/docs/test-projects
 */
const only = process.env.SITE;
if (only && !isSiteKey(only)) throw new Error(`SITE="${only}" is not a site. Use one of: ${SITE_KEYS.join(', ')}`);
// Without SITE, legacy sites (www = the old Wix site) are left out: they only run with SITE=<key>.
const siteKeys: SiteKey[] = only ? [only as SiteKey] : ACTIVE_SITE_KEYS;

export default defineConfig({
  testDir: './sites',
  globalSetup: './core/global-setup.ts', // blocks a second run of the same site while one is active
  fullyParallel: true,
  forbidOnly: !!process.env.CI, // a forgotten test.only must not silently skip the rest in CI
  workers: Number(process.env.WORKERS || 4), // keep it polite to production
  retries: Number(process.env.RETRIES ?? 1), // production + network: retry once before calling it a finding
  timeout: 180_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: only ? `sites/${only}/reports/playwright-html` : 'playwright-report', open: 'never' }],
    ['./core/findings/reporter.ts'],
  ],
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1366, height: 900 },
    userAgent: devices['Desktop Chrome'].userAgent + ' AkashaQA/1.0',
    locale: 'en-US',
    actionTimeout: 15_000,
    navigationTimeout: 60_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  // Also where --last-failed keeps its list, so each site remembers its own failures.
  outputDir: only ? `sites/${only}/test-results` : 'test-results',

  projects: siteKeys.map((key) => ({
    name: key,
    testDir: `./sites/${key}/tests`,
    outputDir: `./sites/${key}/test-results`,
    // site.json "use": e.g. www sets testIdAttribute "data-hook", so getByTestId('add-to-cart') reads Wix's data-hook.
    use: { baseURL: SITES[key].baseURL, ...SITES[key].use },
  })),
});
