# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Playwright + TypeScript QA suite that runs against the **live production** Akasha website. Since the Dec 2026 migration, `www.akashayogaacademy.com` is the Next.js app (ThriveCart iframe + Stripe) that also serves `course.akashayogaacademy.com` (canonical → www); the `course` site folder tests it (baseURL www) and `sites/course/tests/legacy-redirects.spec.ts` checks every old Wix URL against `sites/course/data/legacy-wix-redirects.json`. `sites/www` is the old Wix suite, `"legacy": true` in its `site.json`: skipped by `npm test`, `discover` and the default Playwright projects; keep its reports untouched as the pre-migration reference. The two sites are kept **separate**: each has its own folder under `sites/` with config, Page Objects, tests, URL data and findings reports. Rather than pass/fail alone, each run produces a grouped **findings report** per site for the web team. README.md has the command table and severity table. Indonesian docs: `docs/GUIDE.md` (workflow, old→new structure, recommendations), `docs/TESTING-CHECKLIST.md` (coverage status per item: update it when adding tests), `docs/ADDING-TESTS.md` (recipes), `docs/manual-tests/MANUAL-TEST-CASES.md`.

**Production safety:** tests must never complete a payment or submit a lead form. Course checkout tests click **nothing inside the ThriveCart iframe** (no Complete Order, PayPal or card buttons) and type nothing: they only check that the form, the Complete Order button and the Stripe fields render, then leave via ✕ / "Leave anyway". The legacy Wix suite clicks "Continue" with an **empty** form to trigger client-side validation. Keep any new checkout test at least this strict. Wix rate-limits bursts (HTTP 429 at ~5 parallel requests), so keep `WORKERS` ≤ 4 and keep ad-hoc crawls sequential.

## Commands

```bash
npm install && npx playwright install chromium webkit   # webkit: iPhone project of @mobile
npm run check                                  # tsc --noEmit + eslint: run before committing
npm run discover                               # active sites' sitemaps → sites/<site>/data/urls.json, prints +/- URLs (legacy only when named: -- www)
npm test                                       # = npm run test:course (full run of the active site, discover first)
npm run test:smoke                             # SMOKE=1: first 8 sitemap pages + all checkout/migration tests (~10 min)
npm run test:checkout | test:health | test:navigation | test:migration | test:pricing | test:mobile   # one tag each
npm run test:course -- --grep "80h-yin"        # single test: args after -- go to playwright test
npm run test:course -- --merge --last-failed   # re-run failures, merge into that site's report
npm run test:course -- --no-discover           # skip the sitemap download
npm run test:www-legacy                        # old Wix suite (no discover); overwrites the legacy reports, so don't run it casually
npm run report:course | report:www-legacy      # Playwright HTML report
SITE=course npx playwright test --list         # list tests without hitting the site
```

On Windows PowerShell set env vars first: `$env:WORKERS=2; npm test`.

Env vars: `SITE` (limit config to one project), `WORKERS` (default 4), `RETRIES` (default 1), `SMOKE=1`, `MAX_PAGES_PER_SITE=N`, `CHECK_EXTERNAL=1`, `FINDINGS_MERGE=1` (what `--merge` sets).

