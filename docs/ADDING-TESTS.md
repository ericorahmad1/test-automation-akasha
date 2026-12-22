# Menambah & Mengubah Test Scenario

Panduan langkah demi langkah untuk menambah skenario sendiri, baik **otomatis** (Playwright) maupun **manual**.
Contoh kode di bawah sudah diuji lolos `npm run check` per 3 Des 2026.

## Pilih jalur yang tepat

| Yang ingin ditambah | Jalur | Butuh menulis kode? |
|---|---|---|
| Kursus/produk baru, redirect baru, halaman noindex baru | **A. Ubah data di config** | Tidak, cukup isi tabel |
| Halaman/produk baru di sitemap | Tidak ada. Otomatis ikut lewat `npm run discover`. | Tidak |
| Cek baru di satu halaman tertentu (mis. "harga harus tampil") | **B. Spec baru** | Ya, ±15 baris |
| Cek yang sama di banyak halaman (mis. "5 halaman wajib menyebut Yoga Alliance") | **C. Skenario berbasis tabel** | Ya, tabel + 1 loop |
| Tombol/field di website berubah, test mulai gagal | **D. Perbarui Page Object** | Ya, ubah 1 selector |
| Cek yang berlaku untuk **semua** halaman di kedua site | **E. Suite bersama** | Ya, di `core/suites/` |
| Hal yang tidak bisa/boleh diotomatiskan (pembelian uji, iPhone asli, email) | **F. Test case manual** | Tidak |

Aturan tempat file: **folder menentukan website**. File di `sites/course/tests/` berjalan di course.akashayogaacademy.com, file di `sites/www/tests/` berjalan di www.akashayogaacademy.com.

---

## A. Ubah data di config (paling sering)

| Kebutuhan | File | Contoh |
|---|---|---|
| Kursus course baru dengan `?product=` | `sites/course/config.ts` → `COURSE_CHECKOUT_PRODUCTS` **dan** `COURSE_PAGE_PRODUCT` | `'yin-advanced': { thrivecart: '80hr-yin-advanced', keyword: /yin/i }` |
| Short link enroll baru | `sites/course/config.ts` → `COURSE_ENROLL_REDIRECTS` | `'/300h-ytt/enroll': '/checkout?product=300h-ytt'` |
| Halaman yang wajib noindex | `sites/course/config.ts` → `COURSE_NOINDEX_PAGES` | `'/thank-you-300h'` |
| **Fase promo baru** (harga/cicilan diumumkan marketing) | `sites/course/config.ts` → `PRICING_PHASE` (nama, mulai, selesai) **dan** `COURSE_PRICING` (harga penuh, harga coret, cicilan) | `'300h-ytt': { page: '/300h-ytt', full: 1190, regular: 1800, plan: { count: 3, monthly: 399 } }`. Setelah `PRICING_PHASE.end`, test `@pricing` otomatis di-skip sampai tabel diperbarui. |
| Kupon yang hanya boleh ada di email | `sites/course/config.ts` → `EMAIL_ONLY_COUPONS` | `/\bNEWYEAR25\b/i` |
| Produk checkout yang berlaku sampai tanggal tertentu | `COURSE_CHECKOUT_PRODUCTS` → `until` | `'essential-plan': { …, until: '2026-12-31T23:59:59+08:00' }` |
| Pola URL halaman enroll www baru | `sites/www/config.ts` → `WIX_ENROLL_PAGE` | tambahkan `|early-bird` ke regex |
| Teks tombol CTA baru (kedua site) | `core/config.ts` → `CTA_TEXT` | tambahkan `|reserve my spot` |
| Console error pihak ketiga yang diterima | `core/config.ts` → `KNOWN_THIRD_PARTY_NOISE` | `/Elfsight.*quota/i` |
| JS error (uncaught) dari script pihak ketiga yang tidak merusak halaman → Info | `core/config.ts` → `KNOWN_THIRD_PARTY_PAGE_ERRORS` (pesan **dan** stack harus cocok) | `{ message: /reading 'product'/, stack: /editor-cdn\.thrivecart\.com/ }` |
| Severity sebuah temuan | `core/findings/issues.ts` | ubah `severity: 'High'` → `'Medium'` |

Setelah mengubah data, jalankan `npm run check`, lalu jalankan test yang terkait (lihat bagian "Menjalankan & men-debug").

---

## B. Spec baru untuk satu halaman

Buat file baru, misalnya `sites/www/tests/content.spec.ts`:

