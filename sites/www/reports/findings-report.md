# Laporan Temuan QA — www.akashayogaacademy.com
- **Tanggal run:** 2026-12-03 12:47 UTC
- **Cakupan:** www.akashayogaacademy.com (semua halaman sitemap, flow checkout, navigasi)
- **Test:** 323 total · 302 lulus · 21 gagal · 0 skip
- **Temuan:** Critical: 1 · High: 2 · Medium: 1 · Low: 10 · Info: 2
| ID | Severity | Kategori | Temuan | Halaman terdampak |
|---|---|---|---|---|
| AKS-W-001 | Critical | CTA button | Enroll page has no working purchase button (cannot buy from this page) | 1 |
| AKS-W-002 | High | CTA button | Purchase button links to the homepage instead of a checkout | 17 |
| AKS-W-003 | High | CTA button | CTA button is visible but cannot be clicked (covered or disabled) | 2 |
| AKS-W-004 | Medium | Broken link | Broken link (HTTP error) | 1 |
| AKS-W-005 | Low | Console error | Console error: Failed to load resource: the server responded with a status of N (Forbidden) | 262 |
| AKS-W-006 | Low | Console error | Console error: Failed to load resource: the server responded with a status of N (Not Found) | 262 |
| AKS-W-007 | Low | Console error | Console error: eapps.Platform throws: "Widget "…-d91f-4bc7-8dfb-…" can`t be initialized because APP_VIEWS_LIMIT_REACHED" with 
	 -> JSHandle@node | 109 |