- `scripts/run-sites.mjs <site...> [args]` (behind every `test*` script) runs discover + `playwright test` **once per site** with `SITE=<key>`, so each site gets its own HTML report/test-results (`sites/<site>/reports/playwright-html`, `sites/<site>/test-results`, which is also where `--last-failed` remembers failures), and continues to the next site on failure. Without `SITE`, `playwright.config.ts` loads only non-legacy sites (`ACTIVE_SITE_KEYS`).
- Tags: the shared suites tag `@health` / `@navigation`, checkout specs `@checkout`, legacy redirects `@migration`, announced prices `@pricing`, phone checks `@mobile`. Give new `describe` blocks one of these so the `test:<tag>` scripts pick them up.
- **Mobile (`@mobile`):** `sites/course/mobile-suite.ts` runs from `tests/mobile-iphone.spec.ts` (WebKit) and `tests/mobile-android.spec.ts` (Chromium), each with a file-level `test.use(mobileDevice(...))`: the browser engine can't change inside a `describe`, and the project stays `course` so the reporter and `--merge` keep working. Blank-page detection is `SitePage.screenState()` / `isBlankScreen()`. On phones use `mainEnrollButton` (the closed hamburger menu holds an opacity-0 "Enroll Now"), and close the timed Popupsmart promo popup with its ✕ only (`addLocatorHandler`). Slow 4G and JS-off tests exist only for Chromium.
- **Prices are time-boxed:** `COURSE_PRICING` + `PRICING_PHASE` in `sites/course/config.ts` describe one marketing promo phase; `pricing.spec.ts` skips itself after `PRICING_PHASE.end`, and checkout products with `until` (e.g. `essential-plan`) skip after that date. A new phase = update those tables (source: #marketing-announcement). Payment-plan tests only click the plan choice and "Continue to Checkout"; the partner-link case sets the `akasha_aff_aid` cookie instead of visiting `?a_aid=` so no affiliate click is recorded.
- Specs generate one test per URL **at load time** from `sites/<site>/data/urls.json` (committed), so it must exist before `playwright test`. Discover writes the homepage first, then sorted URLs, so git diffs only show real sitemap changes.
- One run per site at a time: `core/global-setup.ts` writes `sites/<site>/.qa-run.lock` (PID) for every project in the run; `discover` refuses while that site's lock is alive. Delete a stale lock only if its PID is gone.

## Architecture

- **Site registry:** `sites/<site>/site.json` is the single source for domain, sitemap, issue-ID prefix (`AKS-C`/`AKS-W`) and extra Playwright `use` options (www: `testIdAttribute: 'data-hook'`, so `getByTestId()` reads Wix `data-hook`). `core/config.ts` imports both into `SITES`/`SiteKey`; `playwright.config.ts` builds one project per site from it, and the `.mjs` scripts read the JSON directly. Adding a site = new `site.json` + register in `SITES`.
- **Dependency direction:** `sites/*` → `core/`; the two sites never import each other. The one exception is `core/suites/page-health.ts` importing `COURSE_CHECKOUT_PRODUCTS` from `sites/course/config.ts`, because both sites link to `course…/checkout?product=` and those links are validated against the same catalogue. Per-site options are passed in (`definePageHealthTests('course', { pageProduct: COURSE_PAGE_PRODUCT })`).
- **Findings model** (spread across several files):
  - `core/findings/issues.ts` is the catalogue of issue types. `severity` is set **only** here; `title` is the grouping key in the report.
  - `core/findings/findings.ts` is the `findings` fixture. `findings.check(() => expect(...), Issue, details)` runs a web-first assertion and, on failure, records the issue and returns `false` instead of throwing. `findings.report(Issue, details)` records directly. Critical/High/Medium call `expect.soft` (test goes red but keeps running) and take a screenshot; Low/Info are only reported. Findings travel to the reporter as `finding` test attachments.
  - `core/findings/reporter.ts` splits results by project and writes `sites/<site>/reports/findings-report.{html,md}`, `findings.json`, `screenshots/` for **only the sites that ran**. Groups by severity+category+title into `<prefix>-NNN` IDs (renumbered every run). Only the last retry counts; a test that crashes without a finding becomes a Medium "Test error". Merge mode replaces only re-run tests, keyed by `testTitle` (`project › describe › test`).
  - So tests deliberately branch on results and continue after failures; the ESLint config turns off the Playwright rules that would forbid this.
- **Fixtures:** `core/fixtures.ts` has `site`, `findings`, `errors`, `sitePage`, `navigation`. Each `sites/<site>/fixtures.ts` extends it with that site's Page Objects; specs import `test`/`expect` from `../fixtures`, never from `@playwright/test`.
- **Page Objects** hold all selectors: shared bases in `core/pages/`, site-specific ones in `sites/<site>/pages/`. `SitePage.open()` = goto + bounded `networkidle` wait for hydration (Wix/ThriveCart ignore clicks before hydration, which would cause false "CTA does nothing" findings) + dismiss cookie banners.
- **Shared suites (`core/suites/`):** page-health and navigation, called from 2-line specs in each site. Site-specific flows: `sites/course/tests/checkout.spec.ts`, `sites/www/tests/store-checkout.spec.ts`, `sites/www/tests/enroll-pages.spec.ts`. Wix product/enroll lists (`sites/www/config.ts`) always use every URL, even in smoke mode.

## Conventions

- New kind of problem → add an entry to `Issues` in `core/findings/issues.ts`; don't hard-code severities in tests.
- Site-specific code (selectors, products, URL patterns) goes in `sites/<site>/`; only code both sites use goes in `core/`.
- New locators go in the Page Object, not the spec. Prefer `getByRole`/`getByText`.
- Group flows with `test.step(...)`. No `page.waitForTimeout()`; wait on an `expect(...)` instead (lint enforces this). `no-floating-promises` is an error.
- New course with a `?product=` key → update both `COURSE_CHECKOUT_PRODUCTS` and `COURSE_PAGE_PRODUCT` in `sites/course/config.ts`.

## Docs and reports in git

`sites/<site>/reports/` (except `playwright-html/`) and `sites/<site>/data/urls.json` are generated but committed as the latest state. `docs/archive/` holds reports already shared with stakeholders (the 12 Nov 2026 combined run, its hand-written `akasha-qa-report.{md,pdf}` and the Indonesian `discord-message.md`). `docs/reviews/` holds manual reviews with evidence. Don't modify archived reports or reviews unless asked.
