# Review Sitemap & Temuan QA: 3 Desember 2026

| | |
|---|---|
| **Tanggal review** | 3 Des 2026, 05:50–06:35 UTC |
| **Baseline** | Run QA 12 Nov 2026 (re-verifikasi 16 Nov), arsip: [`docs/archive/2026-11-12-combined-run/`](../../archive/2026-11-12-combined-run/) |
| **Cakupan** | course.akashayogaacademy.com & www.akashayogaacademy.com |
| **Metode** | Baca sitemap mentah 2× · cek status HTTP setiap URL yang berubah · crawl HTML 345 halaman untuk mencari link masuk · cek ulang temuan Critical/High/Medium dengan browser (Playwright/Chromium) |
| **Sifat** | Hanya membaca. Tidak ada pembelian, form, atau checkout yang dikirim. Klik hanya *trial click* (tidak benar-benar menekan) dan satu link "Go to the app". |
| **Test suite** | **Belum dijalankan.** Review ini menjadi dasar sebelum run berikutnya. |

## Kesimpulan

1. **Perubahan sitemap terkonfirmasi.** Hasilnya sama di tiga kali pembacaan (2× oleh script review dan 1× oleh `npm run discover`). Sitemap Wix sendiri mencatat `store-products` diubah **18 Nov** dan `pages` **20 Nov**, setelah run 12 Nov.
2. **course:** 79 → **83** URL (+6 baru, −2 keluar). **www:** 270 → **262** URL (0 baru, −8 keluar, termasuk 4 produk store).
3. **Semua temuan Critical/High/Medium masih ada**, kecuali **AKS-005**. Kalau tombol AKS-005 diklik seperti pengunjung biasa, sekarang terbuka halaman undangan aplikasi Fit by Wix, bukan 404.
4. **Tidak ada link rusak baru** akibat perubahan ini. 79 link produk/checkout yang ditemukan di kedua site semuanya HTTP 200. Tidak ada halaman yang menautkan ke 4 produk yang dihapus.
5. Run berikutnya akan berisi **431 test** (sebelumnya 439), dan beberapa temuan Low akan berkurang jumlah halamannya (lihat tabel D).

---

## A. Perbandingan jumlah: 12 Nov vs 3 Des

| Item | 12 Nov (baseline) | 3 Des (sekarang) | Selisih | Keterangan |
|---|---:|---:|---:|---|
| URL sitemap course | 79 | **83** | +4 | +6 baru, −2 keluar |
| URL sitemap www | 270 | **262** | −8 | 0 baru, −8 keluar |
| Produk Wix Store (`/product-page/`) | 50 | **46** | −4 | 4 produk keluar dari sitemap, semuanya 404 |
| Halaman enroll www (diuji `enroll-pages.spec`) | 14 | **13** | −1 | `/indian-retreat-enroll-now` keluar |
| Produk checkout course (`?product=`) | 8 | 8 | 0 | Halaman baru course memakai link ThriveCart langsung, bukan `?product=` |
| Test course | 104 | **108** | +4 | 83 page-health + 23 checkout + 2 navigasi |
| Test www | 336 | **323** | −13 | 262 page-health + 46 store + 13 enroll + 2 navigasi |
| **Total test** | 440 (report: 439)¹ | **431** | −9 | |

¹ `data/urls.json` yang di-commit pada 12 Nov dibuat ulang pukul 07:34 UTC, padahal run sudah berjalan sejak 05:38 UTC. Daftar baseline ini menghasilkan 440 test, sedangkan run tercatat 439. Selisih 1 halaman ini tidak memengaruhi temuan.

**Sub-sitemap www** (dari `sitemap.xml`, dibaca 3 Des):

