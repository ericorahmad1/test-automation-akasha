# Akasha QA Automation

Automated checks (Playwright) for the Akasha website. Each site has its **own folder, tests, data and reports**:

| Site | Folder | Platform | Issue IDs | Status |
|---|---|---|---|---|
| **www.akashayogaacademy.com** (+ course.akashayogaacademy.com, same app) | [`sites/course/`](sites/course/README.md) | Next.js on Vercel + ThriveCart checkout | `AKS-C-001…` | **Active** |
| www.akashayogaacademy.com **before Dec 2026** | [`sites/www/`](sites/www/README.md) | Wix + Wix Stores | `AKS-W-001…` | **Legacy**: kept as the pre-migration reference |

> **Dec 2026 migration:** www moved from Wix to the Next.js app that already ran course.akashayogaacademy.com.
> The `course` suite now tests www (its sitemap and canonical URLs are www), plus every old Wix URL (`@migration`).
> The `www` suite is Wix-specific and `"legacy": true` in its `site.json`: `npm test` / `discover` skip it, its reports stay as they were.

They check every sitemap page, the navigation, and every checkout / enroll button, and write a findings report you can hand straight to the web team.
Docs (Bahasa Indonesia): **[GUIDE](docs/GUIDE.md)** (maintenance, what changed, recommendations) · **[TESTING-CHECKLIST](docs/TESTING-CHECKLIST.md)** (functional / non-functional / visual, with current coverage) · **[ADDING-TESTS](docs/ADDING-TESTS.md)** (how to add scenarios) · **[manual test cases](docs/manual-tests/MANUAL-TEST-CASES.md)**.

> ⚠ The tests run against **production** and **never complete a payment or submit a lead form**.
> Course checkout tests type nothing and click no button inside the ThriveCart form (Complete Order,
> PayPal, card): they only check that it renders. The legacy Wix suite clicks "Continue" with an
> **empty** form to trigger client-side validation; adding a product to the Wix cart only creates an anonymous cart.

## Quick start

```bash
npm install
npx playwright install chromium webkit   # webkit = iPhone tests (@mobile)

npm run test:smoke      # 8 pages + every checkout and migration test (~10 min)
npm test                # full run of the active site (= npm run test:course)
npm run test:migration  # only the 262 old Wix URLs (~1 min)
npm run test:pricing    # announced prices & payment plans on pages and checkouts (~5 min)
npm run test:mobile     # sales pages + checkout on iPhone 15 (WebKit) and Pixel 7: blank page, Back, Slow 4G, JS off
```

| Command | What it does |
| --- | --- |
| `npm run discover` | Sitemaps → `sites/<site>/data/urls.json`, and prints which URLs were **added / removed** since last time. Legacy sites only when named (`npm run discover -- www`). Every `test*` script runs it first. |
| `npm run test:checkout` / `test:health` / `test:navigation` / `test:migration` / `test:pricing` / `test:mobile` | One kind of test (tag `@checkout` / `@health` / `@navigation` / `@migration` / `@pricing` / `@mobile`). With `--grep`, add `--merge` to keep the rest of the report. |
| `npm run test:course -- --grep "80h-yin"` | Anything after `--` goes to `playwright test` (title / tag filter, `--headed`, `--debug`…) |
| `npm run test:course -- --merge --last-failed` | Re-run only the failed tests of that site and **merge** the result into its existing report |
| `npm run test:www-legacy` | The old Wix suite (no discover). Only meaningful against a Wix site: it overwrites the legacy reports. |
| `npm run test:course -- --no-discover` | Reuse the current URL list (no sitemap download) |
| `npm run report:course` / `report:www-legacy` | Open Playwright's HTML report for that site (traces, screenshots, steps) |
| `npm run codegen` | Record clicks in a browser to find locators for a Page Object |
| `npx playwright test --ui` | Playwright UI mode, active sites (pick tests, watch them run, time-travel through steps) |
| `npm run check` | Type-check + lint (run before committing) |

Environment variables: `WORKERS=2` (default 4; keep ≤ 4 for Wix), `RETRIES=0` (default 1, so a network blip is not reported as a finding),
`SMOKE=1`, `MAX_PAGES_PER_SITE=N`, `CHECK_EXTERNAL=1` (also check Instagram, YouTube… links).
In PowerShell set them first: `$env:WORKERS=2; npm test`.

> Only **one run per site at a time**: a second run of the same site is refused while one is active (`sites/<site>/.qa-run.lock`).
> Keep the laptop awake during a full run (sleep shows up as `ERR_NETWORK_IO_SUSPENDED` / timeouts).

## Output (per site)

