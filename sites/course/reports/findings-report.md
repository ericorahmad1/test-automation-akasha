# Laporan Temuan QA — course.akashayogaacademy.com
- **Tanggal run:** 2026-12-03 08:57 UTC
- **Cakupan:** course.akashayogaacademy.com (semua halaman sitemap, flow checkout, navigasi)
- **Test:** 108 total · 106 lulus · 2 gagal · 0 skip
- **Temuan:** Critical: 0 · High: 0 · Medium: 2 · Low: 1 · Info: 8
| ID | Severity | Kategori | Temuan | Halaman terdampak |
|---|---|---|---|---|
| AKS-C-001 | Medium | Checkout | Checkout CTA has no product parameter (falls back to 200hr checkout) | 1 |
| AKS-C-002 | Medium | Checkout | Invalid/missing product silently falls back to the 200hr checkout | 1 |
| AKS-C-003 | Low | Console error | Console error: Failed to load resource: the server responded with a status of N () | 19 |
| AKS-C-004 | Info | JavaScript error | Uncaught JS error (third-party) on checkout: Cannot read properties of undefined (reading 'product') | 8 |
| AKS-C-005 | Info | JavaScript error | Uncaught JS error (third-party): Cannot read properties of undefined (reading 'product') | 3 |
| AKS-C-006 | Info | Console error | Console error: [Report Only] Refused to load the script 'https://editor-cdn.thrivecart.com/…' because it violates the following Content Security Policy directive: "script-src  | 3 |
| AKS-C-007 | Info | Console error | Console error: [Report Only] Refused to load the script 'https://cdn.convertri.com/…' because it violates the following Content Security Policy directive: "script-src 'self' ' | 3 |
| AKS-C-008 | Info | Console error | Console error: [Report Only] Refused to load the font 'https://cdn.convertri.com/…' because it violates the following Content Security Policy directive: "font-src 'self' https | 3 |
| AKS-C-009 | Info | Console error | Console error: [Report Only] Refused to load the stylesheet 'https://fonts.googleapis.com/…' because it violates the following Content Security Policy directive: "style-src 's | 3 |
| AKS-C-010 | Info | Console error | Console error: [Report Only] Refused to evaluate a string as JavaScript because 'unsafe-eval' is not an allowed source of script in the following Content Security Policy direc | 3 |
| AKS-C-011 | Info | Console error | Console error: [Report Only] Refused to connect to 'https://pagead2.googlesyndication.com/…' because it violates the following Content Security Policy directive: "connect-src  | 1 |

## AKS-C-001 · [Medium] Checkout CTA has no product parameter (falls back to 200hr checkout)
- **Kategori:** Checkout
- **Expected:** /checkout?product=<product>
- **Actual:** /checkout
- **Rekomendasi:** Add the intended ?product= value so the right course is sold.

![screenshot](screenshots/AKS-C-001.png)

**Terjadi di (1):**
- https://course.akashayogaacademy.com/ — `"ENROLL NOW" → /checkout`

## AKS-C-002 · [Medium] Invalid/missing product silently falls back to the 200hr checkout
- **Kategori:** Checkout
- **Expected:** Error message or redirect to /courses
- **Actual:** Shows payable checkout: https://akashayogaacademy.thrivecart.com/200hr-ttc/
- **Rekomendasi:** Validate ?product= and show "course not found" (or redirect) instead of defaulting to 200hr: a typo in a CTA/ads link would sell the wrong course.

**Langkah reproduksi:**
1. Open /checkout?product=this-product-does-not-exist

![screenshot](screenshots/AKS-C-002.png)

**Terjadi di (1):**
- https://course.akashayogaacademy.com/checkout?product=this-product-does-not-exist

## AKS-C-003 · [Low] Console error: Failed to load resource: the server responded with a status of N ()
- **Kategori:** Console error
- **Expected:** Clean console
- **Actual:** Failed to load resource: the server responded with a status of N ()

**Terjadi di (19):**
- https://course.akashayogaacademy.com/
- https://course.akashayogaacademy.com/200-hour-course-access-extension
- https://course.akashayogaacademy.com/200h-essential
- https://course.akashayogaacademy.com/300-hour-support-extension-program
- https://course.akashayogaacademy.com/200h-premium
- https://course.akashayogaacademy.com/300-hr-online-current-students-payment-plan
- https://course.akashayogaacademy.com/300h-ytt
- https://course.akashayogaacademy.com/80h-hatha-pranayama
- https://course.akashayogaacademy.com/80h-meditation
- https://course.akashayogaacademy.com/asana
- https://course.akashayogaacademy.com/80h-yin
- https://course.akashayogaacademy.com/blog
- https://course.akashayogaacademy.com/chakra
- https://course.akashayogaacademy.com/contact
- https://course.akashayogaacademy.com/feminine-wisdom
- https://course.akashayogaacademy.com/kundalini-india
- https://course.akashayogaacademy.com/spiritual-coaching
- https://course.akashayogaacademy.com/support-extension-program-200hr
- https://course.akashayogaacademy.com/yoga-life-coach
