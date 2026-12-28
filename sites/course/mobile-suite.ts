/**
 * MOBILE: sales pages and checkout on a phone. Added after the Dec 2026 complaint that enrollment pages are
 * "sometimes blank" on mobile. Called from tests/mobile-iphone.spec.ts (WebKit, the engine of iOS Safari) and
 * tests/mobile-android.spec.ts (Chromium); each spec picks its device with a file-level test.use(mobileDevice(…)),
 * because the browser engine cannot be switched inside a describe block.
 *
 *   sales page renders        not blank, no crash screen, Enroll button visible, no sideways scroll
 *   tap Enroll → Back         checkout renders on a phone, then the sales page survives Back (bfcache)
 *   ✕ Close checkout          the sales page survives "Leave anyway"
 *   checkout opened directly  links from email / Instagram that go straight to /checkout?product=
 *   Slow 4G, JavaScript off   Chromium only: content must not depend on fast or working JavaScript
 *
 * Every test also reports hydration errors, failed /_next/static files and uncaught JS errors, which are the
 * usual causes of a white screen in a Next.js app.
 *
 * ⚠ Same safety rules as checkout.spec.ts: the only taps are the Enroll button (outside the iframe), ✕,
 *   "Leave anyway" and the browser's Back. Nothing inside the ThriveCart form is typed or tapped. The Popupsmart
 *   promo popup is closed with its ✕, never with its "Claim … Enrol Now" button.
 *
 * Diagnosis of an intermittent blank page: npm run test:mobile -- --merge --repeat-each=5 --grep "200h"
 */
import { devices, type Page } from '@playwright/test';
import { COURSE_CHECKOUT_PRODUCTS, COURSE_PAGE_PRODUCT } from './config';
import { expect, test } from './fixtures';
import type { Findings } from '../../core/findings/findings';
import { Issues, type IssueType } from '../../core/findings/issues';
import { describeScreen, isBlankScreen, type ScreenState, type SitePage } from '../../core/pages/site-page';
import type { CollectedErrors } from '../../core/utils/error-collector';
import { escapeRegExp, normalizeMessage } from '../../core/utils/text';
import { CourseCheckoutPage } from './pages/course-checkout-page';
import type { CourseLandingPage } from './pages/course-landing-page';

export type MobileDevice = 'iPhone 15' | 'Pixel 7';

/** Playwright device settings (viewport, touch, user agent, browser engine), keeping the AkashaQA user-agent marker. */
export function mobileDevice(name: MobileDevice) {
  return { ...devices[name], userAgent: `${devices[name].userAgent} AkashaQA/1.0` };
}

const smoke = process.env.SMOKE === '1';
const SMOKE_PAGES = ['/200h-essential', '/200h-premium', '/80h-yin'];
const SMOKE_PRODUCTS = ['essential', 'premium', '80h-yin'];
/** Pages for the heavier checks (✕ close, Slow 4G). */
const KEY_PAGES = ['/200h-essential', '/200h-premium', '/80h-yin'];

const salesPages = Object.entries(COURSE_PAGE_PRODUCT).filter(([path]) => !smoke || SMOKE_PAGES.includes(path));
const checkoutProducts = Object.entries(COURSE_CHECKOUT_PRODUCTS).filter(([key]) => !smoke || SMOKE_PRODUCTS.includes(key));

/** React's production codes for "server HTML ≠ browser render" (https://react.dev/errors/418 …). */
const HYDRATION_ERROR = /Minified React error #(?:418|419|421|422|423|425)\b|hydrat/i;
/**
 * WebKit throws these from third-party scripts (Facebook pixel → YouTube frame, Stripe → ThriveCart frame,
 * Stripe telemetry fetch); Chromium doesn't. WebKit cuts the message at "https:", so it starts with "/www…".
 */
const WEBKIT_FRAME_NOISE = /from accessing a frame with origin|Blocked a frame with origin|due to access control checks/i;
/**
 * WebKit rejections without a stack, so no source to blame: "undefined", and "Load failed" (a fetch cut off by
 * leaving the page; the ones with a stack came from Popupsmart, see KNOWN_THIRD_PARTY_PAGE_ERRORS). Reported as Low.
 */
