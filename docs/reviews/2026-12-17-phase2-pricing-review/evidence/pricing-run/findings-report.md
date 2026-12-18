# Laporan Temuan QA — www.akashayogaacademy.com (Next.js, migrated from Wix)
- **Tanggal run:** 2026-12-17 08:03 UTC
- **Cakupan:** www.akashayogaacademy.com (Next.js, migrated from Wix) (semua halaman sitemap, flow checkout, navigasi)
- **Test:** 24 total · 18 lulus · 6 gagal · 0 skip
- **Temuan:** Critical: 0 · High: 1 · Medium: 1 · Low: 2 · Info: 0
| ID | Severity | Kategori | Temuan | Halaman terdampak |
|---|---|---|---|---|
| AKS-C-001 | High | Pricing | Payment plan chosen on the sales page is not offered at checkout | 2 |
| AKS-C-002 | Medium | Pricing | Announced payment plan is not offered on the site | 8 |
| AKS-C-003 | Low | Pricing | Struck-through price equals the current price | 3 |
| AKS-C-004 | Low | Pricing | Sales page does not show the struck-through regular price | 3 |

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

## AKS-C-002 · [Medium] Announced payment plan is not offered on the site
- **Kategori:** Pricing
- **Expected:** 3-Month Plan, US$399 per month
- **Actual:** No plan option on the sales page
- **Rekomendasi:** Add the plan to the sales page and ThriveCart, or confirm with marketing that it is not offered.

**Langkah reproduksi:**
1. Open /300h-ytt

![screenshot](screenshots/AKS-C-002.png)

**Terjadi di (8):**
- https://www.akashayogaacademy.com/300h-ytt
- https://www.akashayogaacademy.com/checkout?product=300h-ytt
- https://www.akashayogaacademy.com/80h-yin
- https://www.akashayogaacademy.com/checkout?product=80h-yin
- https://www.akashayogaacademy.com/80h-meditation
- https://www.akashayogaacademy.com/checkout?product=80h-meditation
- https://www.akashayogaacademy.com/80h-hatha-pranayama
- https://www.akashayogaacademy.com/checkout?product=80h-hatha-pranayama

## AKS-C-003 · [Low] Struck-through price equals the current price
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

## AKS-C-004 · [Low] Sales page does not show the struck-through regular price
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
