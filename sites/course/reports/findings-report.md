# Laporan Temuan QA — www.akashayogaacademy.com (Next.js, migrated from Wix)
- **Tanggal run:** 2026-12-08 04:58 UTC
- **Cakupan:** www.akashayogaacademy.com (Next.js, migrated from Wix) (semua halaman sitemap, flow checkout, navigasi)
- **Test:** 373 total · 370 lulus · 3 gagal · 0 skip
- **Temuan:** Critical: 0 · High: 0 · Medium: 2 · Low: 1 · Info: 10
| ID | Severity | Kategori | Temuan | Halaman terdampak |
|---|---|---|---|---|
| AKS-C-001 | Medium | Checkout | Checkout CTA has no product parameter (falls back to 200hr checkout) | 2 |
| AKS-C-002 | Medium | Checkout | Invalid/missing product silently falls back to the 200hr checkout | 1 |
| AKS-C-003 | Low | Migration | Page still loads images/videos from the old Wix CDN | 84 |
| AKS-C-004 | Info | JavaScript error | Uncaught JS error (third-party) on checkout: Cannot read properties of undefined (reading 'product') | 10 |
| AKS-C-005 | Info | Console error | Console error: [Report Only] Refused to load the script 'https://editor-cdn.thrivecart.com/…' because it violates the following Content Security Policy directive: "script-src  | 3 |
| AKS-C-006 | Info | Console error | Console error: [Report Only] Refused to load the script 'https://cdn.convertri.com/…' because it violates the following Content Security Policy directive: "script-src 'self' ' | 3 |
| AKS-C-007 | Info | Console error | Console error: [Report Only] Refused to load the font 'https://cdn.convertri.com/…' because it violates the following Content Security Policy directive: "font-src 'self' https | 3 |
| AKS-C-008 | Info | Console error | Console error: [Report Only] Refused to load the stylesheet 'https://fonts.googleapis.com/…' because it violates the following Content Security Policy directive: "style-src 's | 3 |
| AKS-C-009 | Info | Console error | Console error: [Report Only] Refused to evaluate a string as JavaScript because 'unsafe-eval' is not an allowed source of script in the following Content Security Policy direc | 3 |
| AKS-C-010 | Info | JavaScript error | Uncaught JS error (third-party): Cannot read properties of undefined (reading 'product') | 2 |
| AKS-C-011 | Info | Console error | Console error: [Report Only] Refused to connect to 'https://pagead2.googlesyndication.com/…' because it violates the following Content Security Policy directive: "connect-src  | 2 |
| AKS-C-012 | Info | Console error | Console error: [Report Only] Refused to load the script 'https://googleads.g.doubleclick.net/…' because it violates the following Content Security Policy directive: "script-sr | 1 |
| AKS-C-013 | Info | Console error | Console error: [Report Only] Refused to connect to 'https://7s-….ecs.us-west-1.on.aws/…' because it violates the following Content Security Policy directive: "connect-src 'sel | 1 |

## AKS-C-001 · [Medium] Checkout CTA has no product parameter (falls back to 200hr checkout)
- **Kategori:** Checkout
- **Expected:** /checkout?product=<product>
- **Actual:** /checkout
- **Rekomendasi:** Add the intended ?product= value so the right course is sold.

![screenshot](screenshots/AKS-C-001.png)

**Terjadi di (2):**
- https://www.akashayogaacademy.com/ — `"ENROLL NOW" → /checkout`
- https://www.akashayogaacademy.com/promo — `"ENROLL NOW" → /checkout`

## AKS-C-002 · [Medium] Invalid/missing product silently falls back to the 200hr checkout
- **Kategori:** Checkout
- **Expected:** Error message or redirect to /courses
- **Actual:** Shows payable checkout: https://akashayogaacademy.thrivecart.com/200hr-ttc/
- **Rekomendasi:** Validate ?product= and show "course not found" (or redirect) instead of defaulting to 200hr: a typo in a CTA/ads link would sell the wrong course.

**Langkah reproduksi:**
1. Open /checkout?product=this-product-does-not-exist

