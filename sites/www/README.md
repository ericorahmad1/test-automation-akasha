# www.akashayogaacademy.com: old Wix site (LEGACY)

> **Retired in Dec 2026**: www now runs on the Next.js app tested by [`sites/course`](../course/README.md).
> This folder (tests + `reports/`) is kept as the **pre-migration reference**. It is `"legacy": true` in `site.json`,
> so `npm test` and `npm run discover` skip it. `npm run test:www-legacy` would run these Wix tests against the new site
> and overwrite the reference reports: don't.

Wix site with **Wix Stores**: product page → Add to Cart → side cart → `/checkout-1`.
Wix marks elements with `data-hook="…"`; this site's Playwright project maps `getByTestId()` to it (`site.json` → `use.testIdAttribute`).

```bash
npm run test:www-legacy                                       # discover + full run (~323 tests, 1–2 h)
npm run test:www-legacy -- --grep @checkout                   # store + enroll pages only
npm run test:www-legacy -- --grep "product 80-hour"           # one product
npm run test:www-legacy -- --merge --last-failed              # re-run failures, merge into the report
WORKERS=2 npm run test:www-legacy                             # if Wix starts rate-limiting (HTTP 429 / timeouts)
npm run report:www                                     # Playwright HTML report (traces)
```

Results: `reports/findings-report.html` (issue IDs `AKS-W-…`), `reports/findings.json`, `reports/screenshots/`.

## Tests

| Spec | Checks |
|---|---|
| `tests/page-health.spec.ts` | Every sitemap URL (shared suite `core/suites/page-health.ts`): status, soft-404, images, links, CTAs (incl. "purchase button → homepage"), JS errors |
| `tests/store-checkout.spec.ts` | Every `/product-page/…` in the sitemap: name + price → Add to Cart → side cart → checkout form, same total & product, empty "Continue" shows validation. Always all products, also in smoke mode. |
| `tests/enroll-pages.spec.ts` | Every sitemap page matching `WIX_ENROLL_PAGE` has a button that reaches a product page or checkout |
| `tests/navigation.spec.ts` | Header menu (desktop), hamburger menu (phone; Wix's toggle has no accessible name, see guide T6) |

## Maintenance

| Change on the website | Update |
|---|---|
| New page / new store product | Nothing: comes from the sitemap (`npm run discover` prints it as `+`) |
| Product removed / unpublished | Nothing: it disappears from the sitemap (`-` in the discover output) |
| New kind of enroll / payment page URL | `WIX_ENROLL_PAGE` in `config.ts` |
| Add to Cart / side cart / checkout redesigned | Locator in `pages/wix-product-page.ts` / `pages/wix-checkout-page.ts` |
| Enroll button wording changed | `CTA_TEXT` in `core/config.ts` (shared by both sites) |
| Domain or sitemap moved | `site.json` |

Wix rate-limits bursts of requests (HTTP 429 at ~5 in parallel): keep `WORKERS` at 4 or lower.
