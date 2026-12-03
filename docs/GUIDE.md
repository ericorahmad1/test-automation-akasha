# Panduan Maintenance & Rekomendasi

Panduan ini untuk siapa pun yang merawat QA automation Akasha. Command lengkap ada di [README](../README.md). Hal khusus tiap website ada di [`sites/course/README.md`](../sites/course/README.md) dan [`sites/www/README.md`](../sites/www/README.md).

| Dokumen | Untuk |
|---|---|
| [TESTING-CHECKLIST.md](TESTING-CHECKLIST.md) | Checklist fungsional, non-fungsional, dan visual, plus status otomasinya saat ini dan roadmap |
| [ADDING-TESTS.md](ADDING-TESTS.md) | Cara menambah/mengubah skenario test (otomatis & manual) |
| [manual-tests/MANUAL-TEST-CASES.md](manual-tests/MANUAL-TEST-CASES.md) | Test case manual + catatan hasil eksekusi |

## 0. Apa yang berubah dari struktur lama (3 Des 2026)

**Cara kerja test tidak berubah**: hal yang dicek, model findings (`findings.check`/`report`), severity, Page Object, retry, dan aturan production tetap sama. Yang berubah adalah **lokasi file, command, dan bentuk report**:

| Hal | Sebelumnya (≤ 12 Nov) | Sekarang |
|---|---|---|
| Kode bersama | `src/` | `core/` |
| Test | `tests/course/`, `tests/main/` | `sites/course/tests/`, `sites/www/tests/` |
| Page Object | `src/pages/course/`, `src/pages/main/` | `sites/course/pages/`, `sites/www/pages/` (dasar tetap di `core/pages/`) |
| Config site | satu file `src/config/sites.ts` | `sites/<site>/site.json` + `sites/<site>/config.ts`; aturan bersama di `core/config.ts` |
| Nama site www | `main` | `www` |
| Import di spec | `from '../../src/fixtures'` | `from '../fixtures'` (fixture per site) |
| Daftar URL | `data/urls.json` (gabungan, urutan acak Wix) | `sites/<site>/data/urls.json` (homepage dulu, lalu urut abjad) + discover mencetak daftar +/− |
| Report | satu report gabungan `reports/`, ID `AKS-001` | satu report per site `sites/<site>/reports/`, ID `AKS-C-001` / `AKS-W-001` |
| Menjalankan | satu run untuk kedua site | `scripts/run-sites.mjs` menjalankan site satu per satu (total durasi kurang lebih sama, karena worker tetap 4) |
| Command | `test:main`, `report`, `FINDINGS_MERGE=1 npx playwright test --last-failed` | `test:www`, `report:course`/`report:www`, `npm run test:www -- --merge --last-failed` |
| Lock | satu `.qa-run.lock` | satu lock per site, jadi course & www bisa jalan bersamaan |
| Smoke (8 halaman/site) | 8 halaman pertama sesuai urutan Wix (berubah tiap discover) | homepage + 7 halaman pertama sesuai abjad (tetap) |
| Report lama | `reports/` | dipindah utuh ke `docs/archive/2026-11-12-combined-run/` |

## 1. Struktur: satu folder per website

