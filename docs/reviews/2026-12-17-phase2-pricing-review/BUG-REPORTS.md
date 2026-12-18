# Bug Report: Harga & Cicilan Phase 2 "New Year, New Calling"

Acuan: pengumuman marketing *December Phase 2 is live* (#marketing-announcement, 16 Des 2026). Ringkasan review dan tabel harga lengkap: [README.md](README.md).

| | |
|---|---|
| **Lingkungan** | Production, www.akashayogaacademy.com (Next.js) + akashayogaacademy.thrivecart.com · Chrome/Chromium desktop |
| **Ditemukan** | 17 Des 2026 ±14:00–16:30 WITA (run `@pricing`) |
| **Dicek ulang** | 17 Des 2026 ±17:25 WITA: semua bug di bawah **masih terjadi**, kecuali BUG-07 yang sebagian sudah diperbaiki |
| **Cara uji** | Hanya membaca. Tidak ada form yang diisi, tidak ada tombol *Complete Order* yang diklik |

## Ringkasan

| ID | Severity | Judul | Dampak ke sales | Butuh |
|---|---|---|---|---|
| BUG-01 | **High** | Premium: pilihan "6-Month Plan" berakhir di checkout yang hanya menjual bayar penuh US$1,490 | Pembeli cicilan tidak bisa membeli | Perbaikan web + ThriveCart |
| BUG-02 | **High** | Kundalini India: pilihan "3-Month Plan" berakhir di checkout yang hanya menjual bayar penuh US$1,999 | Sama dengan BUG-01 | Perbaikan web + ThriveCart |
| BUG-03 | Medium | Cicilan 300h (3 × US$399) dan 80h (3 × US$139) diumumkan, tetapi tidak dijual di mana pun | Penawaran yang diumumkan tidak tersedia | Keputusan marketing |
| BUG-04 | Medium | Nama kampanye di website masih "Christmas, New Beginnings", bukan "New Year, New Calling" | Pesan tidak sama dengan email/iklan Phase 2 | Konfirmasi marketing |
| BUG-05 | Low | Harga coret sama dengan harga sekarang ("~~US$1,490~~ US$1,490") | Terlihat seperti diskon palsu | Perbaikan web |
| BUG-06 | Low | Halaman 80h tidak mencoret harga reguler US$600 | Diskon 33% tidak terlihat | Perbaikan web |
| BUG-07 | Info | Halaman Essential menyebut "14-Day Money Back Guarantee" tanpa catatan "hanya bayar penuh" (sebagian sudah diperbaiki) | Risiko klaim refund dari pembeli cicilan | Perbaikan copy |
| BUG-08 | Info | Order bump di checkout Essential menjual 80h Yin US$199, padahal harga yang diumumkan US$399 | Harga di luar pengumuman | Konfirmasi marketing |

---

## BUG-01 · [High] Premium: pilihan "6-Month Plan" berakhir di checkout yang hanya menjual bayar penuh

**Halaman:** https://www.akashayogaacademy.com/200h-premium → `/checkout?product=premium` → ThriveCart `200hr-premium`

**Langkah reproduksi**
1. Buka `/200h-premium` dan scroll ke kotak "Reserve your seat".
2. Pilih **"6-Month Plan · US$249 per month, US$1,494 total"**.
3. Klik **"Continue to Checkout"**.
4. Lihat bagian *Payment information* di checkout.

**Expected** (sesuai pengumuman "200h Premium: US$1,490, or 6 × US$249")
Checkout menawarkan cicilan 6 × US$249 (atau 6x $249.00), seperti checkout cicilan Essential (`200hr-ttc-plan` → "3x $119.00").

**Actual**
- URL checkout sama persis dengan pilihan bayar penuh: `/checkout?product=premium`.
- ThriveCart hanya menampilkan: *"Programs · Pay in full $1490.00 · One-time payment ($1490.00) · Selected … Total $1,490.00 · Have a coupon code?"*
- Tidak ada pilihan cicilan, dan pembeli tidak diberi tahu bahwa pilihannya hilang.

**Dampak**
- Pembeli yang hanya sanggup mencicil US$249/bulan bertemu tagihan US$1,490 dan kemungkinan besar meninggalkan checkout.
- Pembeli yang kurang teliti bisa membayar penuh tanpa sengaja, lalu meminta refund atau komplain.
- Iklan atau email yang menyebut "6 × US$249" mengarah ke penawaran yang tidak bisa dibeli.

**Kemungkinan penyebab**
- Tabel harga website (`src/content/promos.json`, entri `premium`) sudah berisi `installmentPrice: 249, installmentCount: 6`, sehingga halaman menampilkan pilihan cicilan.
- Tombol "Continue to Checkout" selalu mengarah ke `?product=premium`, apa pun pilihannya.
- Produk ThriveCart `200hr-premium` hanya punya satu pricing option (pay in full). Produk cicilan terpisah belum ada (`200hr-premium-plan` → 404).

**Saran perbaikan**
1. Buat produk cicilan di ThriveCart (6 × $249), dengan pola yang sama seperti Essential (`200hr-ttc-plan`).
2. Daftarkan `premium-plan` di checkout website, lalu arahkan pilihan "6-Month Plan" ke `/checkout?product=premium-plan`.
3. Terapkan aturan yang sama seperti Essential jika memang berlaku untuk Premium: tanpa kupon, dan blokir untuk pengunjung dari link afiliasi. Ini perlu dikonfirmasi ke marketing.
4. **Sampai produk itu siap**, sembunyikan pilihan "6-Month Plan" di halaman.

**Bukti**
- `evidence/pricing-run/findings-report.md` (AKS-C-001)
- `evidence/pricing-run/screenshots/AKS-C-001.png`

**Verifikasi setelah perbaikan:** `npm run test:pricing -- --grep "premium: payment plan"` (test *"premium: payment plan … reaches the checkout"*).

---

## BUG-02 · [High] Kundalini India: pilihan "3-Month Plan" berakhir di checkout yang hanya menjual bayar penuh

**Halaman:** https://www.akashayogaacademy.com/kundalini-india → `/checkout?product=kundalini-india` → ThriveCart `kundalini-india`

**Langkah reproduksi**
1. Buka `/kundalini-india` dan scroll ke "Reserve your seat".
2. Pilih **"3-Month Plan · US$699 per month, US$2,097 total"**.
3. Klik **"Continue to Checkout"**.

**Expected** (pengumuman: "Kundalini India: US$1,999, or 3 × US$699")
Checkout menawarkan 3 × US$699.

**Actual**
ThriveCart hanya menampilkan *"Pay in full · Preferred option · $1999.00 · One-time payment (US$1,999) … Total $1,999.00"*. Produk `kundalini-india-plan` tidak ada (404).

**Dampak, penyebab dan saran:** sama dengan BUG-01. Nilai per transaksinya lebih besar (US$1,999), jadi risiko kehilangan pembeli juga lebih besar.

**Bukti:** AKS-C-001 di `evidence/pricing-run/findings-report.md`, URL kedua.

**Verifikasi:** `npm run test:pricing -- --grep "kundalini-india: payment plan"`.

---

## BUG-03 · [Medium] Cicilan 300h dan 80h diumumkan, tetapi tidak dijual di mana pun

**Halaman:**

| Produk | Diumumkan | Halaman jual | ThriveCart |
|---|---|---|---|
| 300h | 3 × US$399 | `/300h-ytt`: hanya "Starting From Just US$1,190" | `300hr`: hanya Pay in full $1,190.00 |
| 80h Yin | 3 × US$139 | `/80h-yin`: hanya US$399 | `80hr-yin-ytt`: hanya Pay in full $399.00 |
| 80h Meditation | 3 × US$139 | `/80h-meditation`: hanya US$399 | `80hr-meditation`: hanya Pay in full $399.00 |
| 80h Hatha & Pranayama | 3 × US$139 | `/80h-hatha-pranayama`: hanya US$399 | `80hr-hatha`: hanya Pay in full $399.00 |

**Langkah reproduksi:** buka salah satu halaman di atas, lalu cari pilihan cicilan atau "monthly". Lanjutkan ke "Enroll Now" untuk membuka checkout.

**Expected:** pilihan cicilan tersedia di halaman dan di checkout, seperti yang tertulis di pengumuman.

**Actual**
- Tidak ada pilihan cicilan di halaman maupun di ThriveCart.
- Tabel harga website **sudah** berisi `installmentPrice` 399 (300h) dan 139 (80h), tetapi halaman-halaman ini tidak menampilkannya.

**Dampak:** tim sales/CS yang menjawab berdasarkan pengumuman akan menjanjikan cicilan yang tidak bisa dibeli.

**Butuh keputusan marketing**
- **Jika cicilan ini memang dijual:** buat produk cicilan di ThriveCart dan tampilkan pilihannya di halaman, seperti BUG-01.
- **Jika tidak dijual:** koreksi pengumuman ke tim sales/CS, dan hapus `installmentPrice` dari `promos.json` supaya tidak muncul tanpa sengaja di kemudian hari.

**Bukti**
- AKS-C-002 di `evidence/pricing-run/findings-report.md`
- `evidence/pricing-run/screenshots/AKS-C-002.png`

---

## BUG-04 · [Medium, perlu konfirmasi] Nama kampanye di website masih "Christmas, New Beginnings"

Pengumuman menyebut Phase 2 sebagai **"New Year, New Calling"**. Website (dan `promoName` di `promos.json`) masih memakai **"Christmas, New Beginnings"**. Frasa "New Year" tidak muncul di halaman mana pun yang dicek.

**Di mana nama itu tampil (dicek 17 Des ±17:00 WITA)**

| Halaman | Teks |
|---|---|
| `/` (homepage) | "Benefit from our **Christmas, New Beginnings** Offer and Affordable Payment Plans. Save 75% - Ends Dec 31" |
| `/promo` | Judul tab/SEO: "Online Yoga Teacher Training \| **Christmas, New Beginnings** \| Akasha Yoga Academy"; isi: "Offer ends Dec 31 · Christmas, New Beginnings" |
| `/200h-essential` | Badge "75% Christmas, New Beginnings" (2×) |
| `/300h-ytt` | Badge "33% Christmas, New Beginnings", ditambah deskripsi SEO (JSON-LD) |
| `/80h-*` | Badge "33% Christmas, New Beginnings" |

**Dampak**
- Email dan iklan Phase 2 ("New Year, New Calling") membawa pengunjung ke halaman bertema Natal.
- Setelah 25 Des, tema "Christmas" terasa basi, padahal penawaran berlangsung sampai 31 Des.

**Butuh konfirmasi:** apakah "Christmas, New Beginnings" adalah nama Phase 1 yang lupa diganti?
- Jika ya: cukup ganti `promoName` di `promos.json` untuk `essential`, `300h-ytt` dan tiga produk `80h-*`. Judul SEO `/promo` mungkin perlu diganti terpisah.
- Jika memang disengaja: tidak perlu tindakan.

---

## BUG-05 · [Low] Harga coret sama dengan harga sekarang

**Halaman dan teks**
- `/courses`: "~~US$1,490~~ US$1,490" (Premium), "~~US$1,999~~ US$1,999" (Kundalini), "~~US$229~~ US$229" (Feminine Wisdom)
- `/kundalini-india`: "~~US$1,999~~ US$1,999"
- `/feminine-wisdom`: "~~US$229~~ US$229"

**Expected:** harga coret hanya tampil kalau memang ada diskon.

**Actual:** ketiga produk ini tidak sedang promo (`discountPercent: 0`, `regularPrice = promoPrice` di `promos.json`), tetapi komponen harga tetap mencoret harga reguler.

**Dampak:** terlihat seperti "diskon palsu", sehingga bisa mengurangi kepercayaan pembeli dan menimbulkan pertanyaan ke CS.

**Saran:** sembunyikan elemen harga coret bila `regularPrice === promoPrice`.

**Bukti:** AKS-C-003 di `evidence/pricing-run/findings-report.md`.

---

## BUG-06 · [Low] Halaman 80h tidak mencoret harga reguler

**Halaman:** `/80h-yin`, `/80h-meditation`, `/80h-hatha-pranayama`

**Expected:** "~~US$600~~ US$399", seperti `/300h-ytt` ("~~US$1,800~~ US$1,190") dan kartu 80h di `/courses`.

**Actual:** halaman ini hanya menulis "Regular Tuition US$600" sebagai teks biasa, tanpa harga coret di samping US$399.

**Dampak:** diskon 33% kurang terlihat dibanding produk lain dalam promo yang sama.

**Saran:** pakai komponen harga yang sama dengan `/300h-ytt`.

**Bukti:** AKS-C-004 di `evidence/pricing-run/findings-report.md`.

---

## BUG-07 · [Info, sebagian sudah diperbaiki] Money Back Guarantee di halaman Essential tanpa catatan "hanya bayar penuh"

**Aturan di pengumuman:** cicilan Essential tidak mendapat 14-Day Money Back Guarantee. Garansi itu hanya untuk bayar penuh.

**Status 17 Des ±17:25 WITA**
- ✅ Kotak harga sekarang sudah menulis *"or 3 monthly payments of US$119 (payment plan available until December 31) Coupons and the 14-Day Money Back Guarantee apply to pay in full only."* Saat review siang hari, catatan ini belum ada.
- ⚠ Sebutan "14-Day Money Back Guarantee" lainnya **masih tanpa catatan** (11 sebutan di halaman). Contohnya: daftar keuntungan "✓ 14-Day Money Back Guarantee: … you can easily claim a full refund", seksi "Risk-Free Booking", dan jawaban FAQ "Yes, a 14-Day Money Back Guarantee …".

**Dampak:** pembeli cicilan bisa merujuk ke FAQ untuk meminta refund. Checkout cicilan sudah menulis aturannya dengan jelas, jadi risikonya kecil.

**Saran:** tambahkan "(pay in full)" di jawaban FAQ dan di seksi guarantee.

---

## BUG-08 · [Info, perlu konfirmasi] Order bump 80h Yin US$199 di checkout Essential

**Halaman:** `/checkout?product=essential` (ThriveCart `200hr-ttc`)

**Actual:** checkout bayar penuh Essential menawarkan order bump *"80hr Yin Yoga Teacher Training: Save $200! … just $199 (Regularly $399)"*.

**Selisih dengan pengumuman:**
- Pengumuman menyebut harga 80h Yin **US$399**, dan tidak menyebut bundel atau order bump.
- Teks bump menyebut "Regularly $399", padahal harga reguler 80h di website adalah US$600 (yang sekarang dipromokan menjadi US$399).

**Butuh konfirmasi:** apakah bump US$199 ini memang bagian dari penawaran Phase 2 (atau penawaran permanen)?
- Jika ya: tim CS perlu tahu harga ini.
- Jika tidak: nonaktifkan bump-nya atau sesuaikan harganya.

---

## Lampiran: yang sudah sesuai rencana (tidak perlu tindakan)

- **Harga bayar penuh 8 produk** sama dengan pengumuman di halaman jual, menu, `/courses` dan ThriveCart:
  - Essential US$299 (dari US$1,190)
  - Premium US$1,490
  - 300h US$1,190
  - 80h ×3 US$399
  - Kundalini US$1,999
  - Feminine Wisdom US$229
- **Cicilan Essential 3 × US$119:**
  - tampil di halaman (5 tautan);
  - checkout terpisah (`200hr-ttc-plan` "3x $119.00");
  - tanpa kolom kupon;
  - ada teks "No coupons, no Money Back Guarantee";
  - diblokir untuk pengunjung dari link afiliasi;
  - berakhir 31 Des 23:59 WITA (di kode).
- **XMAS50** tidak muncul di 88 halaman maupun di checkout.
- **Total cicilan selalu ≥ harga bayar penuh:** 357 ≥ 299, 1,494 ≥ 1,490, 2,097 ≥ 1,999, 1,197 ≥ 1,190, 417 ≥ 399.
- **Countdown Essential berjalan** ("Discount ends in 14 days …" setelah halaman selesai dimuat).

**Masalah lama** (laporan 8 Des, bukan dari Phase 2):
- tombol "ENROLL NOW" di `/promo` mengarah ke `/checkout` tanpa `?product=` (jatuh ke 200hr Essential);
- `?product=` yang tidak dikenal diam-diam menjual 200hr Essential.