| Sub-sitemap | lastmod | URL |
|---|---|---:|
| store-products-sitemap.xml | **2026-11-18** | 46 |
| pages-sitemap.xml | **2026-11-20** | 169 |
| blog-categories-sitemap.xml | 2026-12-01 | 3 |
| store-categories-sitemap.xml | 2026-10-28 | 1 |
| online-programs-sitemap.xml | 2025-02-17 | 1 |
| blog-posts-sitemap.xml | 2020-10-02 | 12 |
| dynamic-asana (…_0_5000) | 2020-03-13 | 24 |
| dynamic-chakras (…_0_5000) | 2021-02-05 | 7 |
| + homepage (selalu ditambahkan) | | 1 → total 262 (setelah duplikat dibuang) |

Sitemap course tidak memiliki `lastmod`, jadi tanggal perubahannya tidak bisa diketahui.

## B. Halaman baru di sitemap

| Site | Halaman | HTTP | Robots | Judul | Isi tombol beli | Ditautkan dari |
|---|---|---|---|---|---|---|
| course | `/200-hour-course-access-extension` | 200 | index | 200-Hour … Course Access Extension | 4 link `checkout.akashayogaacademy.com/…-course-access/`, `/upgrade-to-premium/` | (tidak ada link internal) |
| course | `/300-hour-support-extension-program` | 200 | index | Support Extension Program - 300-Hour YTT | 3 link `checkout.…/support-extension-300-hour-…` | (tidak ada) |
| course | `/support-extension-program-200hr` | 200 | index | Support Extension Program - 200-Hour YTT | 3 link `checkout.…/support-extension-200-hour-…` | (tidak ada) |
| course | `/300-hr-online-current-students-payment-plan` | 200 | index | 300-Hour YTT Online - payment plan | ThriveCart `300hr-1x80`, `300hr-2x80` | `/300h-ytt` |
| course | `/ytt-sampleclasses` | 200 | index | 200-Hour YTT Experience Classes | `/checkout?product=essential` | (tidak ada) |
| course | `/ambassador-program` | 200 | index | Akasha's Ambassador Program | tidak ada | (tidak ada) |

Semua link checkout dari halaman baru di atas membalas **HTTP 200**. `checkout.akashayogaacademy.com` adalah host ThriveCart milik Akasha dan sudah termasuk host yang dicek oleh test page-health.

## C. Halaman yang keluar dari sitemap

| Site | Halaman | Status sekarang | Robots | Masih ditautkan dari | Penilaian |
|---|---|---|---|---|---|
| course | `/15th-anniversary` | **301 → `/`** (homepage) | n/a | — | Promo selesai, diarahkan ke homepage. Benar. |
| course | `/support-extension` | 200, judul "Extensions" | **noindex** | 3 halaman extension baru | Halaman hub yang sengaja disembunyikan dari Google. Benar. |
| www | `/product-page/copy-of-200-hour-yoga-teacher-training-essential-payment-plan` | **404** | n/a | — | Produk duplikat ("copy of") dihapus. Benar. |
| www | `/product-page/200-hour-yoga-ttc-essential-6-month-payment-plan` | **404** | n/a | — | Produk dihapus/di-unpublish |
| www | `/product-page/200-hour-yoga-teacher-training-essential` | **404** | n/a | — | Produk dihapus. Versi `…-essential-1` masih ada. |
| www | `/product-page/india-pilgrimage-meditation-teacher-training-course` | **404** | n/a | — | Produk dihapus/di-unpublish |
| www | `/indian-retreat-enroll-now` | 200 | **noindex** | `/indian-retreat`, `/india-faq` | Disembunyikan dari sitemap tapi **masih bisa dibuka lewat 2 halaman**. Lihat rekomendasi R2. |
| www | `/doorways-into-stillness` | 200 | **noindex** | 5 halaman seri "art of letting go" | Disembunyikan dari sitemap, masih dipakai seri tersebut |
| www | `/payment-request-page` | 200 | **noindex** | — | Halaman sistem Wix, memang tidak perlu ada di sitemap |
| www | `/ytt-sample-classes-2` | 200 | **noindex** | — | Duplikat dari `/ytt-sampleclasses` |