```text
core/                      kode bersama, TIDAK tahu detail website tertentu
  config.ts                registry site (dibaca dari sites/*/site.json) + aturan CTA/noise untuk kedua site
  fixtures.ts              fixture dasar: site, findings, errors, sitePage, navigation
  findings/                katalog issue (severity), findings.check/report, reporter → report per site
  pages/                   Page Object dasar (SitePage, SiteNavigation)
  suites/                  test yang dipakai kedua site: page-health, navigation
  utils/                   sitemap, link checker, error collector, scanner, text
sites/
  course/                  course.akashayogaacademy.com (Next.js + ThriveCart)
  www/                     www.akashayogaacademy.com (Wix + Wix Stores)
    site.json              domain, sitemap, prefix ID issue, opsi Playwright, satu-satunya sumber data ini
    config.ts              produk, slug checkout, pola halaman
    fixtures.ts            fixture dasar + Page Object site ini
    pages/                 Page Object site ini (SEMUA selector ada di sini)
    tests/                 spec site ini (folder menentukan project & baseURL)
    data/urls.json         daftar URL dari sitemap (ditulis `npm run discover`)
    reports/               HASIL: findings-report.html/.md, findings.json, screenshots/, playwright-html/
    test-results/          trace & video per test (tidak di-commit)
scripts/
  discover-urls.mjs        sitemap → sites/<site>/data/urls.json + daftar +/− sejak discover terakhir
  run-sites.mjs            jalankan test per site secara berurutan (report terpisah, site gagal tidak menghentikan site lain)
docs/
  GUIDE.md                 dokumen ini
  archive/<tanggal>-…/     report yang sudah dibagikan ke tim (bukti historis, jangan diubah)
  reviews/<tanggal>-…/     review manual + bukti (evidence.json, screenshot, script)
```

**Aturan arah dependensi**

- `sites/<site>/…` boleh memakai `core/`. `sites/course` dan `sites/www` **tidak saling import**.
- `core/` hanya mengenal site lewat registry (`site.json`). Satu-satunya pengecualian: `core/suites/page-health.ts` memakai `COURSE_CHECKOUT_PRODUCTS`, karena link `course…/checkout?product=` ada di **kedua** website dan harus divalidasi terhadap katalog yang sama.
- Kode yang hanya berlaku untuk satu website (selector Wix, iframe ThriveCart, daftar produk) masuk ke `sites/<site>/`, bukan ke `core/`.

**Menambah website ketiga** (mis. landing page baru):

1. Buat `sites/<key>/site.json` (salin dari site lain, ganti domain, sitemap, dan `issuePrefix`).
2. Daftarkan site di `SITES` pada `core/config.ts`.
3. Buat `sites/<key>/fixtures.ts`, lalu `tests/page-health.spec.ts` dan `tests/navigation.spec.ts`. Isinya cukup 2 baris, seperti site lain.
4. Jalankan `npm run discover -- <key>`, lalu `node scripts/run-sites.mjs <key>`.

## 2. Alur kerja rutin

| Kapan | Langkah |
|---|---|
| **Setiap mulai run** | `npm run discover`, lalu baca daftar **+/−** yang tercetak. Ada halaman baru yang menjual sesuatu? Cek apakah perlu entri di `sites/<site>/config.ts` (lihat README site). |
| **Mingguan / sebelum kampanye** | `npm run test:smoke` (~15 menit). Kalau ada temuan Critical/High, lanjutkan dengan run penuh site tersebut. |
| **Bulanan / setelah redesign** | `npm run test:course` dan `npm run test:www` (run penuh, ±1–2 jam untuk www). Jaga laptop tetap menyala. |
| **Setelah tim web memperbaiki sesuatu** | `npm run test:www -- --merge --last-failed`: hanya test yang gagal dijalankan ulang, lalu digabung ke report yang ada. |
| **Sebelum membagikan report** | Salin report site ke `docs/archive/<tanggal>-<site>/`, lalu tulis ringkasan untuk stakeholder di sana. ID issue (`AKS-W-003`) **bisa berubah antar run**, jadi selalu sebut tanggal run bersama ID-nya. |
| **Sebelum commit** | `npm run check` (typecheck + lint). Commit `sites/*/data/urls.json` dan `sites/*/reports/` (kecuali `playwright-html/`) bersama perubahan kode. |

**Membaca hasil**

- `sites/<site>/reports/findings-report.html`: untuk tim web. Satu issue berisi semua halaman yang terdampak, beserta screenshot dan langkah reproduksi.
- `npm run report:<site>`: untuk developer. Berisi trace per test dan setiap `test.step`.
- Critical/High/Medium membuat test merah. Low/Info hanya dicatat. Severity hanya diatur di `core/findings/issues.ts`.