![screenshot](screenshots/AKS-C-002.png)

**Terjadi di (1):**
- https://www.akashayogaacademy.com/checkout?product=this-product-does-not-exist

## AKS-C-003 · [Low] Page still loads images/videos from the old Wix CDN
- **Kategori:** Migration
- **Expected:** All media served from the new site (or its own CDN)
- **Actual:** 47 file(s) from static.wixstatic.com
- **Rekomendasi:** Move the media off static.wixstatic.com before the Wix plan is cancelled, or these images/videos disappear.

**Terjadi di (84):**
- https://www.akashayogaacademy.com/200h-essential — `https://static.wixstatic.com/media/cd7168_977ee408f17b46a29edd503ef69e6617~mv2.png/v1/fill/w_200 | https://static.wixstatic.com/media/cd7168_24994c4ef3af4e9585efa50e9c37c8eb~mv2.png/v1/fill/w_180 | https://static.wixstatic.com/media/cd7168_9eb241be7f554798a0bcec81b234ede0~mv2.webp/v1/fill/w_254`
- https://www.akashayogaacademy.com/ — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/200-hour-course-access-extension — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/300-hour-support-extension-program — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/200h-premium — `https://static.wixstatic.com/media/cd7168_7b6164b634b94bbe9829759473e99757~mv2.webp/v1/fill/w_232 | https://static.wixstatic.com/media/c15a18_f12cd7a724664c91ba9269f6d94ffe41~mv2.png/v1/fill/w_200 | https://static.wixstatic.com/media/cd7168_b1d2922fd0ad4e90afe1be8f1cdc36b8~mv2.webp/v1/fill/w_210`
- https://www.akashayogaacademy.com/300h-ytt — `https://static.wixstatic.com/media/cd7168_44c4bbbdd68b48e88b61494a8e8c2d6ff000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_44c4bbbdd68b48e88b61494a8e8c2d6ff000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_44c4bbbdd68b48e88b61494a8e8c2d6f/720p/mp4/file.mp4`
- https://www.akashayogaacademy.com/80h-hatha-pranayama — `https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_ac443cf0083b47ce9eed5df7eb1d58eb/720p/mp4/file.mp4`
- https://www.akashayogaacademy.com/300-hr-online-current-students-payment-plan — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/80h-yin — `https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_ac443cf0083b47ce9eed5df7eb1d58ebf000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_ac443cf0083b47ce9eed5df7eb1d58eb/720p/mp4/file.mp4`
- https://www.akashayogaacademy.com/ambassador-program — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/80h-meditation — `https://static.wixstatic.com/media/cd7168_af049207a34b49a2b8cb8373993ab442f000.jpg/v1/fill/w_828 | https://static.wixstatic.com/media/cd7168_af049207a34b49a2b8cb8373993ab442f000.jpg/v1/fill/w_1920 | https://video.wixstatic.com/video/cd7168_af049207a34b49a2b8cb8373993ab442/720p/mp4/file.mp4`
- https://www.akashayogaacademy.com/asana/bow-pose-dhanurasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/boat-pose-navasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/about — `https://static.wixstatic.com/media/c15a18_5c73f145ca4842c9a23c2f2d8f6c2080~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_4b730747833c417abf2f2c1578d0221d~mv2.jpg/v1/fill/w_1440 | https://static.wixstatic.com/media/c15a18_b4a93de758b642d4aa1c1ef2a426f7f2~mv2.png/v1/fill/w_83`
- https://www.akashayogaacademy.com/asana/chair-pose-utkatasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/bridge-pose-setubandhasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/cat-pose-marjariasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/child-pose-balasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/cobra-pose-bhujangasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/eagle-pose-garudasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/corpse-pose-shavasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/diamond-pose-vajrasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/extended-side-angle-pose-utthita-parsvakonasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- https://www.akashayogaacademy.com/asana/fish-pose-matsyasana — `https://static.wixstatic.com/media/c15a18_16e6f60ed35f4e3fa50fc7552ddca6be~mv2.png/v1/crop/x_0`
- …dan 59 lainnya (lihat findings.json)
