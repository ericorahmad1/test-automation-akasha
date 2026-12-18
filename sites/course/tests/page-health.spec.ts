import { definePageHealthTests } from '../../../core/suites/page-health';
import { COURSE_PAGE_ALSO_SELLS, COURSE_PAGE_PRODUCT, EMAIL_ONLY_COUPONS, LEGACY_ASSET_HOSTS } from '../config';

// One test per page in the sitemap (www.akashayogaacademy.com since the migration): see core/suites/page-health.ts
// Course pages that sell one product must only link to that product's checkout (plus the tiers of their pricing table).
// Media still served from the old Wix CDN is listed (Low) so it can be moved before Wix is cancelled.
// Email-only coupons (XMAS50) must not appear on any page.
definePageHealthTests('course', {
  pageProduct: COURSE_PAGE_PRODUCT,
  pageAlsoSells: COURSE_PAGE_ALSO_SELLS,
  legacyAssetHosts: LEGACY_ASSET_HOSTS,
  emailOnlyCoupons: EMAIL_ONLY_COUPONS,
});
