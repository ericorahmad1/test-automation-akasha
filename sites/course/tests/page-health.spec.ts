import { definePageHealthTests } from '../../../core/suites/page-health';
import { COURSE_PAGE_ALSO_SELLS, COURSE_PAGE_PRODUCT, LEGACY_ASSET_HOSTS } from '../config';

// One test per page in the sitemap (www.akashayogaacademy.com since the migration): see core/suites/page-health.ts
// Course pages that sell one product must only link to that product's checkout (plus the tiers of their pricing table).
// Media still served from the old Wix CDN is listed (Low) so it can be moved before Wix is cancelled.
definePageHealthTests('course', { pageProduct: COURSE_PAGE_PRODUCT, pageAlsoSells: COURSE_PAGE_ALSO_SELLS, legacyAssetHosts: LEGACY_ASSET_HOSTS });
