# Laporan Temuan QA — www.akashayogaacademy.com (Next.js, migrated from Wix)
- **Tanggal run:** 2026-12-22 10:51 UTC
- **Cakupan:** www.akashayogaacademy.com (Next.js, migrated from Wix) (semua halaman sitemap, flow checkout, navigasi)
- **Test:** 402 total · 382 lulus · 20 gagal · 0 skip
- **Temuan:** Critical: 0 · High: 1 · Medium: 4 · Low: 3 · Info: 7
| ID | Severity | Kategori | Temuan | Halaman terdampak |
|---|---|---|---|---|
| AKS-C-001 | High | Pricing | Payment plan chosen on the sales page is not offered at checkout | 2 |
| AKS-C-002 | Medium | Migration | Old Wix URL no longer lands on its agreed page | 11 |
| AKS-C-003 | Medium | Pricing | Announced payment plan is not offered on the site | 8 |
| AKS-C-004 | Medium | Checkout | Checkout CTA has no product parameter (falls back to 200hr checkout) | 2 |
| AKS-C-005 | Medium | Checkout | Invalid/missing product silently falls back to the 200hr checkout | 1 |
| AKS-C-006 | Low | Migration | Page still loads images/videos from the old Wix CDN | 23 |
| AKS-C-007 | Low | Pricing | Struck-through price equals the current price | 3 |
| AKS-C-008 | Low | Pricing | Sales page does not show the struck-through regular price | 3 |
| AKS-C-009 | Info | JavaScript error | Cross-origin frame warning in WebKit (YouTube / ThriveCart / Stripe) | 22 |
| AKS-C-010 | Info | Console error | Console error: [Report Only] Refused to load the script 'https://editor-cdn.thrivecart.com/…' because it violates the following Content Security Policy directive: "script-src  | 3 |
| AKS-C-011 | Info | Console error | Console error: [Report Only] Refused to load the font 'https://cdn.convertri.com/…' because it violates the following Content Security Policy directive: "font-src 'self' https | 3 |
| AKS-C-012 | Info | Console error | Console error: [Report Only] Refused to load the script 'https://cdn.convertri.com/…' because it violates the following Content Security Policy directive: "script-src 'self' ' | 3 |
| AKS-C-013 | Info | Console error | Console error: [Report Only] Refused to load the stylesheet 'https://fonts.googleapis.com/…' because it violates the following Content Security Policy directive: "style-src 's | 3 |
| AKS-C-014 | Info | Console error | Console error: [Report Only] Refused to evaluate a string as JavaScript because 'unsafe-eval' is not an allowed source of script in the following Content Security Policy direc | 3 |
| AKS-C-015 | Info | Console error | Console error: [Report Only] Refused to connect to 'https://pagead2.googlesyndication.com/…' because it violates the following Content Security Policy directive: "connect-src  | 1 |

## AKS-C-001 · [High] Payment plan chosen on the sales page is not offered at checkout
- **Kategori:** Pricing
- **Expected:** ThriveCart offers 6x $249.00
- **Actual:** /checkout?product=premium → Payment information Programs Pay in full $1490.00 One-time payment ($1490.00) Selected Debit or credit card PayPal Total payment 200hr Premium $1,490.00 Total $1,490.00 Have a coupon code? 
- **Rekomendasi:** Send the plan button to a checkout that sells the plan (as Essential does with /checkout?product=essential-plan).

**Langkah reproduksi:**
1. Open /200h-premium
2. Choose "6-Month Plan"
3. Click "Continue to Checkout"

![screenshot](screenshots/AKS-C-001.png)

**Terjadi di (2):**
- https://www.akashayogaacademy.com/checkout?product=premium
- https://www.akashayogaacademy.com/checkout?product=kundalini-india

## AKS-C-002 · [Medium] Old Wix URL no longer lands on its agreed page
- **Kategori:** Migration
- **Expected:** /300h-ytt
- **Actual:** /300-hour-online-sample-classes
- **Rekomendasi:** Restore the 301 redirect, or update sites/course/data/legacy-wix-redirects.json if the change is intended.

**Langkah reproduksi:**
1. Open /300-hour-online-sample-classes

![screenshot](screenshots/AKS-C-002.png)

