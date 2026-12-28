/**
 * Shared configuration: the site registry and rules that apply to BOTH websites.
 *
 * Site-specific knowledge lives next to each site:
 *   sites/<site>/site.json   domain, sitemap, report ID prefix, Playwright `use` options
 *                            (also read by scripts/discover-urls.mjs, so there is one source of truth)
 *   sites/<site>/config.ts   products, checkout slugs, page patterns…
 */
import { resolve } from 'node:path';
import courseSite from '../sites/course/site.json';
import wwwSite from '../sites/www/site.json';

export interface SiteInfo {
  key: string;
  label: string;
  platform: string;
  baseURL: string;
  sitemap: string;
  extraUrls: string[];
  /** Prefix of issue IDs in this site's findings report, e.g. AKS-C-001. */
  issuePrefix: string;
  /** Extra Playwright `use` options for this site's project. */
  use: Record<string, unknown>;
  /** Retired site kept as a reference: only run / discovered when named explicitly (SITE=www, `discover www`). */
  legacy?: boolean;
}

/** One Playwright project per site (see playwright.config.ts). The project name is the SiteKey. */
export const SITES = { course: courseSite, www: wwwSite } satisfies Record<string, SiteInfo>;
export type SiteKey = keyof typeof SITES;
export const SITE_KEYS = Object.keys(SITES) as SiteKey[];
/** Sites that run by default (legacy sites only run when named explicitly). */
export const ACTIVE_SITE_KEYS = SITE_KEYS.filter((k) => !(SITES[k] as SiteInfo).legacy);
export const isSiteKey = (name: string): name is SiteKey => name in SITES;

/** Absolute path to a site's folder (data, reports, test-results live in there). */
export const siteDir = (site: SiteKey, ...parts: string[]) => resolve(__dirname, '..', 'sites', site, ...parts);

/** Hosts that belong to Akasha (links to these are always checked). */
export const FIRST_PARTY_HOSTS = [
  'course.akashayogaacademy.com',
  'www.akashayogaacademy.com',
  'akashayogaacademy.com',
  'checkout.akashayogaacademy.com',
  'online.akashayogaacademy.com',
  'akashayogaacademy.thrivecart.com',
];

/** Third-party hosts that are part of the purchase/booking flow (also checked). */
export const FLOW_HOSTS = ['calendly.com'];

/* ------------------------------------------------------------------ */
/* Buttons & noise (both sites)                                        */
/* ------------------------------------------------------------------ */

/** Text that identifies a "call to action" element. */
export const CTA_TEXT =
  /enrol|book (my|a|your)|book now|buy|checkout|check out|apply|join|register|reserve|sign ?up|add to cart|pay |pay$|get started|start now|claim|secure (my|your)|upgrade|purchase|order now|get access/i;

/** CTA text that means "this button sells something". */
export const PURCHASE_CTA_TEXT = /enrol|buy|checkout|add to cart|pay/i;

/** Elements that are never treated as CTAs (cookie banners, chat widgets…). */
export const CTA_IGNORE = /no thanks|sounds good|accept|reject|cookie|settings|close|menu|skip to/i;

/** Console messages that are known third-party noise → reported as Info only. */
export const KNOWN_THIRD_PARTY_NOISE: RegExp[] = [
  /\[Report Only\]/i, // CSP report-only, not blocking
  /Mixpanel library has already been downloaded/i,
];

/**
 * Uncaught JS errors thrown by a third-party script that does not break the page → reported as Info only.
 * Both the message AND the stack must match, so the same message from the site's own code is still a finding.
 */
export const KNOWN_THIRD_PARTY_PAGE_ERRORS: { message: RegExp; stack: RegExp }[] = [
  // ThriveCart embed script (page.bundle.js v2026-11-18) on every course checkout; the form and "Pay" still work
  // (smoke run 3 Dec 2026, was AKS-C-001). Remove once ThriveCart fixes it.
  { message: /reading 'product'/, stack: /editor-cdn\.thrivecart\.com\/page-grid\// },
  // Popupsmart promo popup script in WebKit (iPhone): its fetch is cut off when the visitor leaves the page
  // (Back / ✕ from checkout). @mobile run 22 Dec 2026.
  { message: /Load failed/, stack: /cdn\.popupsmart\.com\// },
];