const NO_SOURCE = /^(?:undefined|TypeError: Load failed)$/;
/** A code chunk that did not load. Stripe's own chunks (cut off by leaving the checkout) are third-party noise. */
const CHUNK_ERROR = /ChunkLoadError|Loading chunk .* failed/i;
const THIRD_PARTY_CHUNK = /js\.stripe\.com/;
const NEXT_STATIC = /\/_next\/static\//;

/** Chrome DevTools "Slow 4G" preset + 4× slower CPU (a mid-range phone). */
const SLOW_4G = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };
/** First Contentful Paint limit on Slow 4G (Google's "poor" FCP threshold is 3s on a normal phone connection). */
const SLOW_4G_FCP_LIMIT = 8_000;

const EMPTY_SCREEN: ScreenState = { visibleText: 0, visibleMedia: 0, appError: null, overflowX: 0 };
const thriveCartProduct = (product: string) => new RegExp(`/${escapeRegExp(COURSE_CHECKOUT_PRODUCTS[product].thrivecart)}/`);
const offerEnded = (until?: string) => !!until && Date.now() > Date.parse(until);

interface Ctx {
  page: Page;
  findings: Findings;
  errors: CollectedErrors;
}

/**
 * Close the Popupsmart promo popup whenever it shows up (it appears ~10s after load and covers the Enroll
 * buttons). Returns a counter, so the test can report that the popup was there.
 */
async function autoClosePromoPopup(page: Page, landing: CourseLandingPage) {
  const seen = { count: 0 };
  await page.addLocatorHandler(landing.promoPopupClose, async (close) => {
    seen.count++;
    await close.click();
  });
  return seen;
}

/** JS errors and failed first-party requests so far: the evidence attached to a blank-page finding. */
function evidence(errors: CollectedErrors) {
  const js = [...new Set(errors.pageErrors)].filter((m) => !WEBKIT_FRAME_NOISE.test(m)).map((m) => `JS: ${m.slice(0, 150)}`);
  const net = [
    ...errors.badResponses.filter((r) => r.firstParty).map((r) => `HTTP ${r.status} ${r.url}`),
    ...errors.failedRequests.filter((r) => r.firstParty).map((r) => `${r.error} ${r.url}`),
  ];
  const all = [...js, ...net].slice(0, 4);
  return all.length ? ` | ${all.join(' | ')}` : ' | no JS errors or failed first-party requests';
}

/**
 * Wait (up to 10s) for something to appear on screen, then report a crash screen or a blank page.
 * A page that is blank for a moment while loading is normal; blank 10s after the load event is not.
 */
async function checkScreen(sitePage: SitePage, { findings, errors }: Ctx, blankIssue: IssueType, steps: string[]) {
  let state = EMPTY_SCREEN;
  const read = async () => (state = await sitePage.screenState().catch(() => EMPTY_SCREEN));
  // Not a finding by itself: the state after the wait decides what to report.
  try {
    await expect.poll(async () => isBlankScreen(await read()) && !state.appError, { timeout: 10_000 }).toBe(false);
  } catch {
    // Still blank after 10s, or the last reading is stale because a busy main thread delayed it:
    // one more reading, waited for, decides.
    await read();
  }

  if (state.appError) {
    await findings.report(Issues.mobileAppErrorScreen, { actual: describeScreen(state) + evidence(errors), steps });
    return false;
  }
  if (isBlankScreen(state)) {
    await findings.report(blankIssue, { actual: describeScreen(state) + evidence(errors), steps });
    return false;
  }
  return true;
}