**Terjadi di (11):**
- https://www.akashayogaacademy.com/300-hour-online-sample-classes
- https://www.akashayogaacademy.com/80-hour-meditation-sample-classes
- https://www.akashayogaacademy.com/80-hr-online-ytt-hatha-pranayama-experience-classes
- https://www.akashayogaacademy.com/80-yin-ytt-sample-classes
- https://www.akashayogaacademy.com/design-your-schedule
- https://www.akashayogaacademy.com/design-your-schedule-download
- https://www.akashayogaacademy.com/design-your-schedule-ytt
- https://www.akashayogaacademy.com/download-your-schedule
- https://www.akashayogaacademy.com/ytt-dowload-brochure
- https://www.akashayogaacademy.com/ytt-meet-the-teachers
- https://www.akashayogaacademy.com/ytt-testimonials

## AKS-C-003 · [Medium] Announced payment plan is not offered on the site
- **Kategori:** Pricing
- **Expected:** 3-Month Plan, US$399 per month
- **Actual:** No plan option on the sales page
- **Rekomendasi:** Add the plan to the sales page and ThriveCart, or confirm with marketing that it is not offered.

**Langkah reproduksi:**
1. Open /300h-ytt

![screenshot](screenshots/AKS-C-003.png)

**Terjadi di (8):**
- https://www.akashayogaacademy.com/300h-ytt
- https://www.akashayogaacademy.com/checkout?product=300h-ytt
- https://www.akashayogaacademy.com/80h-yin
- https://www.akashayogaacademy.com/checkout?product=80h-yin
- https://www.akashayogaacademy.com/80h-meditation
- https://www.akashayogaacademy.com/checkout?product=80h-meditation
- https://www.akashayogaacademy.com/80h-hatha-pranayama
- https://www.akashayogaacademy.com/checkout?product=80h-hatha-pranayama

## AKS-C-004 · [Medium] Checkout CTA has no product parameter (falls back to 200hr checkout)
- **Kategori:** Checkout
- **Expected:** /checkout?product=<product>
- **Actual:** /checkout
- **Rekomendasi:** Add the intended ?product= value so the right course is sold.

![screenshot](screenshots/AKS-C-004.png)

**Terjadi di (2):**
- https://www.akashayogaacademy.com/ — `"ENROLL NOW" → /checkout`
- https://www.akashayogaacademy.com/promo — `"ENROLL NOW" → /checkout`

## AKS-C-005 · [Medium] Invalid/missing product silently falls back to the 200hr checkout
- **Kategori:** Checkout
- **Expected:** Error message or redirect to /courses
- **Actual:** Shows payable checkout: https://akashayogaacademy.thrivecart.com/200hr-ttc/
- **Rekomendasi:** Validate ?product= and show "course not found" (or redirect) instead of defaulting to 200hr: a typo in a CTA/ads link would sell the wrong course.

**Langkah reproduksi:**
1. Open /checkout?product=this-product-does-not-exist

![screenshot](screenshots/AKS-C-005.png)

**Terjadi di (1):**
- https://www.akashayogaacademy.com/checkout?product=this-product-does-not-exist

## AKS-C-006 · [Low] Page still loads images/videos from the old Wix CDN
- **Kategori:** Migration
- **Expected:** All media served from the new site (or its own CDN)
- **Actual:** 46 file(s) from static.wixstatic.com
- **Rekomendasi:** Move the media off static.wixstatic.com before the Wix plan is cancelled, or these images/videos disappear.