```ts
import { Issues } from '../../../core/findings/issues';
import { expect, test } from '../fixtures';

test.describe('Dates & prices', { tag: '@content' }, () => {
  test('/dates-and-prices shows a US$ price', async ({ sitePage, page, findings }) => {
    findings.pageUrl = '/dates-and-prices';            // halaman yang muncul di report
    await sitePage.open('/dates-and-prices');          // goto + tunggu hydration + tutup cookie banner

    await test.step('a US$ price is visible', () =>
      findings.check(() => expect(page.getByText(/US\$\s?\d/).first()).toBeVisible(), Issues.contentMissing, {
        title: 'Dates & prices page shows no price',   // judul temuan = kunci pengelompokan di report
        steps: ['Open /dates-and-prices'],             // langkah reproduksi untuk tim web
      }),
    );
  });
});
```

Kenapa memakai pola ini:
- **Import `test` dari `../fixtures`**, bukan dari `@playwright/test`. Hanya lewat fixture ini `findings`, `sitePage`, dan Page Object site tersedia.
- **`findings.check(...)`** menjalankan assertion biasa. Kalau gagal, temuan dicatat ke report dan test **tetap lanjut** ke step berikutnya.
- **Issue**: pakai yang sudah ada di `core/findings/issues.ts` (mis. `contentMissing`, `productMissingNameOrPrice`, `linkBroken`). Kalau jenis masalahnya baru, tambahkan entri baru di sana dengan severity yang sesuai.
- **Tag** (`@content`, `@checkout`, `@visual`, `@a11y`…) supaya bisa dijalankan terpisah dengan `--grep @content`.
- **Jangan** memakai `page.waitForTimeout()`. Tunggu sesuatu yang terlihat dengan `expect(...)`.
- **Jangan** mengirim form atau menyelesaikan pembayaran (lihat aturan production di README).

Contoh dengan Page Object yang sudah ada (www):

```ts
test('product page shows a price before Add to Cart', { tag: '@checkout' }, async ({ wixProduct, findings }) => {
  const url = '/product-page/80-hour-yin-yoga-ttc';
  findings.pageUrl = url;
  await wixProduct.open(url);
  await findings.check(() => expect(wixProduct.price).toBeVisible(), Issues.productMissingNameOrPrice, { steps: [`Open ${url}`] });
});
```

Page Object yang tersedia sebagai fixture:

| Site | Fixture | Isi penting |
|---|---|---|
| kedua | `sitePage` | `open(url)`, `dismissOverlays()` |
| kedua | `navigation` | `headerLinks`, `mobileMenuToggle`, `headerLinkTargets()` |
| kedua | `findings`, `errors`, `site` | Pencatat temuan, JS/console error, nama site |
| course | `courseLanding` | `enrollButton`, `enrollButtonText()` |
| course | `courseCheckout` | `openProduct(key)`, `iframe`, `nameInput`, `emailInput`, `payButton`, `blankFieldError`, `closeButton`, `robotsMeta` |
| www | `wixProduct` | `name`, `price`, `buyButton`, `clickBuy()`, `sideCartCheckoutButton` |
| www | `wixCheckout` | `emailInput`, `total`, `continueButton`, `fieldError`, `readTotal()` |
| www | `wixEnroll` | `purchaseLinks`, `enrollLinkTargets()` |

---

## C. Skenario berbasis tabel (banyak halaman, satu aturan)

Data di atas (tabel), logika di bawah (satu loop). Untuk menambah kasus, cukup tambah satu baris:

```ts
const MUST_MENTION: { path: string; text: RegExp; what: string }[] = [
  { path: '/ytt', text: /yoga alliance/i, what: 'Yoga Alliance' },
  { path: '/faq', text: /refund/i, what: 'refund policy' },
  // ← tambah baris baru di sini
];

test.describe('Key pages mention required content', { tag: '@content' }, () => {
  for (const { path, text, what } of MUST_MENTION) {
    test(`${path} mentions ${what}`, async ({ sitePage, page, findings }) => {
      findings.pageUrl = path;
      await sitePage.open(path);
      await findings.check(() => expect(page.locator('body')).toContainText(text), Issues.contentMissing, {
        title: `Page does not mention ${what}`, expected: `Text matching ${text}`, steps: [`Open ${path}`],
      });
    });
  }
});
```

Kalau tabelnya mulai panjang atau dipakai di lebih dari satu spec, pindahkan ke `sites/<site>/config.ts`. Polanya sama seperti `COURSE_PAGE_PRODUCT`.

---

## D. Website berubah → perbarui Page Object

Kalau tombol/field berganti nama atau desain, **jangan ubah spec**. Ubah selector di Page Object site tersebut:

- course: `sites/course/pages/course-checkout-page.ts`, `course-landing-page.ts`
- www: `sites/www/pages/wix-product-page.ts`, `wix-checkout-page.ts`, `wix-enroll-page.ts`
- kedua site: `core/pages/site-page.ts` (cookie banner), `core/pages/site-navigation.ts` (menu)

