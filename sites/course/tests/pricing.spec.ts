/**
 * PRICING: the prices and payment plans marketing announced (COURSE_PRICING / PRICING_PHASE in ../config.ts)
 *
 *   Sales page shows the price (+ struck-through regular price) → checkout's ThriveCart total matches
 *   Payment plan: Essential = its own checkout (essential-plan) with no coupon field and no plan for partner links;
 *                 other courses = "N-Month Plan" button on the page that must reach a checkout selling the plan
 *   Email-only coupons (XMAS50) are never shown (sitemap pages: page-health; checkouts: here)
 *
 * ⚠ No payment: nothing is typed, "Pay" / "Complete Order" is never clicked. The only clicks are the plan
 *   choice and "Continue to Checkout", which just open the checkout page.
 */
import { AFFILIATE_COOKIE, COURSE_PRICING, EMAIL_ONLY_COUPONS, PRICE_LIST_PAGES, PRICING_PHASE, type CoursePrice } from '../config';
import { expect, test } from '../fixtures';
import { Issues } from '../../../core/findings/issues';
import type { Findings } from '../../../core/findings/findings';
import { CourseCheckoutPage } from '../pages/course-checkout-page';
import { usdPattern } from '../../../core/utils/text';

const usd = (n: number) => `US$${n.toLocaleString('en-US')}`;
/** ThriveCart writes a plan as "3x $119.00". */
const planPattern = (count: number, monthly: number) => new RegExp(`${count}\\s?[x×]\\s?${usdPattern(monthly).source}`, 'i');
const planLabel = ({ count, monthly }: NonNullable<CoursePrice['plan']>) => `${count} × ${usd(monthly)}`;