Halaman yang masih 200 dengan `noindex` sengaja disembunyikan dari Google. Karena tidak lagi ada di sitemap, **halaman-halaman ini tidak akan diuji lagi** pada run berikutnya. Hanya link yang menuju ke sana yang tetap dicek.

## D. Status temuan dari report 12 Nov (dicek ulang 3 Des)

| ID | Sev. | Temuan | Status 3 Des | Bukti |
|---|---|---|---|---|
| AKS-001 | Critical | Promo US$119: ENROLL NOW di kartu paket → homepage; FAQ membahas retreat lain | **Masih ada.** 2 tombol → homepage, 5 tombol hanya ke `#en2`, FAQ masih menyebut Kundalini India / India Pilgrimage / Bali Bliss | [screenshot](screenshots/AKS-001.png) |
| AKS-002 | High | ENROLL NOW → homepage (17 halaman) | **Masih ada di 17 dari 17 halaman** (rincian di bawah) | `evidence.json` → `findings.AKS-001/002` |
| AKS-003 | High | Tombol tertutup elemen lain | **Masih ada di 2 dari 2 halaman.** Tombol pertama tertutup `<section class="wixui-column-strip">`, tombol kedua bisa diklik | [ytt-meet-the-teachers](screenshots/AKS-003_ytt-meet-the-teachers.png), [breath-challenge](screenshots/AKS-003_breath-challenge.png) |
| AKS-004 | Medium | `?product=` tidak dikenal tetap menjual 200hr | **Masih ada.** Iframe ThriveCart `/200hr-ttc/` tetap tampil | [screenshot](screenshots/AKS-004.png) |
| AKS-006 | Medium | 2 ENROLL NOW di homepage course memakai `/checkout` tanpa `?product=` | **Masih ada** (2 dari 4 link checkout) | `evidence.json` → `findings.AKS-006` |
| AKS-005 | Medium | "Go to the app" → 404 di desktop | **Tidak terulang saat diklik.** Dua kali percobaan klik di sesi baru membuka tab baru ke halaman undangan *Fit by Wix* (apps.wix.com). URL yang sama baru membalas 404 kalau **dibuka langsung** tanpa sesi. Kemungkinan Wix sudah memperbaikinya, atau finding lama adalah false positive dari link checker yang memanggil URL tanpa cookie. | [klik](screenshots/AKS-005-click-attempt1.png), [buka langsung](screenshots/AKS-005-go-to-the-app.png), `evidence/aks005-click.json` |
| AKS-013 | Low | React error (course blog + `/15th-anniversary`) | `/15th-anniversary` sekarang 301, jadi jumlah halaman terdampak **12 → 11** | tabel C |
| AKS-017 | Low | Sitemap memuat URL yang redirect | **Masih ada.** `/calendar-sign-up` dan `/akasha-calendar` → `/podcast`, `-old` → `/200hr-yoga-teacher-training-online`; ketiganya masih di sitemap | `evidence.json` → `findings.AKS-013/017` |
| AKS-020 | Low | `/payment-request-page`: No orderPaymentRequestId | **Akan hilang** dari report karena halaman sudah keluar dari sitemap | tabel C |
| AKS-007/008/010/012/014/023 | Low/Info | Console error / Mixpanel (per halaman) | Jumlah halaman terdampak berkurang karena 8 halaman www keluar (mis. AKS-010: 50 → 46 produk) | tabel C |

Temuan lain (AKS-009, 011, 015, 016, 018, 019, 021, 022, 024–031) **tidak dicek ulang** pada review ini, karena butuh menjalankan test suite.

**Rincian AKS-002** (tombol ENROLL yang terlihat → homepage):

