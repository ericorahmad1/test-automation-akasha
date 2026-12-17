/**
 * The Next.js site (+ ThriveCart): everything specific to it. Since the Dec 2026 migration it serves
 * www.akashayogaacademy.com (course.akashayogaacademy.com is the same app, canonical → www).
 * Update this file when a course, checkout product or slug changes.
 *
 * Note: COURSE_CHECKOUT_PRODUCTS is also used by the shared page-health suite, because pages on
 * BOTH sites link to course.akashayogaacademy.com/checkout?product=… and those links are validated.
 */

/**
 * /checkout?product=<key>  →  the ThriveCart product that MUST be embedded,
 * plus a keyword the page title should mention.
 *
 * New course? Add it here AND in COURSE_PAGE_PRODUCT below.
 */
export const COURSE_CHECKOUT_PRODUCTS: Record<string, { thrivecart: string; keyword: RegExp; until?: string }> = {
  essential: { thrivecart: '200hr-ttc', keyword: /200/i },
  // Essential payment plan (Phase 2): its own ThriveCart product. After `until` the checkout shows "The Payment Plan Has Ended".
  'essential-plan': { thrivecart: '200hr-ttc-plan', keyword: /200/i, until: '2026-12-31T23:59:59+08:00' },
  premium: { thrivecart: '200hr-premium', keyword: /200|premium/i },
  // Aliases used by the old-Wix-URL redirects (Dec 2026 migration): the checkout accepts both spellings.
  '200h-essential': { thrivecart: '200hr-ttc', keyword: /200/i },
  '200h-premium': { thrivecart: '200hr-premium', keyword: /200|premium/i },
  '80h-yin': { thrivecart: '80hr-yin-ytt', keyword: /yin/i },
  '80h-hatha-pranayama': { thrivecart: '80hr-hatha', keyword: /hatha|pranayama/i },
  '80h-meditation': { thrivecart: '80hr-meditation', keyword: /meditation/i },
  '300h-ytt': { thrivecart: '300hr', keyword: /300/i },
  'kundalini-india': { thrivecart: 'kundalini-india', keyword: /kundalini|india/i },
  'feminine-wisdom': { thrivecart: 'feminine-wisdom', keyword: /feminine/i },
};

/**
 * Course pages that sell ONE product: every checkout button on that page
 * must point to that product (guards against copy-paste mistakes).
 */
export const COURSE_PAGE_PRODUCT: Record<string, string> = {
  '/200h-essential': 'essential',
  '/200h-premium': 'premium',
  '/80h-yin': '80h-yin',
  '/faq/80h-yin': '80h-yin',
  '/80h-hatha-pranayama': '80h-hatha-pranayama',
  '/faq/80h-hatha-pranayama': '80h-hatha-pranayama',
  '/80h-meditation': '80h-meditation',
  '/300h-ytt': '300h-ytt',
  '/faq/300h-ytt': '300h-ytt',
  '/kundalini-india': 'kundalini-india',
  '/feminine-wisdom': 'feminine-wisdom',
};

/**
 * Pages with a pricing table that deliberately sells a sibling tier next to the page's own product
 * (the Essential ↔ Premium cards on both 200h pages). Links to these products are not "wrong course".
 * Each page's main Enroll button is still checked by checkout.spec.ts (click-through test).
 */
export const COURSE_PAGE_ALSO_SELLS: Record<string, string[]> = {
  // essential-plan: "or 3 × US$119" links (Phase 2 payment plan, until 31 Dec 2026), on both 200h pages
  '/200h-essential': ['premium', 'essential-plan'],
  '/200h-premium': ['essential', 'essential-plan'], // Essential card in the Essential vs Premium comparison
};

/** Short-link style enroll routes that must redirect to a checkout. */
export const COURSE_ENROLL_REDIRECTS: Record<string, string> = {
  '/200h-essential/enroll': '/checkout?product=essential',
};

/* ------------------------------------------------------------------ */
/* Prices (tests/pricing.spec.ts, tag @pricing)                        */
/* ------------------------------------------------------------------ */

/**
 * The promo phase COURSE_PRICING describes. After `end` the pricing tests are skipped
 * until this table is updated for the next phase (prices on the site change back at that moment).
 */
export const PRICING_PHASE = {
  // Source: #marketing-announcement, 16 Dec 2026 (Phase 2 meeting).
  name: 'December Phase 2 (New Year, New Calling)',
  start: '2026-12-16T12:00:00+08:00',
  end: '2026-12-31T23:59:59+08:00',
};

export interface CoursePrice {
  /** Sales page that must show the price. */
  page: string;
  /** Pay-in-full price in US$ (on the page and in ThriveCart). */
  full: number;
  /** Struck-through regular price shown next to `full` during the promo. Omit when there is no discount. */
  regular?: number;
  /**
   * Announced payment plan. `product` = the checkout key of its own ThriveCart product (Essential);
   * without it the plan is chosen on the sales page ("6-Month Plan" button) and must reach the checkout.
   */
  plan?: { count: number; monthly: number; product?: string };
}

/** Checkout key → announced price. New phase = update this table and PRICING_PHASE. */
export const COURSE_PRICING: Record<string, CoursePrice> = {
  essential: { page: '/200h-essential', full: 299, regular: 1190, plan: { count: 3, monthly: 119, product: 'essential-plan' } },
  premium: { page: '/200h-premium', full: 1490, plan: { count: 6, monthly: 249 } },
  '300h-ytt': { page: '/300h-ytt', full: 1190, regular: 1800, plan: { count: 3, monthly: 399 } },
  '80h-yin': { page: '/80h-yin', full: 399, regular: 600, plan: { count: 3, monthly: 139 } },
  '80h-meditation': { page: '/80h-meditation', full: 399, regular: 600, plan: { count: 3, monthly: 139 } },
  '80h-hatha-pranayama': { page: '/80h-hatha-pranayama', full: 399, regular: 600, plan: { count: 3, monthly: 139 } },
  'kundalini-india': { page: '/kundalini-india', full: 1999, plan: { count: 3, monthly: 699 } },
  'feminine-wisdom': { page: '/feminine-wisdom', full: 229 },
};

/** Pages that list several courses with their prices (checked for struck-through prices equal to the current price). */
export const PRICE_LIST_PAGES = ['/courses'];

/** Coupons sent by email only: they must never appear on the website or be pre-applied at checkout. */
export const EMAIL_ONLY_COUPONS = [/\bXMAS ?50\b/i];

/** Cookie the site stores for a visitor who came through a partner (affiliate) link (?a_aid= / #a_aid=). */
export const AFFILIATE_COOKIE = 'akasha_aff_aid';

/** Pages that must carry <meta name="robots" content="noindex">. */
export const COURSE_NOINDEX_PAGES = ['/checkout?product=essential', '/thank-you'];

/* ------------------------------------------------------------------ */
/* Wix → Next.js migration (Dec 2026)                                  */
/* ------------------------------------------------------------------ */

/** Hosts of the old Wix media CDN. Assets still served from here break if the Wix plan is cancelled. */
export const LEGACY_ASSET_HOSTS = ['static.wixstatic.com', 'video.wixstatic.com'];