| AKS-W-008 | Low | Console error | Console error: Custom state pseudo classes have been changed from ":--productpage_subscriptionstextcolor" to ":state(productpage_subscriptionstextcolor)". See more here: https | 46 |
| AKS-W-009 | Low | JavaScript error | Uncaught JS error: Failed to execute 'observe' on 'MutationObserver': parameter 1 is not of type 'Node'. | 4 |
| AKS-W-010 | Low | SEO / Sitemap | Sitemap URL redirects to another page | 3 |
| AKS-W-011 | Low | Console error | Console error: Permissions policy violation: compute-pressure is not allowed in this document. | 2 |
| AKS-W-012 | Low | Console error | Console error: Failed to load resource: the server responded with a status of N () | 1 |
| AKS-W-013 | Low | Console error | Console error: TypeError: navigator.sendBeacon is not a function
    at Object.eval [as flushHandler] (https://static.parastorage.com/…
    at oe.flush (https://static.parasto | 1 |
| AKS-W-014 | Low | Console error | Console error: requestStorageAccess: Permission denied. | 1 |
| AKS-W-015 | Info | Console error | Console error: Mixpanel error: The Mixpanel library has already been downloaded at least once. Ensure that the Mixpanel code snippet only appears once on the page (and is not  | 34 |
| AKS-W-016 | Info | Navigation | Mobile menu toggle could not be identified automatically | 1 |

## AKS-W-001 · [Critical] Enroll page has no working purchase button (cannot buy from this page)
- **Kategori:** CTA button
- **Expected:** At least one Enroll button that leads to a product page / checkout
- **Actual:** Enroll buttons only go to: "ENROLL NOW" → https://www.akashayogaacademy.com/; "ENROLL NOW" → https://www.akashayogaacademy.com/200-hr-online-enroll-now-special#en2; "REGISTER NOW – DECIDE LATER" → https://www.akashayogaacademy.com/200-hr-online-enroll-now-special#en2
- **Rekomendasi:** Link the plan buttons to the matching product page (or remove the page from the sitemap if the offer has ended).

**Langkah reproduksi:**
1. Open https://www.akashayogaacademy.com/200-hr-online-enroll-now-special
2. Click any "Enroll Now" button on the plan cards
3. You land on the homepage / same page: no checkout

![screenshot](screenshots/AKS-W-001.png)

**Terjadi di (1):**
- https://www.akashayogaacademy.com/200-hr-online-enroll-now-special — `"ENROLL NOW" → https://www.akashayogaacademy.com/ | "ENROLL NOW" → https://www.akashayogaacademy.com/200-hr-online-enroll-now-special#en2 | "REGISTER NOW – DECIDE LATER" → https://www.akashayogaacademy.com/200-hr-online-enroll-now-special#en2`

## AKS-W-002 · [High] Purchase button links to the homepage instead of a checkout
- **Kategori:** CTA button
- **Expected:** Product page / checkout URL
- **Actual:** https://www.akashayogaacademy.com/
- **Rekomendasi:** Point the button to the right product page or checkout.

**Langkah reproduksi:**
1. Open https://www.akashayogaacademy.com/200-hour-online-curriculum
2. Click "ENROLL NOW"

![screenshot](screenshots/AKS-W-002.png)

**Terjadi di (18):**
- https://www.akashayogaacademy.com/200-hour-online-curriculum — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/200-hr-online-enroll-now-special — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/200-hr-ttc-special — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/200hr-yoga-teacher-training-online — `"ENROLL NOW" → https://course.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/200hr-yoga-teacher-training-online-old — `"ENROLL NOW" → https://course.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/bali-bliss — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/bali-retreat-enroll-now — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/brochure-download — `"Enroll Now" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/brochure-download — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/dates-and-prices — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/design-your-schedule — `"Enroll Now" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/giving-back — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/guided-to-shoulderstand — `"Enroll Now" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/intro-videos — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/online-200-hr-v2 — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/testimonial-online-200-hour — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/warrior-2 — `"Enroll Now" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/ytt — `"ENROLL NOW" → https://www.akashayogaacademy.com/`

## AKS-W-003 · [High] CTA button is visible but cannot be clicked (covered or disabled)
- **Kategori:** CTA button
- **Expected:** Button receives the click
- **Actual:** locator.click: Timeout 6000ms exceeded.

**Langkah reproduksi:**
1. Open https://www.akashayogaacademy.com/breath-challenge
2. Click "SIGN UP NOW"

![screenshot](screenshots/AKS-W-003.png)

**Terjadi di (2):**
- https://www.akashayogaacademy.com/breath-challenge — `"SIGN UP NOW" → https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-landing`
- https://www.akashayogaacademy.com/ytt-meet-the-teachers — `"ENROLL NOW" → https://www.akashayogaacademy.com/enroll-now`

## AKS-W-004 · [Medium] Broken link (HTTP error)
- **Kategori:** Broken link
- **Expected:** HTTP 200
- **Actual:** HTTP 404

**Langkah reproduksi:**
1. Open https://www.akashayogaacademy.com/challenge-page/33418045-401b-4a21-91fa-b3185daf7a5b
2. Click "Go to the app"

![screenshot](screenshots/AKS-W-004.png)

**Terjadi di (1):**
- https://www.akashayogaacademy.com/challenge-page/33418045-401b-4a21-91fa-b3185daf7a5b — `"Go to the app" → https://www.akashayogaacademy.com/_serverless/challenges-web-serverless/redirect-invite-link?programId=33418045-401b-4a21-91fa-b3185daf7a5b`

## AKS-W-005 · [Low] Console error: Failed to load resource: the server responded with a status of N (Forbidden)
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** Failed to load resource: the server responded with a status of N (Forbidden)

**Terjadi di (262):**
- https://www.akashayogaacademy.com/
- https://www.akashayogaacademy.com/15-year-anniversary
- https://www.akashayogaacademy.com/200-hour-course-access-extension
- https://www.akashayogaacademy.com/200-hr-online-ytt/3-month-payment-plan
- https://www.akashayogaacademy.com/200-hr-online-upgrade-to-premium
- https://www.akashayogaacademy.com/200-ytt-giveaway
- https://www.akashayogaacademy.com/200hr-yoga-teacher-training-bali
- https://www.akashayogaacademy.com/200hr-ytt-essential
- https://www.akashayogaacademy.com/200hr-ytt-premium
- https://www.akashayogaacademy.com/300-hour-curriculum
- https://www.akashayogaacademy.com/300-hour-master-class
- https://www.akashayogaacademy.com/300-hour-online-80-hour-upgrade
- https://www.akashayogaacademy.com/300-hour-online-faq
- https://www.akashayogaacademy.com/300-hour-online-sample-classes
- https://www.akashayogaacademy.com/300-hour-online-meet-the-teachers
- https://www.akashayogaacademy.com/300-hour-online-testimonials
- https://www.akashayogaacademy.com/300-hour-online-teacher-training
- https://www.akashayogaacademy.com/300-hour-support-extension-program
- https://www.akashayogaacademy.com/300-hr-online-enroll-now
- https://www.akashayogaacademy.com/300-hr-online-current-students-payment-plan
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-fa
- https://www.akashayogaacademy.com/300hr-yoga-teacher-training-bali
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-landing
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-welcome
- …dan 237 lainnya (lihat findings.json)

## AKS-W-006 · [Low] Console error: Failed to load resource: the server responded with a status of N (Not Found)
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** Failed to load resource: the server responded with a status of N (Not Found)

**Terjadi di (262):**
- https://www.akashayogaacademy.com/
- https://www.akashayogaacademy.com/15-year-anniversary
- https://www.akashayogaacademy.com/200-hour-course-access-extension
- https://www.akashayogaacademy.com/200-hr-online-ytt/3-month-payment-plan
- https://www.akashayogaacademy.com/200-hr-online-upgrade-to-premium
- https://www.akashayogaacademy.com/200-ytt-giveaway
- https://www.akashayogaacademy.com/200hr-yoga-teacher-training-bali
- https://www.akashayogaacademy.com/200hr-ytt-essential
- https://www.akashayogaacademy.com/200hr-ytt-premium
- https://www.akashayogaacademy.com/300-hour-curriculum
- https://www.akashayogaacademy.com/300-hour-master-class
- https://www.akashayogaacademy.com/300-hour-online-80-hour-upgrade
- https://www.akashayogaacademy.com/300-hour-online-faq
- https://www.akashayogaacademy.com/300-hour-online-sample-classes
- https://www.akashayogaacademy.com/300-hour-online-meet-the-teachers
- https://www.akashayogaacademy.com/300-hour-online-testimonials
- https://www.akashayogaacademy.com/300-hour-online-teacher-training
- https://www.akashayogaacademy.com/300-hour-support-extension-program
- https://www.akashayogaacademy.com/300-hr-online-enroll-now
- https://www.akashayogaacademy.com/300-hr-online-current-students-payment-plan
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-fa
- https://www.akashayogaacademy.com/300hr-yoga-teacher-training-bali
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-landing
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-welcome
- …dan 237 lainnya (lihat findings.json)

## AKS-W-007 · [Low] Console error: eapps.Platform throws: "Widget "…-d91f-4bc7-8dfb-…" can`t be initialized because APP_VIEWS_LIMIT_REACHED" with 
	 -> JSHandle@node
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** eapps.Platform throws: "Widget "…-d91f-4bc7-8dfb-…" can`t be initialized because APP_VIEWS_LIMIT_REACHED" with 
	 -> JSHandle@node

**Terjadi di (109):**
- https://www.akashayogaacademy.com/
- https://www.akashayogaacademy.com/200-ytt-giveaway
- https://www.akashayogaacademy.com/200hr-yoga-teacher-training-bali
- https://www.akashayogaacademy.com/300-hour-online-teacher-training
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-fa
- https://www.akashayogaacademy.com/300hr-yoga-teacher-training-bali
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-landing
- https://www.akashayogaacademy.com/6-day-yin-yoga-challenge-welcome
- https://www.akashayogaacademy.com/80-hr-online-enroll-now-hatha-and-pranayama
- https://www.akashayogaacademy.com/80-hr-online-hatha-and-pranayama
- https://www.akashayogaacademy.com/80-hr-online-ytt-hatha-pranayama-experience-classes
- https://www.akashayogaacademy.com/80-hr-online-ytt-hatha-pranayama-faq
- https://www.akashayogaacademy.com/80-hr-online-yin-yoga-teacher-training
- https://www.akashayogaacademy.com/80-hr-online-ytt-hatha-pranayama-hear-from-graduates
- https://www.akashayogaacademy.com/80-hr-online-ytt-hatha-pranayama-meet-the-teachers
- https://www.akashayogaacademy.com/80-yin-ytt-faq
- https://www.akashayogaacademy.com/80-yin-ytt-testimonials
- https://www.akashayogaacademy.com/80-yin-ytt-meet-teachers
- https://www.akashayogaacademy.com/80-yin-ytt-sample-classes
- https://www.akashayogaacademy.com/80hr-yin-ytt-enroll-now
- https://www.akashayogaacademy.com/about
- https://www.akashayogaacademy.com/asana/boat-pose-%E2%80%94-navasana
- https://www.akashayogaacademy.com/asana-guide
- https://www.akashayogaacademy.com/asana/bridge-pose-%E2%80%94-setubandhasana
- …dan 84 lainnya (lihat findings.json)

## AKS-W-008 · [Low] Console error: Custom state pseudo classes have been changed from ":--productpage_subscriptionstextcolor" to ":state(productpage_subscriptionstextcolor)". See more here: https
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** Custom state pseudo classes have been changed from ":--productpage_subscriptionstextcolor" to ":state(productpage_subscriptionstextcolor)". See more here: https

**Terjadi di (46):**
- https://www.akashayogaacademy.com/product-page/1-month-course-access
- https://www.akashayogaacademy.com/product-page/1-time-upgrade
- https://www.akashayogaacademy.com/product-page/200-hour-online-yoga-teacher-training
- https://www.akashayogaacademy.com/product-page/2-month-payment-plan-200-hour-online-yoga-teacher-training
- https://www.akashayogaacademy.com/product-page/200-hour-ttc-essential
- https://www.akashayogaacademy.com/product-page/200-hour-ttc-premium
- https://www.akashayogaacademy.com/product-page/200-hour-yoga-teacher-training-essential-1
- https://www.akashayogaacademy.com/product-page/200-hour-yoga-teacher-training-premium
- https://www.akashayogaacademy.com/product-page/200-hour-yoga-tttc-6-month-premium-payment-plan
- https://www.akashayogaacademy.com/product-page/200-hour-yoga-teacher-training-premium-1
- https://www.akashayogaacademy.com/product-page/200-hour-yoga-ttc-essential-payment-plan
- https://www.akashayogaacademy.com/product-page/3-month-course-access
- https://www.akashayogaacademy.com/product-page/3-month-payment-plan-200-hour-online-yoga-teacher-training
- https://www.akashayogaacademy.com/product-page/300-hour-advanced-yoga-teacher-training-2-x-80-hour-already-purchased
- https://www.akashayogaacademy.com/product-page/300-hour-advanced-yoga-teacher-training
- https://www.akashayogaacademy.com/product-page/300-hour-advanced-yoga-teacher-training-1-x-80-hour-already-purchased
- https://www.akashayogaacademy.com/product-page/300-hour-advanced-yoga-ttc-payment-plan-1-x-80-hour-already-purchased
- https://www.akashayogaacademy.com/product-page/300-hour-advanced-yoga-ttc-payment-plan-2-x-80-hour-already-purchase
- https://www.akashayogaacademy.com/product-page/300-hour-meditation-ttc
- https://www.akashayogaacademy.com/product-page/50-hour-bali-yoga-life-coach-payment-plan
- https://www.akashayogaacademy.com/product-page/50-hour-uk-yoga-life-coach-payment-plan
- https://www.akashayogaacademy.com/product-page/50-hour-uk-yoga-life-coach-training
- https://www.akashayogaacademy.com/product-page/6-month-course-access
- https://www.akashayogaacademy.com/product-page/50-hour-uk-yoga-life-coach-training-1
- https://www.akashayogaacademy.com/product-page/6-month-payment-plan-200-hour-online-yoga-teacher-training
- …dan 21 lainnya (lihat findings.json)

## AKS-W-009 · [Low] Uncaught JS error: Failed to execute 'observe' on 'MutationObserver': parameter 1 is not of type 'Node'.
- **Kategori:** JavaScript error
- **Expected:** No uncaught exceptions
- **Actual:** Failed to execute 'observe' on 'MutationObserver': parameter 1 is not of type 'Node'.

**Terjadi di (4):**
- https://www.akashayogaacademy.com/300-hr-online-enroll-now
- https://www.akashayogaacademy.com/80-hr-online-enroll-now-hatha-and-pranayama
- https://www.akashayogaacademy.com/80hr-yin-ytt-enroll-now
- https://www.akashayogaacademy.com/enroll-now-80-hr-online-meditation-teacher-training

## AKS-W-010 · [Low] Sitemap URL redirects to another page
- **Kategori:** SEO / Sitemap
- **Expected:** Sitemap only lists final (200) URLs
- **Actual:** Redirects to https://www.akashayogaacademy.com/podcast
- **Rekomendasi:** Replace the URL in the sitemap with the final destination.

**Terjadi di (3):**
- https://www.akashayogaacademy.com/akasha-calendar
- https://www.akashayogaacademy.com/calendar-sign-up
- https://www.akashayogaacademy.com/200hr-yoga-teacher-training-online-old

## AKS-W-011 · [Low] Console error: Permissions policy violation: compute-pressure is not allowed in this document.
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** Permissions policy violation: compute-pressure is not allowed in this document.

**Terjadi di (2):**
- https://www.akashayogaacademy.com/300-hour-master-class
- https://www.akashayogaacademy.com/300-hour-online-testimonials

## AKS-W-012 · [Low] Console error: Failed to load resource: the server responded with a status of N ()
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** Failed to load resource: the server responded with a status of N ()

**Terjadi di (1):**
- https://www.akashayogaacademy.com/80-hr-online-ytt-hatha-pranayama-hear-from-graduates

## AKS-W-013 · [Low] Console error: TypeError: navigator.sendBeacon is not a function
    at Object.eval [as flushHandler] (https://static.parastorage.com/…
    at oe.flush (https://static.parasto
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** TypeError: navigator.sendBeacon is not a function
    at Object.eval [as flushHandler] (https://static.parastorage.com/…
    at oe.flush (https://static.parasto

**Terjadi di (1):**
- https://www.akashayogaacademy.com/category/all-products

## AKS-W-014 · [Low] Console error: requestStorageAccess: Permission denied.
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** requestStorageAccess: Permission denied.

**Terjadi di (1):**
- https://www.akashayogaacademy.com/design-your-schedule