## 3. Rekomendasi untuk test suite

| # | Rekomendasi | Alasan (bukti) | Prioritas |
|---|---|---|---|
| T1 | **Cek link Wix `/_serverless/…` lewat klik di browser, bukan request HTTP biasa** (atau kecualikan di `core/utils/link-checker.ts`). | Review 3 Des: "Go to the app" membalas 404 tanpa sesi, tapi berfungsi saat diklik. Ini kemungkinan sumber AKS-005. | Tinggi |
| T2 | **Untuk www, jangan menaikkan `WORKERS` di atas 4.** Kalau muncul banyak "Test error"/timeout, coba `WORKERS=2 npm run test:www`. | Wix membalas HTTP 429 pada 5 request paralel (review 3 Des). | Tinggi |
| T3 | **Uji produk ThriveCart yang ditautkan langsung** (`checkout.akashayogaacademy.com/support-extension-…`, `/…-course-access/`, `300hr-1x80/2x80`): pastikan form produk yang benar muncul, bukan hanya HTTP 200. Caranya: tambahkan peta "halaman → slug ThriveCart" di `sites/course/config.ts` + spec baru. | 4 halaman course baru menjual 12 produk lewat link langsung. Saat ini hanya status HTTP-nya yang dicek. | Sedang |
| T4 | **Laporkan link ke halaman `noindex` dari tombol beli** sebagai Low. | `/indian-retreat-enroll-now` sudah disembunyikan (noindex, keluar sitemap) tapi masih ditautkan dari `/indian-retreat` dan `/india-faq`. | Rendah |
| T5 | **Jadwalkan run otomatis**, mis. GitHub Actions: smoke tiap malam, run penuh mingguan per site. Report disimpan sebagai artifact dan ringkasannya dikirim ke Discord. | Sitemap www berubah 18 & 20 Nov, tapi baru ketahuan 3 Des lewat cek manual. | Sedang |
| T6 | **Selector menu mobile www** (AKS-031): cari locator yang stabil untuk tombol hamburger Wix, atau tandai sebagai cek manual tetap. | Sejak 12 Nov menu mobile www belum pernah teruji otomatis. | Rendah |
| T7 | **ID issue yang stabil antar run** (mis. hash dari kategori + judul), supaya `AKS-W-003` minggu ini sama dengan minggu depan. | Sekarang ID diurutkan ulang di setiap run. | Rendah |

## 4. Rekomendasi untuk tim website (dari review 3 Des)

| # | Rekomendasi | Site | Terkait |
|---|---|---|---|
| R1 | Perbaiki section ENROLL NOW yang mengarah ke homepage. Masih ada di **17/17 halaman** dan halaman promo US$119, tiga minggu setelah dilaporkan. Kemungkinan cukup diperbaiki sekali di section Wix yang dipakai bersama. | www | AKS-001, AKS-002 |
| R2 | `/indian-retreat-enroll-now` sudah dikeluarkan dari sitemap dan diberi noindex, tapi **masih ditautkan** dari `/indian-retreat` dan `/india-faq`. Kalau retreat sudah tutup, ganti link-nya. Kalau masih dijual, kembalikan ke sitemap. | www | Tabel C review |
| R3 | Bawa ke depan (*Arrange → Bring to front*) tombol pertama di `/ytt-meet-the-teachers` dan `/breath-challenge`. | www | AKS-003 |
| R4 | Validasi `?product=` di course checkout, dan ganti 2 link homepage menjadi `/checkout?product=essential`. | course | AKS-004, AKS-006 |
| R5 | Hapus URL yang redirect dari sitemap (`/calendar-sign-up`, `/akasha-calendar`, `/200hr-yoga-teacher-training-online-old`). | www | AKS-017 |
| R6 | Cek manual "Go to the app" (AKS-005) di desktop dan HP. Kalau sudah berfungsi, tutup temuannya. | www | AKS-005 |