/** Hydration errors, failed /_next/static files, other uncaught JS errors: once per test, after the flow. */
async function reportBrowserErrors({ findings, errors }: Ctx, onCheckout: boolean) {
  const consoleHydration = errors.consoleErrors.filter((m) => HYDRATION_ERROR.test(m));
  for (const msg of new Set([...errors.pageErrors.filter((m) => HYDRATION_ERROR.test(m)), ...consoleHydration].map(normalizeMessage))) {
    await findings.report(Issues.hydrationError, { actual: msg });
  }

  const chunkErrors = errors.pageErrors.filter((m) => CHUNK_ERROR.test(m));
  const chunks = [
    ...errors.badResponses.filter((r) => NEXT_STATIC.test(r.url)).map((r) => `HTTP ${r.status} ${r.url}`),
    ...errors.failedRequests.filter((r) => NEXT_STATIC.test(r.url) && !/cancel/i.test(r.error)).map((r) => `${r.error} ${r.url}`),
    ...chunkErrors.filter((m) => !THIRD_PARTY_CHUNK.test(m)).map((m) => m.slice(0, 200)),
  ];
  if (chunks.length) await findings.report(Issues.staticChunkFailed, { actual: chunks.slice(0, 5).join(' | ') });
  for (const msg of new Set(chunkErrors.filter((m) => THIRD_PARTY_CHUNK.test(m)).map(normalizeMessage))) {
    await findings.report(Issues.jsNoise, { title: `Uncaught JS error (third-party): ${msg}`, actual: msg });
  }

  const frameNoise = errors.pageErrors.filter((m) => WEBKIT_FRAME_NOISE.test(m));
  if (frameNoise.length) await findings.report(Issues.webkitFrameNoise, { actual: `${frameNoise.length}× e.g. ${frameNoise[0].slice(0, 200)}` });

  const other = errors.pageErrors.filter((m) => !HYDRATION_ERROR.test(m) && !WEBKIT_FRAME_NOISE.test(m) && !CHUNK_ERROR.test(m));
  for (const msg of new Set(other.map(normalizeMessage))) {
    if (NO_SOURCE.test(msg)) await findings.report(Issues.jsError, { title: `Uncaught JS error without a source (WebKit): ${msg}`, actual: msg });
    else if (onCheckout) await findings.report(Issues.checkoutJsError, { actual: msg });
    else await findings.report(Issues.jsError, { title: `Uncaught JS error: ${msg}`, actual: msg });
  }
  for (const msg of new Set(errors.pageErrorNoise.map(normalizeMessage))) {
    await findings.report(Issues.jsNoise, { title: `Uncaught JS error (third-party): ${msg}`, actual: msg });
  }
}

async function reportPopup(findings: Findings, landing: CourseLandingPage, seen: { count: number }) {
  if (seen.count > 0 || (await landing.promoPopupClose.isVisible().catch(() => false))) {
    await findings.report(Issues.mobilePromoPopup, { actual: 'Popup covered the page and was closed with ✕' });
  }
}

