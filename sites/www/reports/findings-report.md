# Laporan Temuan QA — www.akashayogaacademy.com
- **Tanggal run:** 2026-12-04 04:29 UTC
- **Cakupan:** www.akashayogaacademy.com (semua halaman sitemap, flow checkout, navigasi)
- **Test:** 69 total · 65 lulus · 4 gagal · 0 skip
- **Temuan:** Critical: 1 · High: 1 · Medium: 0 · Low: 3 · Info: 1
| ID | Severity | Kategori | Temuan | Halaman terdampak |
|---|---|---|---|---|
| AKS-W-001 | Critical | CTA button | Enroll page has no working purchase button (cannot buy from this page) | 1 |
| AKS-W-002 | High | CTA button | Purchase button links to the homepage instead of a checkout | 3 |
| AKS-W-003 | Low | Console error | Console error: Failed to load resource: the server responded with a status of N (Forbidden) | 8 |
| AKS-W-004 | Low | Console error | Console error: Failed to load resource: the server responded with a status of N (Not Found) | 8 |
| AKS-W-005 | Low | Console error | Console error: eapps.Platform throws: "Widget "…-d91f-4bc7-8dfb-…" can`t be initialized because APP_VIEWS_LIMIT_REACHED" with 
	 -> JSHandle@node | 1 |
| AKS-W-006 | Info | Navigation | Mobile menu toggle could not be identified automatically | 1 |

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
1. Open https://www.akashayogaacademy.com/200-hr-online-enroll-now-special
2. Click "ENROLL NOW"

![screenshot](screenshots/AKS-W-002.png)

**Terjadi di (3):**
- https://www.akashayogaacademy.com/200-hr-online-enroll-now-special — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/200-hour-online-curriculum — `"ENROLL NOW" → https://www.akashayogaacademy.com/`
- https://www.akashayogaacademy.com/200-hr-ttc-special — `"ENROLL NOW" → https://www.akashayogaacademy.com/`

## AKS-W-003 · [Low] Console error: Failed to load resource: the server responded with a status of N (Forbidden)
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** Failed to load resource: the server responded with a status of N (Forbidden)

**Terjadi di (8):**
- https://www.akashayogaacademy.com/
- https://www.akashayogaacademy.com/15-year-anniversary
- https://www.akashayogaacademy.com/200-hour-course-access-extension
- https://www.akashayogaacademy.com/200-hr-online-enroll-now-special
- https://www.akashayogaacademy.com/200-hr-online-upgrade-to-premium
- https://www.akashayogaacademy.com/200-hr-online-ytt/3-month-payment-plan
- https://www.akashayogaacademy.com/200-hour-online-curriculum
- https://www.akashayogaacademy.com/200-hr-ttc-special

## AKS-W-004 · [Low] Console error: Failed to load resource: the server responded with a status of N (Not Found)
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** Failed to load resource: the server responded with a status of N (Not Found)

**Terjadi di (8):**
- https://www.akashayogaacademy.com/
- https://www.akashayogaacademy.com/15-year-anniversary
- https://www.akashayogaacademy.com/200-hour-course-access-extension
- https://www.akashayogaacademy.com/200-hr-online-enroll-now-special
- https://www.akashayogaacademy.com/200-hr-online-upgrade-to-premium
- https://www.akashayogaacademy.com/200-hr-online-ytt/3-month-payment-plan
- https://www.akashayogaacademy.com/200-hour-online-curriculum
- https://www.akashayogaacademy.com/200-hr-ttc-special

## AKS-W-005 · [Low] Console error: eapps.Platform throws: "Widget "…-d91f-4bc7-8dfb-…" can`t be initialized because APP_VIEWS_LIMIT_REACHED" with 
	 -> JSHandle@node
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** eapps.Platform throws: "Widget "…-d91f-4bc7-8dfb-…" can`t be initialized because APP_VIEWS_LIMIT_REACHED" with 
	 -> JSHandle@node

**Terjadi di (1):**
- https://www.akashayogaacademy.com/
