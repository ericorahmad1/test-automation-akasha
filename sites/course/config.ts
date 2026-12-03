/**
 * course.akashayogaacademy.com (Next.js + ThriveCart): everything specific to this site.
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
export const COURSE_CHECKOUT_PRODUCTS: Record<string, { thrivecart: string; keyword: RegExp }> = {
  essential: { thrivecart: '200hr-ttc', keyword: /200/i },
  premium: { thrivecart: '200hr-premium', keyword: /200|premium/i },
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

/** Short-link style enroll routes that must redirect to a checkout. */
export const COURSE_ENROLL_REDIRECTS: Record<string, string> = {
  '/200h-essential/enroll': '/checkout?product=essential',
};

/** Pages that must carry <meta name="robots" content="noindex">. */
export const COURSE_NOINDEX_PAGES = ['/checkout?product=essential', '/thank-you'];