Untuk mencari selector yang benar, rekam klik di browser dengan **codegen**:

```bash
npm run codegen:course     # buka course site; setiap klik menghasilkan kode + locator
npm run codegen:www        # versi www (getByTestId membaca data-hook milik Wix)
```

Salin locator yang dihasilkan (mis. `getByRole('button', { name: 'Enroll Now' })`) ke Page Object, **bukan** seluruh kode rekaman.

---

## E. Cek untuk semua halaman (suite bersama)

Cek yang harus jalan di **setiap** halaman sitemap kedua site (mis. "tidak ada scroll horizontal di HP", "halaman jual tidak boleh noindex") masuk ke `core/suites/page-health.ts` sebagai `test.step(...)` baru. Ini memengaruhi ±345 test, jadi:

1. Kalau cek-nya hanya untuk satu site, tambahkan opsi di `PageHealthOptions` (lihat `pageProduct`) supaya site lain tidak terpengaruh.
2. Uji dulu pada sebagian kecil halaman: `MAX_PAGES_PER_SITE=5 npm run test:www -- --no-discover --grep @health`.
3. Pastikan cek-nya tidak lambat. Durasi run www sudah 1–2 jam.

---

## E2. Cek di HP (`@mobile`)

Semua skenario HP ada di `sites/course/mobile-suite.ts`. Suite itu dipanggil dari dua spec pendek, satu per device:

```ts
// sites/course/tests/mobile-iphone.spec.ts
test.use(mobileDevice('iPhone 15'));   // harus top-level: engine browser tidak bisa diganti di dalam describe
defineMobileEnrollTests('iPhone 15');
```

- **Device baru** (misalnya iPhone SE untuk layar kecil): tambahkan namanya ke tipe `MobileDevice` di `mobile-suite.ts`, lalu buat spec baru dengan dua baris di atas. Nama device masuk ke judul test, jadi `--merge` tetap memisahkan hasil per device.
- **Halaman jual baru**: cukup tambahkan ke `COURSE_PAGE_PRODUCT`. Suite HP membaca tabel yang sama dengan checkout.spec.
- **Cek "blank"**: pakai `screenState()` + `isBlankScreen()` dari `SitePage`, jangan `toBeVisible()`. `toBeVisible()` menganggap elemen dengan `opacity: 0` tetap terlihat.
- **Tombol Enroll di HP**: pakai `mainEnrollButton`, bukan `enrollButton`. Menu hamburger yang tertutup juga berisi "Enroll Now" (opacity 0) yang tidak bisa di-tap.
- **Popup promo Popupsmart** muncul ±10 s setelah halaman terbuka dan menutupi tombol. Suite menutupnya otomatis dengan ✕ (`autoClosePromoPopup`). Jangan pernah tap tombol "Claim … Enrol Now" di popup.
- **Kasus "kadang-kadang"**: `npm run test:mobile -- --merge --repeat-each=5 --grep "200h"`.

## F. Test case manual

Skenario yang **tidak boleh atau tidak bisa** diotomatiskan dicatat di [`docs/manual-tests/MANUAL-TEST-CASES.md`](manual-tests/MANUAL-TEST-CASES.md), misalnya:
- Pembelian uji (butuh mode test / kupon).
- iPhone/Safari asli, Apple Pay.
- Isi email konfirmasi.
- Pengecekan visual subjektif.

Satu baris = satu test case, dengan ID `MT-C-xx` (course) atau `MT-W-xx` (www). Hasil setiap eksekusi dicatat di tabel hasil di file yang sama.

Kalau sebuah test case manual kemudian berhasil diotomatiskan, tulis nama spec-nya di kolom "Otomatis?" lalu pindahkan statusnya. Perbarui juga [TESTING-CHECKLIST](TESTING-CHECKLIST.md).

---

## Menjalankan & men-debug skenario baru

```bash
npm run check                                                     # wajib: typecheck + lint
npm run test:www -- --no-discover --grep "dates-and-prices"       # hanya test baru
npm run test:www -- --no-discover --grep @content --headed        # lihat browser-nya bergerak
npm run test:www -- --no-discover --grep "dates-and-prices" --debug   # langkah demi langkah (Playwright Inspector)
npx playwright test --ui                                          # UI mode: pilih test, time-travel per step
npm run report:www                                                # trace setiap step
```

Selesai jika:
- [ ] `npm run check` lolos
- [ ] Test baru lolos di website yang benar, **dan** gagal dengan temuan yang jelas kalau kondisinya dibuat salah (mis. ubah sementara regex harganya)
- [ ] Tag sudah benar (`@checkout` / `@health` / `@navigation` / `@content` …)
- [ ] Tidak ada submit form atau pembayaran
- [ ] Status di `docs/TESTING-CHECKLIST.md` sudah diperbarui
