# Akasha QA Automation

Automated checks (Playwright) for the two Akasha websites. Each site has its **own folder, tests, data and reports**:

| Site | Folder | Platform | Issue IDs |
|---|---|---|---|
| **course.akashayogaacademy.com** | [`sites/course/`](sites/course/README.md) | Next.js + ThriveCart checkout | `AKS-C-001…` |
| **www.akashayogaacademy.com** | [`sites/www/`](sites/www/README.md) | Wix + Wix Stores | `AKS-W-001…` |

They check every sitemap page, the navigation, and every checkout / enroll button, and write a findings report you can hand straight to the web team.
Docs (Bahasa Indonesia): **[GUIDE](docs/GUIDE.md)** (maintenance, what changed, recommendations) · **[TESTING-CHECKLIST](docs/TESTING-CHECKLIST.md)** (functional / non-functional / visual, with current coverage) · **[ADDING-TESTS](docs/ADDING-TESTS.md)** (how to add scenarios) · **[manual test cases](docs/manual-tests/MANUAL-TEST-CASES.md)**.

> ⚠ The tests run against **production** and **never complete a payment or submit a lead form**.
> Checkout tests stop at the form and only click "Pay"/"Continue" with an **empty** form, which
> triggers client-side validation. Adding a product to the Wix cart only creates an anonymous cart.

## Quick start

```bash
npm install
npx playwright install chromium

npm run test:smoke      # 8 pages per site + every checkout test, both sites (~15 min)
npm run test:course     # full run, course site only
npm run test:www        # full run, www site only (1–2 h)
npm test                # both sites, one after the other
```

| Command | What it does |
| --- | --- |
| `npm run discover` | Sitemaps → `sites/<site>/data/urls.json`, and prints which URLs were **added / removed** since last time. `npm run discover -- www` for one site. Every `test*` script runs it first. |
| `npm run test:checkout` / `test:health` / `test:navigation` | One kind of test (tag `@checkout` / `@health` / `@navigation`) on both sites |
| `npm run test:www -- --grep "product 80-hour"` | Anything after `--` goes to `playwright test` (title / tag filter, `--headed`, `--debug`…) |
| `npm run test:www -- --merge --last-failed` | Re-run only the failed tests of that site and **merge** the result into its existing report |
| `npm run test:course -- --no-discover` | Reuse the current URL list (no sitemap download) |
| `npm run report:course` / `report:www` | Open Playwright's HTML report for that site (traces, screenshots, steps) |
| `npm run codegen:course` / `codegen:www` | Record clicks in a browser to find locators for a Page Object |
| `npx playwright test --ui` | Playwright UI mode, both sites (pick tests, watch them run, time-travel through steps) |
| `npm run check` | Type-check + lint (run before committing) |

Environment variables: `WORKERS=2` (default 4; keep ≤ 4 for Wix), `RETRIES=0` (default 1, so a network blip is not reported as a finding),
`SMOKE=1`, `MAX_PAGES_PER_SITE=N`, `CHECK_EXTERNAL=1` (also check Instagram, YouTube… links).
In PowerShell set them first: `$env:WORKERS=2; npm run test:www`.

> Only **one run per site at a time**: a second run of the same site is refused while one is active (`sites/<site>/.qa-run.lock`).
> `test:course` and `test:www` may run side by side in two terminals.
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
