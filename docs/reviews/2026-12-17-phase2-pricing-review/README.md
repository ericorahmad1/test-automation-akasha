# Review Harga & Penjualan: December Phase 2 "New Year, New Calling", 17 Desember 2026

| | |
|---|---|
| **Tanggal review** | 17 Des 2026, ±06:00–08:30 UTC (14:00–16:30 WITA) |
| **Acuan** | Pengumuman marketing *December Phase 2 is live: New Year, New Calling* (#marketing-announcement, 16 Des 2026) |
| **Cakupan** | www.akashayogaacademy.com (Next.js, pasca-migrasi): 88 halaman sitemap, 8 halaman jual, 9 checkout ThriveCart |
| **Metode** | Baca HTML semua halaman sitemap · baca tabel harga `promos.json` di bundle JS website · render halaman jual + checkout di Chromium · test otomatis baru `@pricing` |
| **Sifat** | Hanya membaca. Tidak ada form yang diisi, tidak ada tombol Pay / Complete Order yang diklik. Klik hanya pilihan cicilan, "Continue to Checkout", ✕ dan "Leave anyway". Kasus afiliasi diuji lewat cookie `akasha_aff_aid`, bukan link `?a_aid=`, sehingga tidak ada klik afiliasi yang tercatat. |
| **Baseline** | Harga Phase 1 tidak tersimpan di repo maupun di Wayback Machine. Untuk fase berikutnya, baseline = tabel A di bawah + `evidence/pricing-run/`. File snapshot (`scripts/snapshot.mjs`) **belum diambil**: run terakhir dihentikan karena memori laptop hampir habis. |

## Kesimpulan

1. **Phase 2 sudah aktif di website dan ThriveCart.** Tabel harga yang dipakai website (`src/content/promos.json`) sama persis dengan pengumuman. Tabel itu mencatat `saleStartIso 2026-12-16T12:00+08:00` dan `installmentEndIso 2026-12-31T23:59:59+08:00`, lengkap dengan catatan rapat 14 dan 16 Des. Semua harga bayar penuh di halaman jual, menu dan ThriveCart sesuai.
2. **Cicilan Essential (3 × US$119) berjalan sesuai aturan.** Ia punya checkout sendiri (`/checkout?product=essential-plan` → ThriveCart `200hr-ttc-plan`), tanpa kolom kupon, dengan teks "No coupons, no Money Back Guarantee", tertutup untuk pengunjung dari link partner, dan berakhir 31 Des. Halaman `/200h-essential` mulai menampilkan "or 3 × US$119" pada siang hari 17 Des: saat dicek pukul ±14:30 WITA belum ada, pukul ±16:00 WITA sudah ada.
3. **Kupon XMAS50 tidak muncul** di 88 halaman sitemap maupun di 9 checkout.
4. **Ada 2 masalah High:** di Premium dan Kundalini, pengunjung yang memilih cicilan di halaman jual justru dibawa ke checkout yang **hanya menjual bayar penuh** (F1, F2).
5. **Cicilan 300h dan 80h tercantum di pengumuman dan di tabel harga website, tetapi tidak ditawarkan di halaman maupun di ThriveCart** (F3). Perlu dikonfirmasi ke marketing: memang sengaja atau belum dipasang.

---

## A. Harga: pengumuman vs website vs ThriveCart

| Produk | Pengumuman | Halaman jual | Checkout ThriveCart | Status |
|---|---|---|---|---|
| 200h Essential | US$299 (75% dari US$1,190) | US$299, coret US$1,190 | `200hr-ttc` · $299.00 | ✅ |
| 200h Essential, cicilan | 3 × US$119 (US$357) | "or 3 × US$119" (5 tautan) | `200hr-ttc-plan` · 3x $119.00, tanpa kupon | ✅ |
| 200h Premium | US$1,490 atau 6 × US$249 | US$1,490 · "6-Month Plan US$249 per month, US$1,494 total" | `200hr-premium` · **hanya** $1,490.00 | ❌ F1 |
| 300h | US$1,190 atau 3 × US$399 | US$1,190, coret US$1,800 · tanpa cicilan | `300hr` · hanya $1,190.00 | ⚠ F3 |
| 80h Yin | US$399 atau 3 × US$139 | US$399 · tanpa cicilan | `80hr-yin-ytt` · hanya $399.00 | ⚠ F3, F5 |
| 80h Meditation | US$399 atau 3 × US$139 | US$399 · tanpa cicilan | `80hr-meditation` · hanya $399.00 | ⚠ F3, F5 |
| 80h Hatha & Pranayama | US$399 atau 3 × US$139 | US$399 · tanpa cicilan | `80hr-hatha` · hanya $399.00 | ⚠ F3, F5 |
| Kundalini India | US$1,999 atau 3 × US$699 | US$1,999 · "3-Month Plan US$699 per month, US$2,097 total" | `kundalini-india` · **hanya** $1,999.00 | ❌ F2 |
| Feminine Wisdom | US$229 | US$229 | `feminine-wisdom` · $229.00 | ✅ |

Menu navigasi di semua halaman: "Essential (US$299) · Premium (US$1,490)" ✅. Dialog "Before you go" saat checkout ditutup menyebut harga yang sama, misalnya "Leave now and miss US$891 off? … US$299 today" ✅.

## B. Aturan cicilan Essential

| Aturan (pengumuman) | Hasil | Bukti |
|---|---|---|
| Tanpa kupon | ✅ ThriveCart `200hr-ttc-plan` tidak menampilkan "Have a coupon code?". Bayar penuh menampilkannya. | test `essential: payment plan …` |
| Tanpa 14-Day Money Back Guarantee | ✅ Pilihan di checkout: "No coupons, no Money Back Guarantee", plus catatan "coupon codes and the 14-Day Money Back Guarantee are not available. They apply to pay in full only." | idem |
| Tidak tersedia lewat link afiliasi | ✅ Dengan cookie afiliasi, `/checkout?product=essential-plan` menampilkan "Pay in Full Through Your Partner Link" dan tidak ada checkout cicilan | idem |
| Penawaran ditutup 31 Des | ✅ di kode: `installmentEndIso 2026-12-31T23:59:59+08:00` → "The Payment Plan Has Ended". Baru bisa diverifikasi langsung setelah 31 Des. | `promos.json` |
| XMAS50 hanya lewat email | ✅ Tidak ada di halaman mana pun, tidak terpasang otomatis di checkout | page-health + `@pricing` |

## C. Temuan

| ID | Severity | Temuan | Halaman |
|---|---|---|---|
| F1 | **High** | Premium: memilih "6-Month Plan" lalu "Continue to Checkout" membuka `/checkout?product=premium`, dan ThriveCart di sana hanya menjual **Pay in full $1,490**. Pilihan cicilan hilang, sehingga pembeli yang ingin mencicil tidak bisa melakukannya. | `/200h-premium` |
| F2 | **High** | Kundalini: sama seperti F1. "3-Month Plan" berakhir di ThriveCart yang hanya menjual $1,999. | `/kundalini-india` |
| F3 | Medium | Cicilan 300h (3 × US$399) dan 80h (3 × US$139) ada di pengumuman dan di `promos.json`, tetapi tidak ditawarkan di halaman jual maupun di ThriveCart. | `/300h-ytt`, `/80h-yin`, `/80h-meditation`, `/80h-hatha-pranayama` |
| F4 | Low | Harga coret sama dengan harga sekarang: "~~US$1,490~~ US$1,490" (Premium), "~~US$1,999~~ US$1,999" (Kundalini), "~~US$229~~ US$229" (Feminine). Terlihat seperti diskon padahal bukan. | `/courses`, `/kundalini-india`, `/feminine-wisdom` |
| F5 | Low | Halaman 80h tidak mencoret harga reguler di samping US$399 (hanya "Regular Tuition US$600" sebagai teks biasa), padahal 300h dan `/courses` mencoretnya. | 3 halaman 80h |
| F6 | Info | Checkout Essential punya order bump "80hr Yin Yoga Teacher Training: Save $200! … just $199 (Regularly $399)" yang tidak ada di pengumuman. Mohon dikonfirmasi bahwa ini memang disengaja. | ThriveCart `200hr-ttc` |
| F7 | Info | Halaman `/200h-essential` menulis "14-Day Money Back Guarantee" di banyak tempat tanpa catatan "hanya untuk bayar penuh". Catatan itu baru muncul di checkout. *Cek ulang ±17:25 WITA: kotak harga sudah memuat catatan itu, tetapi FAQ dan seksi guarantee belum.* | `/200h-essential` |
| F8 | Medium (perlu konfirmasi) | Nama kampanye di website dan `promoName` di `promos.json` masih "Christmas, New Beginnings" (homepage, `/promo` termasuk judul SEO, badge Essential/300h/80h), sedangkan pengumuman menyebut Phase 2 "New Year, New Calling". | `/`, `/promo`, `/200h-essential`, `/300h-ytt`, `/80h-*` |

**Catatan sesi hari ini** (kronologi, perubahan suite, yang belum selesai): [`CATATAN-SESI.md`](CATATAN-SESI.md).

**Bug report lengkap** (langkah reproduksi, expected/actual, dampak, penyebab, saran): [`BUG-REPORTS.md`](BUG-REPORTS.md). Pemetaan: F1→BUG-01, F2→BUG-02, F3→BUG-03, F8→BUG-04, F4→BUG-05, F5→BUG-06, F7→BUG-07, F6→BUG-08.

Screenshot F1/F2 dan F3: [`evidence/pricing-run/screenshots/`](evidence/pricing-run/screenshots/). Laporan lengkap run `@pricing`: [`evidence/pricing-run/findings-report.md`](evidence/pricing-run/findings-report.md).

Sudah ada sebelumnya (laporan 8 Des), tidak terkait Phase 2: `/promo` "ENROLL NOW" → `/checkout` tanpa `?product=` (jatuh ke 200hr), dan `?product=` yang salah diam-diam menjual 200hr.

## D. Rekomendasi

1. **F1/F2 (sebelum iklan cicilan berjalan):** buat produk cicilan di ThriveCart (atau pricing option) untuk Premium (6 × $249) dan Kundalini (3 × $699). Arahkan "Continue to Checkout" untuk pilihan cicilan ke checkout tersebut, dengan pola yang sama seperti Essential (`?product=premium-plan`). Sampai itu siap, sembunyikan pilihan cicilan di halaman.
2. **F3:** konfirmasi ke marketing apakah cicilan 300h/80h memang dijual. Jika ya, pasang seperti poin 1. Jika tidak, hapus dari pengumuman dan dari `installmentPrice` di `promos.json`.
3. **F4/F5:** sembunyikan harga coret bila `regularPrice = promoPrice`, dan tampilkan harga coret US$600 di halaman 80h agar konsisten.
4. **Setelah 31 Des:** jalankan `npm run test:checkout` dan pastikan `essential-plan` menampilkan "The Payment Plan Has Ended", lalu perbarui `COURSE_PRICING`/`PRICING_PHASE` untuk fase berikutnya.

## E. Perubahan di test suite

| Apa | Di mana |
|---|---|
| Tabel harga per fase + aturan | `sites/course/config.ts`: `PRICING_PHASE`, `COURSE_PRICING`, `EMAIL_ONLY_COUPONS`, `AFFILIATE_COOKIE`; `essential-plan` di `COURSE_CHECKOUT_PRODUCTS` (berlaku sampai 31 Des) |
| Test baru `@pricing` (24 test) | `sites/course/tests/pricing.spec.ts`, `npm run test:pricing` |
| Cek XMAS50 di semua halaman sitemap | opsi `emailOnlyCoupons` di `core/suites/page-health.ts` |
| Dialog "Before you go" saat Close checkout | `CourseCheckoutPage.close()` (klik "Leave anyway"); test click-through lama sempat gagal karena dialog baru ini |
| Jenis temuan baru (kategori *Pricing*) | `core/findings/issues.ts` |

## F. Status run

| Run | Hasil |
|---|---|
| `@pricing` (24 test, 17 Des ±15:55 WITA) | 18 lulus · 6 gagal: semuanya temuan F1, F2, F3 di atas. Bukti di `evidence/pricing-run/` |
| Regresi `@pricing` + `@checkout` + 4 page-health (17 Des ±16:15 WITA) | **Dihentikan** setelah 41 test karena memori laptop hampir habis: 34 lulus, 7 gagal. Yang gagal hanya temuan yang sudah diketahui (F1, F3, `/promo` tanpa `?product=`, fallback produk tidak dikenal). Click-through lama + "Leave anyway" sudah lulus. |
| **Full run course** (402 test, 2 worker, 17 Des ±20:55–21:25 WITA) | **382 lulus · 20 gagal · 1 flaky** (checkout `200h-premium`: form ThriveCart lambat, lulus di retry). Tanpa pembayaran: tidak ada ketikan dan tidak ada klik di dalam form ThriveCart. Yang gagal: 6 = F1/F2/F3; 3 = masalah lama 8 Des (`/` dan `/promo` CTA tanpa `?product=`, produk tidak dikenal); **11 = redirect URL Wix lama berubah sejak 8 Des** (lihat di bawah). Laporan: `sites/course/reports/findings-report.md` |

**Redirect URL Wix lama yang berubah sejak 8 Des** (bukan bagian Phase 2; perlu konfirmasi web team sebelum tabel `legacy-wix-redirects.json` diperbarui):

| URL lama | Dulu → | Sekarang |
|---|---|---|
| `/300-hour-online-sample-classes`, `/80-hour-meditation-sample-classes`, `/80-hr-online-ytt-hatha-pranayama-experience-classes`, `/80-yin-ytt-sample-classes` | halaman kursus | halaman sendiri (200, baru di sitemap) |
| `/ytt-meet-the-teachers` | `/200h-essential` | `/team` |
| `/ytt-testimonials` | `/200h-essential` | `/testimonials` |
| `/ytt-dowload-brochure` | `/200h-essential` | `/brochure-200hr-ttc.pdf` |
| `/design-your-schedule`, `/design-your-schedule-ytt`, `/design-your-schedule-download`, `/download-your-schedule` | `/courses` atau `/` | **`v1.akashayogaacademy.com/…`** (halaman Wix lama: form "Book a Call" / jadwal) |

Perubahan lain sejak 8 Des: halaman yang masih memuat aset `wixstatic.com` turun dari 84 menjadi 23; error JS ThriveCart *"reading 'product'"* tidak muncul lagi.

## G. Cara mengulang

```bash
npm run test:pricing                                   # ±5 menit, tidak membayar
node docs/reviews/2026-12-17-phase2-pricing-review/scripts/snapshot.mjs . snapshot-baru.json \
     docs/reviews/2026-12-17-phase2-pricing-review/evidence/pricing-snapshot-2026-12-17.json   # cetak perubahan sejak baseline
```