test.describe(`Pricing: ${PRICING_PHASE.name}`, { tag: '@pricing' }, () => {
  // eslint-disable-next-line playwright/no-skipped-test -- the table is only valid during its phase
  test.skip(Date.now() > Date.parse(PRICING_PHASE.end), `The phase ended on ${PRICING_PHASE.end}: update COURSE_PRICING for the next one.`);

  for (const [product, price] of Object.entries(COURSE_PRICING)) {
    test(`${product}: ${price.page} and checkout show ${usd(price.full)}`, async ({ courseLanding, courseCheckout, page, findings }) => {
      findings.pageUrl = price.page;
      const steps = [`Open ${price.page}`];
      await courseLanding.open(price.page);

      await test.step(`page shows ${usd(price.full)}`, () =>
        findings.check(() => expect(page.locator('body')).toContainText(usdPattern(price.full), { timeout: 5_000 }), Issues.pagePriceMismatch, {
          expected: usd(price.full), actual: 'Price not found on the page', steps,
        }),
      );

      if (price.regular) {
        const regular = price.regular;
        await test.step(`struck-through regular price ${usd(regular)}`, () =>
          findings.check(() => expect(courseLanding.struckPrices.filter({ hasText: usdPattern(regular) }).first()).toBeAttached({ timeout: 2_000 }),
            Issues.regularPriceMissing, async () => ({
              expected: `${usd(regular)} struck through next to ${usd(price.full)}`,
              actual: `Struck-through prices: ${(await courseLanding.struckPrices.allInnerTexts()).join(', ') || '(none)'}`, steps,
            })),
        );
      }

      const checkoutPath = CourseCheckoutPage.path(product);
      findings.pageUrl = checkoutPath;
      await courseCheckout.openProduct(product);
      await test.step(`ThriveCart total is ${usd(price.full)}`, async () => {
        const text = await courseCheckout.paymentText();
        await findings.check(() => expect(courseCheckout.formBody).toContainText(usdPattern(price.full), { timeout: 2_000 }), Issues.checkoutPriceMismatch, {
          expected: `Pay in full ${usd(price.full)}`, actual: text || '(ThriveCart form did not render)', steps: [`Open ${checkoutPath}`],
        });
      });
      await checkNoEmailOnlyCoupon(courseCheckout, findings);

      await test.step('"Before you go" dialog quotes the same price', async () => {
        const dialog = await courseCheckout.close();
        if (!dialog) return; // not every checkout asks
        // e.g. "Leave now and miss US$891 off? Your … is US$299 today."
        const quoted = [price.full, ...(price.regular ? [price.regular - price.full] : [])];
        for (const amount of quoted) {
          if (!usdPattern(amount).test(dialog)) {
            await findings.report(Issues.pagePriceMismatch, {
              element: 'Exit dialog after ✕ (Close checkout)', expected: `Mentions ${usd(amount)}`, actual: dialog,
              steps: [`Open ${checkoutPath}`, 'Click ✕ (Close checkout)'],
            });
          }
        }
      });
    });

    const plan = price.plan;
    if (!plan) continue;

    if (plan.product) {
      // Essential: the plan is its own checkout product, switched above the iframe.
      const planProduct = plan.product;
      test(`${product}: payment plan ${planLabel(plan)} (own checkout, no coupon, no partner links)`, async ({ courseLanding, courseCheckout, page, findings }) => {
        const fullPath = CourseCheckoutPage.path(product);
        const planPath = CourseCheckoutPage.path(planProduct);

        findings.pageUrl = price.page;
        await courseLanding.open(price.page);
        await test.step(`${price.page} advertises the plan (link to ${planProduct})`, () =>
          findings.check(() => expect(courseLanding.planLinks(planProduct).first()).toContainText(usdPattern(plan.monthly), { timeout: 5_000 }),
            Issues.announcedPlanMissing, {
              expected: `"or ${plan.count} × ${usd(plan.monthly)}" linking to ${planPath}`, actual: 'No plan link on the sales page', steps: [`Open ${price.page}`],
            }),
        );

        findings.pageUrl = fullPath;
        await courseCheckout.openProduct(product);

        await test.step('checkout offers "Pay in full" and the monthly plan', async () => {
          const offered = await findings.check(
            () => expect(courseCheckout.planChoice).toContainText(usdPattern(plan.monthly), { timeout: 10_000 }),
            Issues.announcedPlanMissing,
            async () => ({ expected: `"${plan.count} monthly payments · ${usd(plan.monthly)}/mo" next to "Pay in full"`, actual: (await courseCheckout.planChoice.innerText({ timeout: 1_000 }).catch(() => '')) || 'No plan choice', steps: [`Open ${fullPath}`] }),
          );
          if (offered) {
            await findings.check(() => expect(courseCheckout.planChoice).toContainText(/no coupons.*no money back guarantee/i), Issues.planRuleBroken, {
              title: 'Payment plan rule broken: plan choice does not say "no coupons, no Money Back Guarantee"',
              expected: 'No coupons, no Money Back Guarantee', actual: await courseCheckout.planChoice.innerText(), steps: [`Open ${fullPath}`],
            });
          }
        });

        findings.pageUrl = planPath;
        await courseCheckout.openProduct(planProduct);
        await test.step(`ThriveCart plan is ${planLabel(plan)}`, async () => {
          const text = await courseCheckout.paymentText();
          await findings.check(() => expect(courseCheckout.formBody).toContainText(planPattern(plan.count, plan.monthly), { timeout: 2_000 }), Issues.checkoutPriceMismatch, {
            expected: `${plan.count}x $${plan.monthly}.00`, actual: text || '(ThriveCart form did not render)', steps: [`Open ${planPath}`],
          });
        });
        await test.step('no coupon field on the plan', () =>
          findings.check(() => expect(courseCheckout.couponToggle).toBeHidden({ timeout: 2_000 }), Issues.planRuleBroken, {
            title: 'Payment plan rule broken: coupon field shown on the payment plan',
            expected: 'No "Have a coupon code?" (coupons apply to pay in full only)', actual: '"Have a coupon code?" visible', steps: [`Open ${planPath}`],
          }),
        );
        await checkNoEmailOnlyCoupon(courseCheckout, findings);

        await test.step('partner-link visitors get pay in full only', async () => {
          // Same state as arriving through ?a_aid=…, without registering a click with the affiliate tracker.
          await page.context().addCookies([{ name: AFFILIATE_COOKIE, value: 'akashaqa-test', url: new URL(page.url()).origin }]);
          await courseCheckout.openProduct(planProduct);
          await findings.check(() => expect(courseCheckout.affiliatePlanBlocked).toBeVisible({ timeout: 10_000 }), Issues.planRuleBroken, async () => ({
            title: 'Payment plan rule broken: plan offered to a partner-link (affiliate) visitor',
            expected: '"Pay in Full Through Your Partner Link", no plan checkout',
            actual: `Checkout shows: ${await courseCheckout.thriveCartUrl()}`,
            steps: [`Arrive through a partner link (cookie ${AFFILIATE_COOKIE})`, `Open ${planPath}`],
          }));
          await findings.check(() => expect(courseCheckout.iframe).toHaveCount(0, { timeout: 2_000 }), Issues.planRuleBroken, async () => ({
            title: 'Payment plan rule broken: plan offered to a partner-link (affiliate) visitor',
            expected: 'No plan checkout', actual: `Checkout shows: ${await courseCheckout.thriveCartUrl()}`,
            steps: [`Arrive through a partner link (cookie ${AFFILIATE_COOKIE})`, `Open ${planPath}`],
          }));
        });
      });
    } else {
      // Other courses: the plan is a choice on the sales page ("6-Month Plan") that must survive into the checkout.
      test(`${product}: payment plan ${planLabel(plan)} reaches the checkout`, async ({ courseLanding, courseCheckout, page, findings }) => {
        findings.pageUrl = price.page;
        const steps = [`Open ${price.page}`];
        await courseLanding.open(price.page);
        const option = courseLanding.planOption(plan.count);

        const onPage = await test.step(`page offers the ${plan.count}-month plan`, () =>
          findings.check(() => expect(option).toContainText(usdPattern(plan.monthly), { timeout: 5_000 }), Issues.announcedPlanMissing, {
            expected: `${plan.count}-Month Plan, ${usd(plan.monthly)} per month`, actual: 'No plan option on the sales page', steps,
          }),
        );
        if (!onPage) {
          // Not on the page: is it at least in ThriveCart? (then only the page is missing it)
          await courseCheckout.openProduct(product);
          const text = await courseCheckout.paymentText();
          if (!planPattern(plan.count, plan.monthly).test(text)) {
            await findings.report(Issues.announcedPlanMissing, {
              pageUrl: CourseCheckoutPage.path(product),
              expected: `ThriveCart offers ${plan.count}x $${plan.monthly}.00`, actual: text || '(ThriveCart form did not render)',
              steps: [`Open ${CourseCheckoutPage.path(product)}`],
            });
          }
          return;
        }

        const planSteps = [...steps, `Choose "${plan.count}-Month Plan"`, 'Click "Continue to Checkout"'];
        await test.step('choose the plan → Continue to Checkout', async () => {
          await option.click();
          await courseLanding.continueToCheckout.click();
          await expect(page).toHaveURL(/\/checkout/, { timeout: 20_000 });
        });
        findings.pageUrl = page.url();
        await test.step(`checkout sells ${planLabel(plan)}`, async () => {
          const text = await courseCheckout.paymentText();
          await findings.check(() => expect(courseCheckout.formBody).toContainText(planPattern(plan.count, plan.monthly), { timeout: 2_000 }), Issues.planChoiceLost, {
            expected: `ThriveCart offers ${plan.count}x $${plan.monthly}.00`,
            actual: `${new URL(page.url()).pathname}${new URL(page.url()).search} → ${text || '(ThriveCart form did not render)'}`,
            steps: planSteps,
          });
        });
      });
    }
  }

  for (const path of [...new Set([...PRICE_LIST_PAGES, ...Object.values(COURSE_PRICING).map((p) => p.page)])]) {
    test(`${path}: no struck-through price equal to the current price`, async ({ courseLanding, findings }) => {
      findings.pageUrl = path;
      await courseLanding.open(path);
      for (const price of new Set(await courseLanding.samePriceStrikethroughs())) {
        await findings.report(Issues.samePriceStrikethrough, { element: `${price} (struck) ${price}`, actual: `"${price}" struck through, then "${price}"` });
      }
    });
  }
});

/** Email-only coupons must not be shown on, or pre-applied by, a checkout. */
async function checkNoEmailOnlyCoupon(checkout: CourseCheckoutPage, findings: Findings) {
  const text = `${await checkout.page.locator('body').innerText().catch(() => '')} ${await checkout.formBody.innerText({ timeout: 2_000 }).catch(() => '')}`;
  for (const coupon of EMAIL_ONLY_COUPONS) {
    const hit = text.match(coupon);
    if (hit) await findings.report(Issues.emailOnlyCouponShown, { element: hit[0], actual: `"${hit[0]}" on the checkout` });
  }
}
