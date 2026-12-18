# Catatan Sesi 17 Desember 2026

Ringkasan semua yang dikerjakan hari ini, untuk melanjutkan besok. Detail temuan ada di [README.md](README.md), bug report di [BUG-REPORTS.md](BUG-REPORTS.md).

## 1. Tujuan

1. Memeriksa website pasca-migrasi terhadap pengumuman marketing *December Phase 2 "New Year, New Calling"* (16 Des 2026): harga, cicilan, aturan kupon/MBG/afiliasi, kupon XMAS50 khusus email.
2. Mengonfirmasi bahwa perubahan harga Phase 2 memang sudah live.
3. Menjalankan sesi testing penuh **tanpa menjalankan pembayaran**.

## 2. Kronologi (WITA)

| Waktu | Kegiatan |
|---|---|
| Pagi | CLAUDE.md diperbarui: daftar perintah setelah migrasi, tag `@pricing`, aturan harga per fase. |
| ±14:00–16:30 | Review harga.<br>• Website dan ThriveCart dibaca (curl + Chromium headless), dan tabel harga `promos.json` dibaca dari bundle JS.<br>• Test `@pricing` dibuat dan dijalankan: 18 lulus, 6 gagal. |
| ±14:30 → 16:00 | Halaman `/200h-essential` mulai menampilkan cicilan "or 3 × US$119". Pukul ±14:30 belum ada, pukul ±16:00 sudah ada. |
| ±16:15 | Run regresi dihentikan setelah 41 test karena memori laptop hampir habis. Proses yang tertinggal dihentikan dan lock dihapus. |
| ±17:00–17:30 | Cek ulang di situs live dan penyusunan bug report.<br>• Temuan baru: nama kampanye masih "Christmas, New Beginnings".<br>• BUG-07 ternyata sudah diperbaiki sebagian. |
| ±20:30 | Test checkout ternyata mengklik tombol **PayPal** (selector `/pay/i`). Test diubah supaya tidak mengklik apa pun di dalam form ThriveCart. |
| ±20:55–21:25 | **Full run course** (402 test, 2 worker): 382 lulus, 20 gagal, 1 flaky. |

## 3. Hasil utama

**Phase 2 sudah live.**
- `promos.json` di website sama persis dengan pengumuman: `saleStartIso 2026-12-16T12:00+08:00`, cicilan Essential berakhir 31 Des 23:59 WITA.
- Semua harga bayar penuh di 8 produk sesuai pengumuman, di halaman jual, menu, `/courses` dan ThriveCart.
- **Baseline "sebelum" tidak tersedia.** Harga Phase 1 tidak tersimpan di repo maupun di Wayback Machine. Data hari ini menjadi baseline fase berikutnya.

**Bug (detail di BUG-REPORTS.md)**

| ID | Severity | Ringkas |
|---|---|---|
| BUG-01 | High | Premium: "6-Month Plan" berakhir di checkout bayar penuh US$1,490 |
| BUG-02 | High | Kundalini: "3-Month Plan" berakhir di checkout bayar penuh US$1,999 |
| BUG-03 | Medium | Cicilan 300h (3×US$399) dan 80h (3×US$139) diumumkan, tetapi tidak dijual |
| BUG-04 | Medium | Nama kampanye di website "Christmas, New Beginnings", bukan "New Year, New Calling" |
| BUG-05 | Low | Harga coret = harga sekarang (Premium, Kundalini, Feminine) |
| BUG-06 | Low | Halaman 80h tidak mencoret US$600 |
| BUG-07 | Info | Teks MBG di halaman Essential tanpa "hanya bayar penuh" (kotak harga sudah diperbaiki, FAQ belum) |
| BUG-08 | Info | Order bump 80h Yin US$199 di checkout Essential, tidak ada di pengumuman |

**Full run (laporan di `sites/course/reports/`)**

20 test gagal:
- **6** dari BUG-01 s/d BUG-03;
- **3** masalah lama dari 8 Des: CTA `/` dan `/promo` tanpa `?product=`, dan produk tidak dikenal jatuh ke 200hr;
- **11** redirect URL Wix lama yang berubah sejak 8 Des (tabel lengkap di README bagian F):
  - 4 halaman *sample classes* sekarang punya halaman sendiri;
  - 3 redirect diarahkan ke tujuan yang lebih tepat (`/team`, `/testimonials`, PDF brosur);
  - **4 URL "design/download your schedule" diarahkan ke situs Wix lama `v1.akashayogaacademy.com`.**

