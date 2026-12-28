import type { Locator, Page, Response } from '@playwright/test';

/** What a visitor sees in the first screen (SitePage.screenState()). */
export interface ScreenState {
  /** Characters of visible text in the viewport, outside header/nav/footer. */
  visibleText: number;
  /** Visible images, videos, canvases and iframes of at least 100×100 px in the viewport. */
  visibleMedia: number;
  /** Next.js crash screen text, if shown. */
  appError: string | null;
  /** document width minus viewport width (> 1 = sideways scrolling). */
  overflowX: number;
}

/** Text Next.js shows when the page crashed in the browser (or the server). */
const APP_ERROR = /application error: a (?:client|server)-side exception has occurred|this page couldn.t load|internal server error/i;

/** Nothing a visitor could read or look at: the "blank page" a phone user reports. */
export const isBlankScreen = (s: ScreenState) => s.visibleText < 20 && s.visibleMedia === 0;

export const describeScreen = (s: ScreenState) =>
  `visible text ${s.visibleText} chars, images/iframes ${s.visibleMedia}${s.appError ? `, error screen "${s.appError}"` : ''}`;

/**
 * Base Page Object shared by both sites: opening a page the same way everywhere.
 * Specific pages (checkout, product page…) extend this class and add their locators.
 */
export class SitePage {
  constructor(readonly page: Page) {}

  /**
   * Opens a URL or a path (relative to the project's baseURL), waits until the page
   * reacts to clicks, and closes cookie banners.
   */
  async open(url: string, { hydrationTimeout = 15_000 } = {}): Promise<Response | null> {
    const response = await this.page.goto(url, { waitUntil: 'load' });
    await this.waitUntilHydrated(hydrationTimeout);
    await this.dismissOverlays();
    return response;
  }

  /**
   * Wix (and the ThriveCart iframe) ignore clicks until their JavaScript has hydrated
   * the page. There is no element that signals "ready", so we wait (bounded) for the
   * network to go quiet. Without this, tests report false "button does nothing" findings.
   */
  async waitUntilHydrated(timeout = 15_000) {
    // eslint-disable-next-line playwright/no-networkidle
    await this.page.waitForLoadState('networkidle', { timeout }).catch(() => {});
  }

  /**
   * What is on screen right now (see ScreenState). Header, nav and footer are left out, so a page that
   * only shows its menu bar still counts as blank. Elements at opacity 0 or visibility hidden don't count.
   */
  async screenState(): Promise<ScreenState> {
    return this.page.evaluate((appErrorSource) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const onScreen = (r: DOMRect) => r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
      const shown = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      let visibleText = 0;
      if (document.body) {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node && visibleText < 2_000; node = walker.nextNode()) {
          const text = node.textContent?.trim();
          const el = node.parentElement;
          if (!text || !el || el.closest('header, nav, footer, script, style, noscript')) continue;
          if (shown(el) && onScreen(el.getBoundingClientRect())) visibleText += text.length;
        }
      }
      const visibleMedia = [...document.querySelectorAll('img, svg, video, canvas, iframe')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width >= 100 && r.height >= 100 && onScreen(r) && shown(el);
      }).length;
      const appError = document.body?.innerText.match(new RegExp(appErrorSource, 'i'))?.[0] ?? null;
      return { visibleText, visibleMedia, appError, overflowX: document.documentElement.scrollWidth - vw };
    }, APP_ERROR.source);
  }

  /**
   * First Contentful Paint and Largest Contentful Paint in ms since navigation, as the browser measured them
   * (null when not available: no paint yet, or WebKit for LCP). Read after load.
   */
  async paintTimings(): Promise<{ fcp: number | null; lcp: number | null }> {
    return this.page
      .evaluate(
        () =>
          new Promise<{ fcp: number | null; lcp: number | null }>((done) => {
            const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null;
            let lcp: number | null = null;
            try {
              new PerformanceObserver((list) => {
                lcp = list.getEntries().at(-1)?.startTime ?? lcp;
              }).observe({ type: 'largest-contentful-paint', buffered: true });
            } catch {
              // LCP not supported (WebKit)
            }
            // Buffered LCP entries are delivered asynchronously
            setTimeout(() => done({ fcp: fcp && Math.round(fcp), lcp: lcp && Math.round(lcp) }), 200);
          }),
      )
      .catch(() => ({ fcp: null, lcp: null }));
  }

  /** True when the element is rendered AND not at opacity 0 / visibility hidden (toBeVisible() ignores opacity). */
  async isShown(locator: Locator) {
    return locator.evaluate((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }), undefined, { timeout: 5_000 }).catch(() => false);
  }

  /** Close cookie banners / popups that would intercept clicks. */
  async dismissOverlays() {
    const overlays: Locator[] = [
      this.page.getByRole('button', { name: /^no thanks$/i }), // course site cookie banner
      this.page.locator('[data-hook="consent-banner-apply-button"]'), // Wix consent banner
    ];
    for (const button of overlays) {
      if (await button.count()) await button.first().click({ timeout: 4_000 }).catch(() => {});
    }
  }
}