/** The checkout as a phone shows it. Nothing inside the iframe is typed or tapped. */
async function checkCheckout(checkout: CourseCheckoutPage, ctx: Ctx, product: string, steps: string[]) {
  const { findings, errors } = ctx;
  if (!(await checkScreen(checkout, ctx, Issues.mobileBlankPage, steps))) return;

  const iframeLoaded = await test.step('ThriveCart iframe loads', () =>
    findings.check(() => expect(checkout.iframe).toBeAttached({ timeout: 30_000 }), Issues.checkoutIframeMissing, () => ({
      actual: `No iframe after 30s${evidence(errors)}`, steps,
    })),
  );
  if (!iframeLoaded) return;

  await test.step('iframe sells the right product', () =>
    findings.check(() => expect(checkout.iframe).toHaveAttribute('src', thriveCartProduct(product)), Issues.checkoutWrongProduct, async () => ({
      expected: `ThriveCart /${COURSE_CHECKOUT_PRODUCTS[product].thrivecart}/`, actual: await checkout.thriveCartUrl(), steps,
    })),
  );

  await test.step('form is visible on the phone screen (not tapped)', async () => {
    const nameShown = await findings.check(() => expect(checkout.nameInput).toBeVisible({ timeout: 30_000 }), Issues.mobileCheckoutFormNotVisible, () => ({
      actual: `Name field not visible after 30s${evidence(errors)}`, steps,
    }));
    if (!nameShown) return;
    const box = await checkout.iframeBox();
    if (!box || box.height < 300 || !box.fitsWidth) {
      const size = box ? `iframe ${Math.round(box.width)}×${Math.round(box.height)} at x=${Math.round(box.x)}` : 'iframe has no box';
      await findings.report(Issues.mobileCheckoutFormNotVisible, { actual: `${size}, screen ${checkout.page.viewportSize()?.width}px wide`, steps });
    }
    await findings.check(() => expect(checkout.completeOrderButton).toBeAttached({ timeout: 30_000 }), Issues.checkoutFieldMissing, {
      title: 'Checkout form incomplete: Complete Order button missing',
      expected: 'Complete Order button rendered inside ThriveCart', actual: 'Not found after 30s', steps,
    });
  });

  await test.step('Stripe card fields load', () =>
    findings.check(() => expect.poll(() => checkout.stripeFieldsLoaded(), { timeout: 30_000 }).toBe(true), Issues.stripeMissing, {
      actual: 'Missing', steps,
    }),
  );
}

/** Tap the sales page's Enroll button; true when the checkout for `product` opened. */
async function tapEnroll(landing: CourseLandingPage, { page, findings }: Ctx, product: string, steps: string[]) {
  const hasButton = await findings.check(() => expect(landing.mainEnrollButton).toBeVisible({ timeout: 10_000 }), Issues.courseNoEnrollButton, {
    actual: 'No visible Enroll button in the page body', steps,
  });
  if (!hasButton) return false;

  const text = (await landing.mainEnrollButton.innerText()).trim();
  steps.push(`Tap "${text}"`);
  await landing.mainEnrollButton.tap();
  const opened = await findings.check(() => expect(page).toHaveURL(/\/checkout/, { timeout: 20_000 }), Issues.enrollDoesNotOpenCheckout, () => ({
    element: `"${text}"`, actual: `Stayed on ${page.url()}`, steps,
  }));
  if (!opened) return false;
  await findings.check(() => expect(page).toHaveURL(new RegExp(`[?&]product=${escapeRegExp(product)}(&|$)`)), Issues.enrollOpensWrongCourse, () => ({
    element: `"${text}"`, expected: `product=${product}`, actual: `product=${new URL(page.url()).searchParams.get('product')}`, steps,
  }));
  return true;
}

/** After Back or ✕: the sales page is there again, shows content and its Enroll button. */
async function checkReturnedToSalesPage(landing: CourseLandingPage, ctx: Ctx, path: string, steps: string[]) {
  const { page, findings } = ctx;
  const back = await findings.check(
    () => expect.poll(() => new URL(page.url()).pathname, { timeout: 10_000 }).toBe(path),
    Issues.mobileBlankAfterBack,
    () => ({ actual: `Landed on ${page.url()}`, steps }),
  );
  if (!back) return;
  if (!(await checkScreen(landing, ctx, Issues.mobileBlankAfterBack, steps))) return;
  await findings.check(() => expect(landing.mainEnrollButton).toBeVisible({ timeout: 10_000 }), Issues.mobileBlankAfterBack, {
    actual: 'Page shows content but no Enroll button', steps,
  });
}