**Terjadi di (23):**
- https://www.akashayogaacademy.com/200h-essential — `https://static.wixstatic.com/media/cd7168_977ee408f17b46a29edd503ef69e6617~mv2.png/v1/fill/w_200 | https://static.wixstatic.com/media/cd7168_24994c4ef3af4e9585efa50e9c37c8eb~mv2.png/v1/fill/w_180 | https://static.wixstatic.com/media/cd7168_9eb241be7f554798a0bcec81b234ede0~mv2.webp/v1/fill/w_254`
- https://www.akashayogaacademy.com/300-hour-online-sample-classes — `https://static.wixstatic.com/media/cd7168_74f5ff6294bf4bcbaaf5e4280bb05d7a~mv2.jpg/v1/fill/w_1920 | https://static.wixstatic.com/media/c15a18_fb3356707a75480da337981ce695cfff~mv2.png/v1/fill/w_1920 | https://static.wixstatic.com/media/c15a18_114283012abd4b44a0d5c2ecb3df1204~mv2.png/v1/fit/w_310`
- https://www.akashayogaacademy.com/300h-ytt — `https://static.wixstatic.com/media/cd7168_44c4bbbdd68b48e88b61494a8e8c2d6ff000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_44c4bbbdd68b48e88b61494a8e8c2d6ff000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_44c4bbbdd68b48e88b61494a8e8c2d6f/720p/mp4/file.mp4`
- https://www.akashayogaacademy.com/80-hr-online-ytt-hatha-pranayama-experience-classes — `https://static.wixstatic.com/media/cd7168_74f5ff6294bf4bcbaaf5e4280bb05d7a~mv2.jpg/v1/fill/w_1920 | https://static.wixstatic.com/media/c15a18_fb3356707a75480da337981ce695cfff~mv2.png/v1/fill/w_1920 | https://static.wixstatic.com/media/cd7168_bc603063632f4f1d8bb21b17b922cb81~mv2.png/v1/fit/w_310`
- https://www.akashayogaacademy.com/80-hour-meditation-sample-classes — `https://static.wixstatic.com/media/cd7168_0a05ce77a94a4310b9ef008bd9319cbc~mv2.jpg/v1/fill/w_1920 | https://static.wixstatic.com/media/c15a18_fb3356707a75480da337981ce695cfff~mv2.png/v1/fill/w_1920 | https://static.wixstatic.com/media/cd7168_bc603063632f4f1d8bb21b17b922cb81~mv2.png/v1/fit/w_310`
- https://www.akashayogaacademy.com/80-yin-ytt-sample-classes — `https://static.wixstatic.com/media/cd7168_da5bf5e333f84e01bef7bdf236890e9f~mv2.jpg/v1/fill/w_1920 | https://static.wixstatic.com/media/c15a18_fb3356707a75480da337981ce695cfff~mv2.png/v1/fill/w_1920 | https://static.wixstatic.com/media/cd7168_bc603063632f4f1d8bb21b17b922cb81~mv2.png/v1/fit/w_310`
- https://www.akashayogaacademy.com/80h-hatha-pranayama — `https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_ac443cf0083b47ce9eed5df7eb1d58eb/720p/mp4/file.mp4`
- https://www.akashayogaacademy.com/80h-meditation — `https://static.wixstatic.com/media/cd7168_af049207a34b49a2b8cb8373993ab442f000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_af049207a34b49a2b8cb8373993ab442f000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_af049207a34b49a2b8cb8373993ab442/720p/mp4/file.mp4`
- https://www.akashayogaacademy.com/80h-yin — `https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_ac443cf0083b47ce9eed5df7eb1d58eb/720p/mp4/file.mp4`
- https://www.akashayogaacademy.com/about — `https://static.wixstatic.com/media/c15a18_5c73f145ca4842c9a23c2f2d8f6c2080~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_4b730747833c417abf2f2c1578d0221d~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_b4a93de758b642d4aa1c1ef2a426f7f2~mv2.png/v1/fill/w_83`
- https://www.akashayogaacademy.com/contact — `https://static.wixstatic.com/media/c15a18_5c73f145ca4842c9a23c2f2d8f6c2080~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_b4a93de758b642d4aa1c1ef2a426f7f2~mv2.png/v1/fill/w_83 | https://static.wixstatic.com/media/cd7168_e5d73fcd29c14d10acc5ce74a4365513~mv2.png/v1/fill/w_565`
- https://www.akashayogaacademy.com/courses — `https://static.wixstatic.com/media/c15a18_5d357dab7cec43c4879c3f12090081ce~mv2.jpg/v1/fill/w_1200 | https://static.wixstatic.com/media/cd7168_eea3bf63d06a4260b9e04f7bc00a255c~mv2.jpeg/v1/fill/w_900`
- https://www.akashayogaacademy.com/gallery — `https://static.wixstatic.com/media/c15a18_5c73f145ca4842c9a23c2f2d8f6c2080~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_b4a93de758b642d4aa1c1ef2a426f7f2~mv2.png/v1/fill/w_83 | https://static.wixstatic.com/media/c15a18_60f6949116e54a52880cc7fbda386aa5~mv2.jpg/v1/fit/w_480`
- https://www.akashayogaacademy.com/feminine-wisdom — `https://static.wixstatic.com/media/cd7168_da755951681c4df5a4dce2d28aa579cf~mv2.jpg/v1/fill/w_800 | https://static.wixstatic.com/media/cd7168_7b6164b634b94bbe9829759473e99757~mv2.webp/v1/fill/w_232 | https://static.wixstatic.com/media/c15a18_f12cd7a724664c91ba9269f6d94ffe41~mv2.png/v1/fill/w_200`
- https://www.akashayogaacademy.com/location — `https://static.wixstatic.com/media/c15a18_5c73f145ca4842c9a23c2f2d8f6c2080~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_b4a93de758b642d4aa1c1ef2a426f7f2~mv2.png/v1/fill/w_83 | https://static.wixstatic.com/media/c15a18_f2cf56887f0b4803a97358cb5ba40771~mv2.jpg/v1/fill/w_1440`
- https://www.akashayogaacademy.com/promo — `https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_ac443cf0083b47ce9eed5df7eb1d58eb/480p/mp4/file.mp4`
- https://www.akashayogaacademy.com/kundalini-india — `https://static.wixstatic.com/media/cd7168_a9ae728b0a474274b2afdea6122d8f7e~mv2.jpg/v1/fill/w_800 | https://static.wixstatic.com/media/cd7168_7b6164b634b94bbe9829759473e99757~mv2.webp/v1/fill/w_232 | https://static.wixstatic.com/media/c15a18_f12cd7a724664c91ba9269f6d94ffe41~mv2.png/v1/fill/w_200`
- https://www.akashayogaacademy.com/reviews — `https://static.wixstatic.com/media/cd7168_977ee408f17b46a29edd503ef69e6617~mv2.png/v1/fill/w_64`
- https://www.akashayogaacademy.com/team — `https://static.wixstatic.com/media/c15a18_5c73f145ca4842c9a23c2f2d8f6c2080~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/cd7168_d1a720c8783742698ef58d4b45c06cd4~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_b4a93de758b642d4aa1c1ef2a426f7f2~mv2.png/v1/fill/w_106`
- https://www.akashayogaacademy.com/yoga-life-coach — `https://static.wixstatic.com/media/cd7168_ddde6c9718d6411a8701c7729fa8a0d0~mv2.jpg/v1/fill/w_1920 | https://static.wixstatic.com/media/cd7168_9448b8294b484bd5a83a58718a812af2~mv2.png/v1/crop/x_0 | https://static.wixstatic.com/media/cd7168_258e64fb744d4f68936b4804ab32e905~mv2.png/v1/crop/x_401`
- https://www.akashayogaacademy.com/ytt-sampleclasses — `https://static.wixstatic.com/media/cd7168_74f5ff6294bf4bcbaaf5e4280bb05d7a~mv2.jpg/v1/fill/w_1920 | https://static.wixstatic.com/media/c15a18_fb3356707a75480da337981ce695cfff~mv2.png/v1/fill/w_1920 | https://static.wixstatic.com/media/c15a18_2fe4d256425f482ebf6009d35e40088c~mv2.png/v1/fill/w_310`
- https://www.akashayogaacademy.com/testimonials — `https://static.wixstatic.com/media/c15a18_5c73f145ca4842c9a23c2f2d8f6c2080~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_b4a93de758b642d4aa1c1ef2a426f7f2~mv2.png/v1/fill/w_83 | https://static.wixstatic.com/media/c15a18_8fa0b772c88940c48272a4b4bd8b70d1~mv2.png/v1/fill/w_200`
- https://www.akashayogaacademy.com/200h-premium — `https://static.wixstatic.com/media/cd7168_7b6164b634b94bbe9829759473e99757~mv2.webp/v1/fill/w_232 | https://static.wixstatic.com/media/c15a18_f12cd7a724664c91ba9269f6d94ffe41~mv2.png/v1/fill/w_200 | https://static.wixstatic.com/media/cd7168_b1d2922fd0ad4e90afe1be8f1cdc36b8~mv2.webp/v1/fill/w_210`

