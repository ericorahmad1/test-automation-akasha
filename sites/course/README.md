# www.akashayogaacademy.com (Next.js) · folder name `course`

Next.js on Vercel. Since the **Dec 2026 migration** this app serves **www.akashayogaacademy.com**; course.akashayogaacademy.com
is the same app with canonical → www, so `site.json` points at www. The folder keeps the name `course` (and `AKS-C-` IDs). Checkout = `/checkout?product=<key>`, which embeds a **ThriveCart** iframe with Stripe card fields.
Some newer pages (course access / support extensions, 300h payment plans) link **directly** to ThriveCart
(`checkout.akashayogaacademy.com/<slug>/`, `akashayogaacademy.thrivecart.com/<slug>/`).

```bash
npm run test:course                                   # discover + full run (~370 tests)
npm run test:migration                                # the 262 old Wix URLs → data/legacy-wix-redirects.json
npm run test:course -- --grep @checkout               # checkout flows only
npm run test:course -- --grep "checkout?product=premium"   # one test
npm run test:course -- --merge --last-failed          # re-run failures, merge into the report
npm run report:course                                 # Playwright HTML report (traces)
```

Results: `reports/findings-report.html` (issue IDs `AKS-C-…`), `reports/findings.json`, `reports/screenshots/`.

## Tests

| Spec | Checks |
|---|---|
| `tests/page-health.spec.ts` | Every sitemap URL (shared suite `core/suites/page-health.ts`): status, soft-404, images, links, CTAs, JS errors. Course pages in `COURSE_PAGE_PRODUCT` may only link to their own product. |
| `tests/checkout.spec.ts` | Each `?product=` loads the right ThriveCart product, form + Complete Order button + Stripe fields render (nothing clicked inside the form), page title; click-through from each course page → checkout → "Close"; `/enroll` redirects; unknown product; noindex |
| `tests/navigation.spec.ts` | Header menu (desktop), hamburger menu (phone) |
| `tests/pricing.spec.ts` | Announced prices (`COURSE_PRICING`, one promo phase): price + struck-through price on each sales page, ThriveCart total, "Before you go" dialog, payment plans from the page into the checkout, Essential plan rules (no coupon, no MBG, not for partner links), no email-only coupon on checkouts. Never pays. |

## Maintenance

| Change on the website | Update |
|---|---|
| New course with a `/checkout?product=` key | `COURSE_CHECKOUT_PRODUCTS` **and** `COURSE_PAGE_PRODUCT` in `config.ts` |
| New course page / blog page | Nothing: it comes from the sitemap (`npm run discover` prints it as `+`) |
| New `/xyz/enroll` short link | `COURSE_ENROLL_REDIRECTS` in `config.ts` |
| Page that must not be indexed | `COURSE_NOINDEX_PAGES` in `config.ts` |
| New promo phase (prices / payment plans / email-only coupon) | `PRICING_PHASE`, `COURSE_PRICING`, `EMAIL_ONLY_COUPONS` in `config.ts` (`@pricing` skips itself after the phase ends) |
| Checkout button / field / iframe changed | Locator in `pages/course-checkout-page.ts` or `pages/course-landing-page.ts` |
| Domain or sitemap moved | `site.json` (read by the tests **and** `scripts/discover-urls.mjs`) |
