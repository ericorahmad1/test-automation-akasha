import { SitePage } from '../../../core/pages/site-page';

/** A course sales page on course.akashayogaacademy.com (e.g. /200h-essential). */
export class CourseLandingPage extends SitePage {
  /**
   * The first visible button that starts a purchase. Matched by link target, not by text,
   * because the wording changes per page ("Enroll Now", "Secure my spot", "Join"…).
   */
  readonly enrollButton = this.page.locator('a[href*="/checkout?product="]:visible, a[href$="/enroll"]:visible').first();

  /**
   * The first Enroll button in the page body. On a phone `enrollButton` can match the "Enroll Now" inside the
   * closed hamburger menu (opacity 0, but "visible" to Playwright), which cannot be tapped.
   */
  readonly mainEnrollButton = this.page.locator('main a[href*="/checkout?product="]:visible, main a[href$="/enroll"]:visible').first();
  readonly heroHeading = this.page.locator('main h1').first();

  /**
   * ✕ of the timed Popupsmart promo popup ("Gift yourself teaching yoga this Christmas"), shown ~10s after load on
   * phones and covering the Enroll buttons. Tests only press ✕, never its "Claim … Enrol Now" button.
   */
  readonly promoPopupClose = this.page.locator('[id^="popupsmart"] button[data-element="close-button"]');

  /** Struck-through "was" prices (Tailwind `line-through`, or <del>/<s>). */
  readonly struckPrices = this.page.locator('.line-through, del, s');

  /** "Your Investment" box on Premium / Kundalini: Pay in Full · N-Month Plan · Continue to Checkout. */
  readonly continueToCheckout = this.page.getByRole('button', { name: /continue to checkout/i }).first();

  /** Links to a payment-plan checkout ("or 3 × US$119" → /checkout?product=essential-plan). */
  planLinks(product: string) {
    return this.page.locator(`a[href*="/checkout?product=${product}"]:visible`);
  }

  /** The "6-MONTH PLAN US$249 per month" choice in the investment box. */
  planOption(count: number) {
    return this.page.getByRole('button', { name: new RegExp(`\\b${count}-month plan`, 'i') }).first();
  }

  async enrollButtonText() {
    return (await this.enrollButton.innerText()).trim();
  }

  /** Struck-through prices that are followed by the same price ("US$1,490 US$1,490"): a discount that isn't one. */
  async samePriceStrikethroughs(): Promise<string[]> {
    return this.struckPrices.evaluateAll((els) =>
      els
        .map((el) => [el.textContent ?? '', el.nextElementSibling?.textContent ?? ''].map((t) => t.replace(/[\s,]/g, '')))
        .filter(([was, now]) => /\d/.test(was) && was === now)
        .map(([was]) => was),
    );
  }
}
