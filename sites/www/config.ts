/**
 * www.akashayogaacademy.com (Wix + Wix Stores): everything specific to this site.
 * New pages and products need no change here: they come from the sitemap (sites/www/data/urls.json).
 */
import { allUrls } from '../../core/utils/sitemap';

/** Sitemap pages that are store products (tested by sites/www/tests/store-checkout.spec.ts). */
export const WIX_PRODUCT_PAGE = /\/product-page\//;

/** Sitemap pages that sell something and must lead to a product page / checkout. */
export const WIX_ENROLL_PAGE = /enroll|payment-plan|upgrade-to-premium|access-extension|support-extension/i;

/** Every Wix store product page (always all of them, also in smoke mode). */
export const wixProductPages = () => allUrls('www').filter((u) => WIX_PRODUCT_PAGE.test(u));

/** Wix landing pages that sell something (always all of them). */
export const wixEnrollPages = () =>
  allUrls('www').filter((u) => WIX_ENROLL_PAGE.test(new URL(u).pathname) && !WIX_PRODUCT_PAGE.test(u));
