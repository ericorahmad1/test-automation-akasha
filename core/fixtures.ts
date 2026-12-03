/**
 * Shared fixtures for both sites. Specs do NOT import this file directly: they import their
 * own site's fixtures, which extend this one with that site's Page Objects:
 *
 *   import { test, expect } from '../fixtures';        // inside sites/<site>/tests/
 *
 * Every fixture is created only when a test asks for it.
 * https://playwright.dev/docs/test-fixtures
 */
import { test as base, expect } from '@playwright/test';
import { isSiteKey, SITE_KEYS, type SiteKey } from './config';
import { Findings } from './findings/findings';
import { SiteNavigation } from './pages/site-navigation';
import { SitePage } from './pages/site-page';
import { collectErrors, type CollectedErrors } from './utils/error-collector';

export interface CoreFixtures {
  /** Which site this test runs against: the Playwright project name. */
  site: SiteKey;
  /** Records issues for the findings report (see core/findings/findings.ts). */
  findings: Findings;
  /** JS errors, console errors and failed requests collected during the test. */
  errors: CollectedErrors;
  /** Base Page Object: open() = goto + wait for hydration + close cookie banner. */
  sitePage: SitePage;
  navigation: SiteNavigation;
}

export const test = base.extend<CoreFixtures>({
  site: async ({}, use, testInfo) => {
    const name = testInfo.project.name;
    if (!isSiteKey(name)) throw new Error(`Project "${name}" is not a site. Use one of: ${SITE_KEYS.join(', ')}`);
    await use(name);
  },
  findings: async ({ page, site }, use, testInfo) => {
    await use(new Findings(page, testInfo, site));
  },
  errors: async ({ page }, use) => {
    await use(collectErrors(page));
  },
  sitePage: async ({ page }, use) => use(new SitePage(page)),
  navigation: async ({ page }, use) => use(new SiteNavigation(page)),
});

export { expect };