**Membaik sejak 8 Des**
- Halaman yang memuat aset `wixstatic.com` turun dari 84 menjadi 23.
- Error JS ThriveCart "reading 'product'" hilang.

## 4. Perubahan di test suite

| Perubahan | File |
|---|---|
| Tabel harga per fase (`PRICING_PHASE`, `COURSE_PRICING`), `EMAIL_ONLY_COUPONS`, `AFFILIATE_COOKIE`, produk `essential-plan` (berlaku sampai 31 Des) | `sites/course/config.ts` |
| Link cicilan Essential diizinkan di `/200h-essential` dan `/200h-premium` (kartu perbandingan) | `COURSE_PAGE_ALSO_SELLS` |
| Test baru `@pricing` (24 test) dan perintah `npm run test:pricing` | `sites/course/tests/pricing.spec.ts`, `package.json` |
| Cek XMAS50 di semua halaman sitemap | `core/suites/page-health.ts` (opsi `emailOnlyCoupons`) |
| Jenis temuan kategori *Pricing* (8 entri) | `core/findings/issues.ts` |
| Helper pencocokan harga `usdPattern()` | `core/utils/text.ts` |
| Dialog baru "Before you go / Leave anyway" saat checkout ditutup | `CourseCheckoutPage.close()` |
| **Checkout tidak lagi mengklik tombol apa pun di form ThriveCart.**<br>• `payButton` diganti `completeOrderButton`; tombol ini hanya dicek tampil.<br>• Issue `payNoValidation` dihapus. | `course-checkout-page.ts`, `checkout.spec.ts` |
| Docs: CLAUDE.md, README, README course, TESTING-CHECKLIST (1.1.7 ✅ course, 1.4.3 course n/a), ADDING-TESTS | |

**Aturan keamanan sekarang**
- **Test course tidak mengetik apa pun dan tidak mengklik tombol di dalam iframe ThriveCart**, termasuk Complete Order, PayPal dan kartu.
- Klik yang dilakukan hanya: Enroll, pilihan cicilan, Continue to Checkout, ✕ dan "Leave anyway".
- Kasus afiliasi diuji lewat cookie `akasha_aff_aid`, tanpa link `?a_aid=`, supaya tidak ada klik afiliasi yang tercatat.

## 5. Yang belum selesai (lanjut besok)

1. **Konfirmasi ke marketing:**
   - BUG-03: apakah cicilan 300h dan 80h memang dijual?
   - BUG-04: nama kampanye.
   - BUG-08: order bump US$199.
2. **Konfirmasi ke web team:**
   - perbaikan BUG-01/02;
   - 11 redirect yang berubah. Jika disengaja, perbarui `sites/course/data/legacy-wix-redirects.json` lalu jalankan `npm run test:migration -- --merge`. Perhatian khusus untuk 4 URL yang diarahkan ke `v1.akashayogaacademy.com`.
3. **Snapshot baseline harga belum diambil.** Jalankan `node docs/reviews/2026-12-17-phase2-pricing-review/scripts/snapshot.mjs . <out.json>`.
4. **Bug report belum dikirim.** Bisa dibuat versi halaman/link untuk tim web dan marketing jika diperlukan.
5. **Setelah web team memperbaiki:** jalankan ulang `npm run test:pricing` (±5 menit).
6. **Setelah 31 Des:**
   - pastikan `essential-plan` menampilkan "The Payment Plan Has Ended";
   - perbarui `COURSE_PRICING`/`PRICING_PHASE` untuk fase berikutnya. Sampai itu dilakukan, `@pricing` otomatis di-skip.
7. **Lainnya:**
   - Branch `qa/post-migration-2026-12-08` belum di-merge ke `main`.
   - Memori laptop terbatas: pakai `WORKERS=2` untuk full run.

## 6. Cara melanjutkan

```bash
git checkout qa/post-migration-2026-12-08
npm run check
npm run test:pricing                         # cek ulang harga & cicilan (tanpa pembayaran)
$env:WORKERS=2; npm test                     # full run (PowerShell), ±30 menit
```