export function defineMobileEnrollTests(device: MobileDevice) {
  const chromium = devices[device].defaultBrowserType === 'chromium';

  test.describe(`Mobile (${device})`, { tag: '@mobile' }, () => {
    test.describe('sales page renders', () => {
      for (const [path] of salesPages) {
        test(path, async ({ page, courseLanding, findings, errors }) => {
          const ctx = { page, findings, errors };
          const steps = [`Open ${path} on ${device}`];
          findings.pageUrl = path;
          const popup = await autoClosePromoPopup(page, courseLanding);
          await courseLanding.open(path);

          if (await checkScreen(courseLanding, ctx, Issues.mobileBlankPage, steps)) {
            await findings.check(() => expect(courseLanding.mainEnrollButton).toBeVisible({ timeout: 10_000 }), Issues.courseNoEnrollButton, {
              actual: 'No visible Enroll button in the page body', steps,
            });
            const { overflowX } = await courseLanding.screenState();
            if (overflowX > 1) {
              await findings.report(Issues.mobileHorizontalOverflow, { actual: `Page is ${overflowX}px wider than the ${page.viewportSize()?.width}px screen`, steps });
            }
          }
          await reportPopup(findings, courseLanding, popup);
          await reportBrowserErrors(ctx, false);
        });
      }
    });

    test.describe('tap Enroll → checkout → Back', () => {
      for (const [path, product] of salesPages) {
        test(`${path} → Enroll → checkout → Back`, async ({ page, courseLanding, courseCheckout, findings, errors }) => {
          test.setTimeout(240_000);
          const ctx = { page, findings, errors };
          const steps = [`Open ${path} on ${device}`];
          findings.pageUrl = path;
          const popup = await autoClosePromoPopup(page, courseLanding);
          await courseLanding.open(path);
          if (!(await checkScreen(courseLanding, ctx, Issues.mobileBlankPage, steps))) return;

          const opened = await test.step('tap Enroll', () => tapEnroll(courseLanding, ctx, product, steps));
          if (opened) {
            findings.pageUrl = CourseCheckoutPage.path(product);
            await test.step('checkout on the phone', () => checkCheckout(courseCheckout, ctx, product, steps));
            await test.step('Back returns to a working sales page', async () => {
              findings.pageUrl = path;
              const backSteps = [...steps, 'Press the browser Back button'];
              await page.goBack({ waitUntil: 'load' }).catch(() => null);
              await checkReturnedToSalesPage(courseLanding, ctx, path, backSteps);
            });
          }
          await reportPopup(findings, courseLanding, popup);
          await reportBrowserErrors(ctx, true);
        });
      }
    });

    test.describe('✕ Close checkout', () => {
      for (const [path, product] of salesPages.filter(([p]) => KEY_PAGES.includes(p))) {
        test(`${path} → Enroll → ✕ Leave anyway`, async ({ page, courseLanding, courseCheckout, findings, errors }) => {
          test.setTimeout(240_000);
          const ctx = { page, findings, errors };
          const steps = [`Open ${path} on ${device}`];
          findings.pageUrl = path;
          const popup = await autoClosePromoPopup(page, courseLanding);
          await courseLanding.open(path);
          if (!(await checkScreen(courseLanding, ctx, Issues.mobileBlankPage, steps))) return;
          if (!(await tapEnroll(courseLanding, ctx, product, steps))) return;

          await findings.check(() => expect(courseCheckout.iframe).toBeAttached({ timeout: 30_000 }), Issues.checkoutIframeMissing, {
            actual: 'No iframe after 30s', steps,
          });
          await courseCheckout.close(); // ✕, then "Leave anyway" when the "Before you go" dialog asks
          await checkReturnedToSalesPage(courseLanding, ctx, path, [...steps, 'Tap ✕ (Close checkout)', 'Tap "Leave anyway" (if asked)']);
          await reportPopup(findings, courseLanding, popup);
          await reportBrowserErrors(ctx, true);
        });
      }
    });

    test.describe('checkout opened directly', () => {
      for (const [product, { until }] of checkoutProducts) {
        test(`checkout?product=${product}`, async ({ page, courseCheckout, findings, errors }) => {
          // eslint-disable-next-line playwright/no-skipped-test -- time-limited offer, not a disabled test
          test.skip(offerEnded(until), `Offer ended ${until}: remove it from COURSE_CHECKOUT_PRODUCTS`);
          const ctx = { page, findings, errors };
          const path = CourseCheckoutPage.path(product);
          findings.pageUrl = path;
          await courseCheckout.openProduct(product);
          await checkCheckout(courseCheckout, ctx, product, [`Open ${path} on ${device}`]);
          await reportBrowserErrors(ctx, true);
        });
      }
    });

    if (!chromium) return; // network throttling and JS-off contexts: Chromium (Android) only

    test.describe('Slow 4G', () => {
      for (const path of KEY_PAGES.filter((p) => salesPages.some(([s]) => s === p))) {
        test(`${path} shows content within 8s`, async ({ page, courseLanding, findings, errors }, testInfo) => {
          const steps = [`Open ${path} on ${device} with Slow 4G and a 4× slower CPU`];
          findings.pageUrl = path;
          const cdp = await page.context().newCDPSession(page);
          await cdp.send('Network.emulateNetworkConditions', SLOW_4G);
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

          const start = Date.now();
          await page.goto(path, { waitUntil: 'commit' });
          // A timeline of what the visitor sees, attached to the test (Playwright HTML report).
          for (const event of ['domcontentloaded', 'load'] as const) {
            await page.waitForLoadState(event, { timeout: 60_000 }).catch(() => {});
            const shot = await page.screenshot({ timeout: 10_000 }).catch(() => null);
            if (shot) await testInfo.attach(`${event} after ${((Date.now() - start) / 1000).toFixed(1)}s`, { body: shot, contentType: 'image/png' });
          }
          // Measured by the browser itself, read after load: polling the page while the throttled CPU is busy
          // hydrating gives stale readings (22 Dec: "blank for 8s" while the screencast showed the page after 1s).
          const paint = await courseLanding.paintTimings();
          await testInfo.attach('paint timings', { body: JSON.stringify(paint), contentType: 'application/json' });
          if (paint.fcp === null || paint.fcp > SLOW_4G_FCP_LIMIT) {
            const state = await courseLanding.screenState().catch(() => EMPTY_SCREEN);
            await findings.report(Issues.mobileSlowFirstContent, {
              expected: `First content within ${SLOW_4G_FCP_LIMIT / 1000}s`,
              actual: `${paint.fcp === null ? 'No first contentful paint' : `First content after ${(paint.fcp / 1000).toFixed(1)}s`}; now: ${describeScreen(state)}${evidence(errors)}`,
              steps,
            });
          }
          await reportBrowserErrors({ page, findings, errors }, false);
        });
      }

      test('checkout?product=essential shows the form within 45s', async ({ page, courseCheckout, findings, errors }) => {
        test.setTimeout(240_000);
        const path = CourseCheckoutPage.path('essential');
        const steps = [`Open ${path} on ${device} with Slow 4G and a 4× slower CPU`];
        findings.pageUrl = path;
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Network.emulateNetworkConditions', SLOW_4G);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        await page.goto(path, { waitUntil: 'commit' });
        await findings.check(() => expect(courseCheckout.nameInput).toBeVisible({ timeout: 45_000 }), Issues.mobileSlowFirstContent, () => ({
          expected: 'Checkout form within 45s', actual: `Name field not visible after 45s${evidence(errors)}`, steps,
        }));
      });
    });

    test.describe('JavaScript off (server HTML)', () => {
      test.use({ javaScriptEnabled: false });

      for (const [path] of salesPages) {
        test(`${path} content does not need JavaScript to be visible`, async ({ page, courseLanding, findings }) => {
          const steps = [`Open ${path} on ${device} with JavaScript turned off`];
          findings.pageUrl = path;
          await page.goto(path, { waitUntil: 'load' });
          const missing: string[] = [];
          if (!(await courseLanding.isShown(courseLanding.heroHeading))) missing.push('main heading (h1)');
          if (!(await courseLanding.isShown(courseLanding.mainEnrollButton))) missing.push('Enroll link');
          if (isBlankScreen(await courseLanding.screenState())) missing.push('any text in the first screen');
          if (missing.length) {
            await findings.report(Issues.contentHiddenWithoutJs, { actual: `Not visible without JavaScript: ${missing.join(', ')}`, steps });
          }
        });
      }
    });
  });
}
