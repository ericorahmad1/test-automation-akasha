/**
 * Fixtures for www.akashayogaacademy.com (Wix): the shared ones (site, findings, errors, sitePage,
 * navigation) plus this site's Page Objects. Every spec in sites/www/tests/ imports from here.
 */
import { expect, test as core } from '../../core/fixtures';
import { WixCheckoutPage } from './pages/wix-checkout-page';
import { WixEnrollPage } from './pages/wix-enroll-page';
import { WixProductPage } from './pages/wix-product-page';

export const test = core.extend<{ wixProduct: WixProductPage; wixCheckout: WixCheckoutPage; wixEnroll: WixEnrollPage }>({
  wixProduct: async ({ page }, use) => use(new WixProductPage(page)),
  wixCheckout: async ({ page }, use) => use(new WixCheckoutPage(page)),
  wixEnroll: async ({ page }, use) => use(new WixEnrollPage(page)),
});

export { expect };