## AKS-C-007 · [Low] Struck-through price equals the current price
- **Kategori:** Pricing
- **Expected:** No struck-through price when there is no discount
- **Actual:** "US$1490" struck through, then "US$1490"
- **Rekomendasi:** Hide the struck-through price when regular = promo price.

**Terjadi di (5):**
- https://www.akashayogaacademy.com/courses — `US$1490 (struck) US$1490`
- https://www.akashayogaacademy.com/courses — `US$229 (struck) US$229`
- https://www.akashayogaacademy.com/courses — `US$1999 (struck) US$1999`
- https://www.akashayogaacademy.com/feminine-wisdom — `US$229 (struck) US$229`
- https://www.akashayogaacademy.com/kundalini-india — `US$1999 (struck) US$1999`

## AKS-C-008 · [Low] Sales page does not show the struck-through regular price
- **Kategori:** Pricing
- **Expected:** US$600 struck through next to US$399
- **Actual:** Struck-through prices: (none)
- **Rekomendasi:** Show the regular price struck through next to the promo price, as the 300h page and /courses do.

**Langkah reproduksi:**
1. Open /80h-yin

**Terjadi di (3):**
- https://www.akashayogaacademy.com/80h-yin
- https://www.akashayogaacademy.com/80h-meditation
- https://www.akashayogaacademy.com/80h-hatha-pranayama