| File | For whom |
| --- | --- |
| `sites/<site>/reports/findings-report.html` | **Main report**: grouped issues, severity, repro steps, screenshot, every affected page. Filterable. |
| `sites/<site>/reports/findings-report.md` | Same content in Markdown (Jira / ClickUp / Discord) |
| `sites/<site>/reports/findings.json` | Machine-readable (dashboards, CI, merge mode) |
| `sites/<site>/reports/playwright-html/` | Developer view: per-test trace with every `test.step` (not committed) |
| `docs/archive/<date>-…/` | Reports that were shared with the team (the 12 Nov 2026 combined run is there) |
| `docs/reviews/<date>-…/` | Manual reviews with evidence (e.g. the 3 Dec 2026 sitemap & findings review) |

The same issue on many pages (e.g. one console error on 120 Wix pages) is reported **once**, with the list of affected pages.

### Severity

| Level | Meaning | Example |
| --- | --- | --- |
| **Critical** | Blocks a purchase | Checkout doesn't load, Add to Cart does nothing, enroll button → 404 |
| **High** | Wrong/broken in the purchase or main flow | Page 404 in sitemap, CTA covered by another element, wrong course in checkout |
| **Medium** | Broken but with a workaround | Broken normal link, invalid product falls back to 200hr |
| **Low** | Quality / SEO / noise | Wrong page title, console errors, sitemap redirects |
| **Info** | Known third-party noise | CSP report-only warnings |

Critical/High/Medium make the test fail (red in Playwright); Low/Info are only reported.
Severities are defined in one place: [`core/findings/issues.ts`](core/findings/issues.ts).

## Project layout

```text
playwright.config.ts            one project per site (from core/config.ts); SITE=<key> runs one site
core/                           shared by both sites: knows sites only through sites/*/site.json
  config.ts                     site registry + CTA wording + accepted console noise
  fixtures.ts                   base fixtures: site, findings, errors, sitePage, navigation
  findings/                     issues.ts (severity) · findings.ts (check/report) · reporter.ts (report per site)
  pages/                        SitePage (open = goto + hydration + cookie banner), SiteNavigation
  suites/                       page-health + navigation tests used by both sites
  utils/                        sitemap data, link checker, error collector, click observer, text helpers
sites/<course|www>/
  site.json                     domain, sitemap, issue prefix, Playwright options (also read by the scripts)
  config.ts                     products, checkout slugs, page patterns
  fixtures.ts                   base fixtures + this site's Page Objects: specs import `test` from here
  pages/                        Page Objects: ALL selectors live here
  tests/                        specs (the folder decides the project and baseURL)
  data/urls.json                sitemap URLs (homepage first, then sorted)
  data/legacy-wix-redirects.json  (course) every old Wix URL → the page it must land on (baseline 7 Dec 2026)
  reports/                      findings reports of this site
scripts/
  discover-urls.mjs             sitemap → data/urls.json, prints +/- changes
  run-sites.mjs                 runs `playwright test` once per site (separate reports, continues on failure)
docs/                           GUIDE.md, archive/ (shared reports), reviews/ (manual reviews + evidence)
```

## Writing a new test

1. Put it in `sites/course/tests/` or `sites/www/tests/` (the folder decides which site / baseURL it runs against).
2. Import `test` and `expect` from that site's fixtures (`../fixtures`), **not** from `@playwright/test`.
3. Use a Page Object fixture for the page, and add new locators to that class in `sites/<site>/pages/`, not to the test.
4. Report problems with `findings`, so one run shows every problem instead of stopping at the first:

```ts
import { Issues } from '../../../core/findings/issues';
import { expect, test } from '../fixtures';

test('feminine wisdom checkout shows the Pay button', { tag: '@checkout' }, async ({ courseCheckout, findings }) => {
  findings.pageUrl = '/checkout?product=feminine-wisdom';
  await courseCheckout.openProduct('feminine-wisdom');

  await test.step('Pay button renders', () =>
    findings.check(() => expect(courseCheckout.payButton).toBeVisible(), Issues.checkoutFieldMissing, {
      title: 'Checkout form incomplete: Pay button missing',
    }),
  );
});
```

- `findings.check(() => expect(…), Issue)` runs a normal web-first assertion; when it fails, the issue is reported and the test continues.
- `findings.report(Issue, { actual, element, steps })` reports directly (for checks that are not an assertion).
- A new kind of problem gets a new entry in `core/findings/issues.ts`.
- A check that both sites need goes into `core/suites/`; a check for one site stays in that site's `tests/`.
- Group the flow with `test.step(...)`: the steps show up in the HTML report and trace viewer.
- Prefer user-facing locators (`getByRole`, `getByText`); on the www site `getByTestId('…')` reads Wix's `data-hook` attribute.
- Don't use `page.waitForTimeout()`: wait for something visible with `expect(...)` instead. `npm run lint` flags it.