| Halaman | Tombol enroll terlihat | → homepage |
|---|---:|---:|
| /ytt | 2 | 1 |
| /online-200-hr-v2 | 6 | **5** |
| /200-hr-ttc-special | 4 | 1 |
| /200-hr-online-enroll-now-special | 7 | 2 |
| /200-hour-online-curriculum | 3 | 1 |
| /testimonial-online-200-hour | 2 | 2 |
| /dates-and-prices | 5 | 1 |
| /bali-bliss | 2 | 1 |
| /bali-retreat-enroll-now | 3 | 1 |
| /intro-videos | 1 | 1 |
| /guided-to-shoulderstand | 2 | 1 |
| /warrior-2 | 1 | 1 |
| /brochure-download | 3 | 2 |
| /design-your-schedule | 2 | 1 |
| /giving-back | 1 | 1 |
| /200hr-yoga-teacher-training-online | 12 | 1 (→ course homepage) |
| /200hr-yoga-teacher-training-online-old (301 ke atas) | 12 | 1 (→ course homepage) |

## E. Koreksi terhadap analisis awal (chat sebelumnya)

| Pernyataan awal | Setelah diverifikasi |
|---|---|
| "`/support-extension` sepertinya diganti oleh `/support-extension-program-200hr`" | **Kurang tepat.** `/support-extension` adalah halaman hub "Extensions" (noindex) yang **ditautkan** oleh ketiga halaman extension baru, bukan digantikan. |
| "Dua halaman www (`/indian-retreat-enroll-now`, `/payment-request-page`) masih membalas 200" | **Lebih lengkap:** keempat halaman non-produk yang keluar masih 200, semuanya dengan `noindex`. |
| "`copy-of-…` sekarang 404; 3 produk lain hilang dari sitemap" | **Lebih lengkap:** keempat produk yang keluar **semuanya 404** dan tidak ditautkan dari halaman mana pun. |
| "Sebagian besar perubahan www hanya urutan" | **Benar.** Wix mengirim sitemap dalam urutan acak. `discover` sekarang mengurutkan URL, sehingga git diff hanya menampilkan perubahan sungguhan. |

## F. Keterbatasan

- Crawl membaca **HTML dari server**. Link yang baru dibuat JavaScript setelah halaman dimuat bisa terlewat. Test suite (browser penuh) tetap menjadi sumber kebenaran.
- Crawl pertama www terkena **rate limit Wix (HTTP 429)** pada 5 request paralel. Crawl diulang 1 request sekaligus (jeda 700 ms) dan **0 halaman gagal**. Test suite sudah dibatasi `WORKERS=4`. Lihat rekomendasi di [GUIDE](../../GUIDE.md).
- AKS-003 dan AKS-005 bergantung pada layout dan sesi Wix, jadi hasilnya bisa berbeda di perangkat/browser lain.
- File bukti `evidence.json` dibuat sebelum folder dipisah per site, sehingga di dalamnya site www masih bernama `main`.

## Lampiran

| File | Isi |
|---|---|
| `evidence/evidence.json` | Semua data mentah: sub-sitemap, URL baru/keluar, status HTTP & redirect, robots, link masuk, 79 link produk/checkout, hasil cek temuan |
| `evidence/aks005-click.json` | Dua percobaan klik "Go to the app" |
| `evidence/urls-baseline-2026-11-12.json` | Daftar URL baseline (dari commit `8585fff`) |
| `../../../sites/course/data/urls.json`, `../../../sites/www/data/urls.json` | Daftar URL 3 Des (yang akan dipakai test) |
| `screenshots/` | AKS-001, AKS-003 (×2), AKS-004, AKS-005 (×3) |
| `scripts/` | Script yang dipakai (`scan.mjs`, `crawl2.mjs`, `aks005.mjs`). Ditulis untuk struktur lama (`data/urls.json`). Untuk menjalankan ulang, pakai checkout commit `8585fff`, atau sesuaikan path ke `sites/<site>/data/urls.json`. |
