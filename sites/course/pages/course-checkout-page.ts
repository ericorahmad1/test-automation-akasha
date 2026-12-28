import { SitePage } from '../../../core/pages/site-page';

/**
 * course.akashayogaacademy.com/checkout?product=<key>
 * A Next.js page that embeds a ThriveCart checkout (iframe) with Stripe card fields inside.
 */
export class CourseCheckoutPage extends SitePage {
  readonly iframe = this.page.locator('iframe[src*="thrivecart"]').first();
  private readonly form = this.iframe.contentFrame();

  // ThriveCart field names are stable; their labels are not exposed as accessible names.
  readonly nameInput = this.form.locator('input[name="customer.name"]');
  readonly emailInput = this.form.locator('input[name="customer.email"]');
  /**
   * ThriveCart's submit button ("Complete Order"). Tests only check that it renders: never click it.
   * Don't match /pay/i: since Dec 2026 that hits the "PayPal" payment-method button.
   */
  readonly completeOrderButton = this.form.getByRole('button', { name: /complete order|pay with card|pay now/i }).last();

  /** ThriveCart's price block ("Payment information … Total $299.00"); the whole form body holds it. */
  readonly paymentInfoHeading = this.form.getByText(/payment information/i).first();
  readonly formBody = this.form.locator('body');
  readonly couponToggle = this.form.getByText(/have a coupon code/i).first();

  /** Essential only: the Pay in full ↔ monthly payments switch above the iframe. */
  readonly payInFullChoice = this.page.getByRole('link', { name: /pay in full/i }).first();
  readonly planChoice = this.page.getByRole('link', { name: /monthly payments/i }).first();
  /** Shown instead of the iframe when the plan is not for this visitor (partner link) or has ended. */
  readonly affiliatePlanBlocked = this.page.getByRole('heading', { name: /pay in full through your partner link/i });

  readonly closeButton = this.page.getByRole('button', { name: /close checkout/i });
  /** "Before you go: Leave now and miss US$891 off? … is US$299 today" (since Dec 2026), shown after ✕. */
  readonly exitDialog = this.page.getByRole('dialog').filter({ hasText: /leave anyway/i });
  readonly leaveAnywayButton = this.exitDialog.getByRole('button', { name: /leave anyway/i });
  readonly robotsMeta = this.page.locator('meta[name="robots"]');

  static path(product: string) {
    return `/checkout?product=${encodeURIComponent(product)}`;
  }

  openProduct(product: string) {
    return this.open(CourseCheckoutPage.path(product));
  }

  /** ✕ (Close checkout), then "Leave anyway" if the exit dialog asks. Returns the dialog text ('' if none). */
  async close() {
    await this.dismissOverlays();
    await this.closeButton.click();
    const shown = await this.leaveAnywayButton.waitFor({ timeout: 5_000 }).then(() => true, () => false);
    if (!shown) return '';
    const text = (await this.exitDialog.innerText()).replace(/\s+/g, ' ');
    await this.leaveAnywayButton.click();
    return text;
  }

  async thriveCartUrl() {
    return (await this.iframe.getAttribute('src').catch(() => null)) ?? '(no iframe)';
  }

  /** ThriveCart's "Payment information … Total" text, whitespace collapsed ('' if it never rendered). */
  async paymentText(timeout = 30_000) {
    await this.paymentInfoHeading.waitFor({ timeout }).catch(() => {});
    const text = await this.formBody.innerText({ timeout: 5_000 }).catch(() => '');
    const flat = text.replace(/\s+/g, ' ');
    return flat.match(/Payment information.*?(?=Pay with|Complete Order|$)/i)?.[0] ?? flat.slice(0, 300);
  }

  /**
   * Where the ThriveCart iframe sits after scrolling to it: on a phone it must be tall enough to show the form
   * and fit the screen width. null when there is no iframe or it has no box (display:none).
   */
  async iframeBox() {
    await this.iframe.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
    const box = await this.iframe.boundingBox().catch(() => null);
    const viewportWidth = this.page.viewportSize()?.width ?? 0;
    return box && { ...box, fitsWidth: box.x >= -1 && box.x + box.width <= viewportWidth + 1 };
  }

  /** Stripe Elements renders the card fields in its own iframe. */
  stripeFieldsLoaded() {
    return this.page.frames().some((f) => /js\.stripe\.com\/v3\/elements-inner/.test(f.url()));
  }
}
