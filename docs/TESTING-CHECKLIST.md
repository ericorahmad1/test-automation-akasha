# Checklist Software Testing: Akasha Yoga Academy

Checklist lengkap untuk **course.akashayogaacademy.com** (Next.js + ThriveCart) dan **www.akashayogaacademy.com** (Wix + Wix Stores).

> **Update 7 Des 2026: migrasi Wix → Next.js sudah live.** www sekarang adalah app Next.js yang sama dengan course. Kolom "course" di bawah ini berlaku untuk www baru. Kolom "www" adalah status site Wix lama, disimpan sebagai referensi. Cakupan khusus migrasi ada di **bagian 1.9**.
Isinya mencakup fungsional, non-fungsional, dan visual. Pakai bagian 0 **sebelum** mengimplementasikan testing berikutnya. Bagian 1–3 memetakan apa yang **sudah otomatis** dan apa yang belum.

**Legenda status** (per 3 Des 2026, versi test suite saat ini):

| Status | Arti |
|---|---|
| ✅ | Sudah dicek otomatis oleh test suite |
| 🟡 | Sebagian: ada pengecekan, tapi belum lengkap (lihat catatan) |
| ⬜ | Belum ada. Bisa diotomatiskan (lihat kolom "Cara / tool") |
| 🖐 | Sebaiknya manual, atau butuh izin/data uji (catat di [manual-tests](manual-tests/MANUAL-TEST-CASES.md)) |
| n/a | Tidak berlaku untuk site ini |

Kolom **Prio**: P1 = memengaruhi penjualan atau risiko hukum · P2 = kualitas/SEO/pengalaman · P3 = nice to have.

---

## 0. Kesiapan sebelum implementasi testing berikutnya

| # | Item | Status | Catatan |
|---|---|---|---|
| 0.1 | Cakupan disepakati: halaman, flow, dan site mana yang diuji, serta apa yang **tidak** diuji | ⬜ | Gunakan checklist ini sebagai daftar cakupan. Tandai item yang dipilih. |
| 0.2 | Lingkungan: hanya production, atau ada staging/preview? | ⬜ | Saat ini hanya **production**. Vercel punya preview deployment untuk course. Wix punya "Test site". |
| 0.3 | Aturan production disepakati: tidak ada pembelian, tidak ada submit form, `WORKERS` ≤ 4 | ✅ | Sudah berlaku di test suite (README, GUIDE). |
| 0.4 | Izin dan data uji untuk transaksi: mode test ThriveCart, kupon 100%, email uji, kartu uji Stripe | ⬜ | Wajib sebelum item 1.5.x dan 1.7.x diuji. Minta izin pemilik toko. |
| 0.5 | Akun uji: login LMS / member area / Wix member | ⬜ | Dibutuhkan untuk flow setelah pembelian. |
| 0.6 | Definisi severity disepakati dengan tim web | 🟡 | Sudah ada di `core/findings/issues.ts` + README, tapi belum dikonfirmasi tim web. |
| 0.7 | Entry criteria: discover sudah dijalankan, daftar +/− URL sudah dibaca, `npm run check` lolos | ✅ | Lihat GUIDE bagian 2. |
| 0.8 | Exit criteria: 0 Critical, 0 High baru, semua Medium punya tiket | ⬜ | Perlu disepakati. |
| 0.9 | Baseline run terbaru tersedia per site | ⬜ | Belum ada run penuh sejak struktur dipisah. Jalankan `npm run test:smoke`, lalu run penuh. |
| 0.10 | Penerima report dan jadwalnya (Discord, Jira, ClickUp) | 🟡 | Sudah ada template Discord di arsip 12 Nov. |
| 0.11 | Daftar perangkat dan browser target (berdasarkan analytics) | ⬜ | Ambil top browser/device dari GA/Mixpanel untuk item 2.5.x. |
| 0.12 | Alat tambahan disetujui (axe-core, Lighthouse CI, dll.) | ⬜ | Lihat roadmap bagian 4. |

---

## 1. Functional testing

### 1.1 Ketersediaan & isi halaman

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 1.1.1 | Setiap URL di sitemap membalas HTTP < 400 | ✅ | ✅ | P1 | page-health | `pageHttpError` |
| 1.1.2 | Tidak ada "soft 404" (status 200 tapi tampil "page not found") | ✅ | ✅ | P1 | page-health | `soft404` |
| 1.1.3 | Halaman selesai dimuat dalam 60 detik | ✅ | ✅ | P1 | page-health | `pageLoadFailed` |
| 1.1.4 | Setiap halaman punya `<title>` | ✅ | ✅ | P2 | page-health | Hanya cek "tidak kosong", belum cek duplikat (lihat 2.2.4) |
| 1.1.5 | Gambar tidak rusak | ✅ | ✅ | P2 | page-health | `brokenImage` |
| 1.1.6 | Halaman baru/hilang di sitemap terdeteksi | ✅ | ✅ | P2 | `npm run discover` | Daftar +/− dicetak setiap discover |
| 1.1.7 | **Harga** di halaman sama dengan harga di checkout | ✅ | 🟡 | P1 | `@pricing` (course), skenario konten (www) | course: harga di halaman jual, harga coret, total ThriveCart, cicilan (halaman → checkout), aturan cicilan Essential (tanpa kupon, tanpa MBG, tidak untuk link afiliasi), dialog "Before you go", kupon khusus email (XMAS50) tidak tampil. Tabel: `COURSE_PRICING`, berlaku per fase promo. www (legacy): product page = total checkout ✅. |
| 1.1.8 | **Tanggal & batch** (start date, deadline) masih di masa depan dan konsisten antar halaman | ⬜ | ⬜ | P1 | Skenario konten + tabel data | Contoh: `/dates-and-prices` |
| 1.1.9 | Isi FAQ/teks sesuai produk di halaman itu | ⬜ | ⬜ | P2 | Skenario konten / 🖐 | AKS-001: FAQ promo 200h membahas retreat lain |
| 1.1.10 | Countdown/promo berakhir sesuai jadwal; halaman promo kedaluwarsa diarahkan ke halaman lain | ⬜ | ⬜ | P2 | Skenario konten | Contoh: `/15th-anniversary` sekarang 301 ✅ |
| 1.1.11 | Ejaan dan typo di halaman jual utama | 🖐 | 🖐 | P3 | Manual / spell-check | |

### 1.2 Navigasi & link

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 1.2.1 | Setiap menu header (desktop) menuju halaman yang berfungsi | ✅ | ✅ | P1 | navigation | |
| 1.2.2 | Menu hamburger terbuka di HP | ✅ | 🖐 | P1 | navigation | www: tombol Wix tidak punya nama yang bisa dikenali (AKS-031) → cek manual |
| 1.2.3 | Link footer berfungsi | 🟡 | 🟡 | P2 | page-health | Ikut dicek sebagai link biasa, tapi belum dicek khusus per item footer |
| 1.2.4 | Link internal tidak rusak (HTTP) | ✅ | ✅ | P1 | page-health | `linkBroken` |
| 1.2.5 | Anchor `#section` punya target | ✅ | ✅ | P2 | page-health | `anchorMissing` / `ctaAnchorMissing` |
| 1.2.6 | Link eksternal (Instagram, YouTube…) berfungsi | 🟡 | 🟡 | P3 | `CHECK_EXTERNAL=1` | Default mati, supaya tidak membebani |
| 1.2.7 | Link Calendly / booking berfungsi | ✅ | ✅ | P1 | page-health | `FLOW_HOSTS` |
| 1.2.8 | Halaman 404 kustom tampil untuk URL yang tidak ada, dengan link kembali | ⬜ | ⬜ | P3 | Playwright | |
| 1.2.9 | Redirect lama (short link, URL kampanye) masih mengarah ke tujuan yang benar | 🟡 | ⬜ | P1 | Tabel redirect di config | course: `COURSE_ENROLL_REDIRECTS` (1 entri). www: belum ada tabel. |
| 1.2.10 | Link ke halaman `noindex`/tersembunyi dari tombol beli | ⬜ | ⬜ | P3 | page-health | Contoh: `/indian-retreat-enroll-now` (GUIDE T4) |
| 1.2.11 | Link Wix `/_serverless/…` dicek dengan klik, bukan request | ⬜ | ⬜ | P2 | link-checker | Kemungkinan sumber false positive AKS-005 (GUIDE T1) |

### 1.3 CTA & funnel penjualan

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 1.3.1 | Setiap CTA yang terlihat bisa diklik (tidak tertutup elemen lain) | ✅ | ✅ | P1 | page-health | `ctaNotClickable` (AKS-003) |
| 1.3.2 | CTA tanpa `href` benar-benar melakukan sesuatu saat diklik | ✅ | ✅ | P1 | page-health | Maks 8 per halaman |
| 1.3.3 | Tombol beli tidak mengarah ke homepage | ✅ | ✅ | P1 | page-health | `purchaseCtaToHomepage` (AKS-001/002) |
| 1.3.4 | Link checkout course memakai `?product=` yang valid dan sesuai halamannya | ✅ | ✅ | P1 | page-health | Dicek dari kedua site |
| 1.3.5 | Halaman course → Enroll → checkout produk yang benar → tombol Close kembali | ✅ | n/a | P1 | checkout.spec | 11 halaman course |
| 1.3.6 | Halaman enroll/payment-plan www punya tombol menuju produk/checkout | n/a | ✅ | P1 | enroll-pages.spec | 13 halaman |
| 1.3.7 | Link ThriveCart **langsung** (support/access extension, 300h 1×80/2×80) membuka produk yang benar | 🟡 | n/a | P1 | Spec baru + peta di config | Saat ini hanya dicek HTTP 200 (GUIDE T3) |
| 1.3.8 | Pilihan paket/payment plan (1×, 3×, 6×) mengarah ke produk yang sesuai | ⬜ | ⬜ | P1 | Skenario data-driven | |
| 1.3.9 | Pop-up / lead magnet / exit intent tidak menutupi CTA | 🟡 | 🟡 | P2 | page-health | Cookie banner ditutup otomatis. Pop-up lain belum. |

### 1.4 Checkout

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 1.4.1 | Checkout memuat produk yang benar | ✅ | ✅ | P1 | checkout / store-checkout | ThriveCart slug / Wix line item |
| 1.4.2 | Field nama, email, dan kartu (Stripe) tampil | ✅ | 🟡 | P1 | checkout / store-checkout | www: hanya form customer; test berhenti di "Continue", langkah pembayaran tidak dicapai |
| 1.4.3 | Submit form kosong menampilkan validasi (tanpa transaksi) | n/a | ✅ | P1 | | course: sejak 17 Des 2026 sengaja **tidak** diuji. Tombol di form ThriveCart (Complete Order, PayPal, kartu) tidak pernah diklik; test hanya mengecek tombol Complete Order tampil. Selector lama `/pay/i` ternyata mengenai tombol "PayPal". |
| 1.4.4 | Total checkout = harga produk | n/a | ✅ | P1 | store-checkout | course: harga ThriveCart belum dibandingkan dengan halaman course ⬜ |
| 1.4.5 | Produk tidak dikenal / tanpa `?product=` ditolak | ✅ | n/a | P2 | checkout.spec | AKS-004/006 masih gagal |
| 1.4.6 | Judul tab checkout menyebut nama kursus | ✅ | n/a | P3 | | AKS-015 |
| 1.4.7 | Checkout & thank-you memakai `noindex` | ✅ | ⬜ | P2 | | www `/checkout-1` belum dicek |
| 1.4.8 | Validasi email salah format, kartu ditolak (kartu uji Stripe) | 🖐 | 🖐 | P1 | Mode test | Butuh 0.4 |
| 1.4.9 | Kupon/diskon: kode valid mengurangi harga, kode salah ditolak | 🖐 | 🖐 | P1 | Mode test | Jangan dijalankan di production tanpa izin |
| 1.4.10 | Pajak/mata uang/negara: harga dan mata uang benar untuk negara berbeda | 🖐 | 🖐 | P2 | Manual / VPN | |
| 1.4.11 | Apple Pay / Google Pay tersedia | 🖐 | 🖐 | P2 | Manual di perangkat asli | AKS-018: Permissions policy memblokir Payment Request API di 2 halaman |
| 1.4.12 | Produk habis/tidak tersedia ditandai dengan benar | n/a | ✅ | P1 | store-checkout | `productOutOfStock` |

### 1.5 Setelah pembelian (butuh mode test / izin, bagian 0.4)

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 1.5.1 | Pembelian uji berhasil sampai halaman thank-you | 🖐 | 🖐 | P1 | Mode test ThriveCart / kupon 100% Wix | Paling penting, tapi belum pernah diuji |
| 1.5.2 | Email konfirmasi & invoice terkirim, isinya benar | 🖐 | 🖐 | P1 | Inbox uji | |
| 1.5.3 | Akses LMS/kursus diberikan (online.akashayogaacademy.com) | 🖐 | 🖐 | P1 | Akun uji | |
| 1.5.4 | Payment plan: cicilan berikutnya terjadwal | 🖐 | 🖐 | P2 | Dashboard ThriveCart/Stripe | |
| 1.5.5 | Event purchase tercatat di analytics (Mixpanel/GA/Meta) | 🖐 | 🖐 | P2 | Network log | Lihat 2.8 |

### 1.6 Form & lead capture

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 1.6.1 | Form (newsletter, brochure, challenge sign-up, contact) tampil dan field-nya lengkap | ⬜ | ⬜ | P1 | Playwright (tanpa submit) | |
| 1.6.2 | Validasi form kosong / email salah | ⬜ | ⬜ | P2 | Playwright (tanpa submit) | Sama seperti pola checkout |
| 1.6.3 | Submit form → data masuk CRM/email, lalu tampil thank-you | 🖐 | 🖐 | P1 | Email uji + izin | Tidak boleh di production tanpa kesepakatan |
| 1.6.4 | Proteksi spam (captcha/honeypot) aktif | 🖐 | 🖐 | P3 | Manual | |

### 1.7 Integrasi pihak ketiga

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 1.7.1 | ThriveCart / Stripe iframe dimuat | ✅ | n/a | P1 | checkout.spec | |
| 1.7.2 | Calendly booking terbuka | 🟡 | 🟡 | P1 | page-health | Hanya cek HTTP link |
| 1.7.3 | Widget Elfsight (review/testimoni) tampil | 🟡 | 🟡 | P2 | Console error | AKS-009: kuota habis di 109 halaman |
| 1.7.4 | Video YouTube/Vimeo bisa diputar | ⬜ | ⬜ | P3 | Playwright | |
| 1.7.5 | Challenge Wix / aplikasi Fit by Wix | 🖐 | 🖐 | P3 | Manual | AKS-005 |

### 1.8 Konsistensi antar-site

| # | Item cek | Prio | Cara / tool | Catatan |
|---|---|---|---|---|
| 1.8.1 | Harga & tanggal kursus yang sama identik di www, course, dan checkout | P1 | Skenario data-driven (tabel kursus → harga) | ⬜ |
| 1.8.2 | Link silang www ↔ course tidak rusak | P1 | page-health | ✅ |
| 1.8.3 | Nama produk konsisten (Wix Store vs ThriveCart) | P2 | Skenario data | ⬜ |

### 1.9 Migrasi Wix → Next.js (Des 2026)

| # | Item cek | Prio | Cara / tool | Status |
|---|---|---|---|---|
| 1.9.1 | www dilayani app baru (Vercel), apex dan http redirect ke `https://www` | P1 | curl (cek 7 Des) | ✅ manual |
| 1.9.2 | Semua halaman sitemap baru HTTP 200, tanpa soft 404, gambar dan link berfungsi | P1 | page-health | ✅ |
| 1.9.3 | Semua 262 URL lama Wix tetap berfungsi dan mendarat di halaman yang disepakati | P1 | `legacy-redirects.spec.ts` + `data/legacy-wix-redirects.json` | ✅ |
| 1.9.4 | Redirect ke checkout memakai `?product=` yang valid | P1 | `legacy-redirects.spec.ts` | ✅ |
| 1.9.5 | Tidak ada gambar/video yang masih bergantung pada CDN Wix (`static.wixstatic.com`) | P1 | page-health (Low) | ✅ terdeteksi, belum beres |
| 1.9.6 | course.akashayogaacademy.com punya canonical ke www (tidak dianggap duplikat oleh Google) | P2 | curl (cek 7 Des) | ✅ manual |
| 1.9.7 | Pembelian nyata setelah migrasi (kupon 100%) + email notifikasi | P1 | Manual MT-C-06 | ✅ Pass (Erico) |
| 1.9.8 | Tampilan mobile semua halaman/link setelah migrasi | P1 | Manual MT-C-07 | ✅ Pass (Erico) |
| 1.9.9 | Otomasi Zapier → n8n (email, CRM, LMS enrollment) setelah order | P1 | Manual / cek log n8n | 🟡 email notifikasi terbukti jalan (MT-C-06) |
| 1.9.10 | Form lead (kontak, brochure) terkirim ke tujuan baru | P1 | Manual (tidak boleh otomatis di production) | ⬜ |
| 1.9.11 | Search Console: sitemap baru di-submit, coverage dan 404 dipantau 2–4 minggu | P2 | Google Search Console | ⬜ |

---

## 2. Non-functional testing

### 2.1 Performa

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 2.1.1 | Core Web Vitals: LCP < 2,5 s, CLS < 0,1, INP < 200 ms (mobile) | ⬜ | ⬜ | P1 | Lighthouse CI / PageSpeed API / CrUX | Mulai dari 10 halaman jual utama |
| 2.1.2 | Waktu muat checkout (sampai form siap) | 🟡 | 🟡 | P1 | Playwright timing | Saat ini hanya batas timeout 30–60 s |
| 2.1.3 | Ukuran halaman & jumlah request (gambar besar, script pihak ketiga) | ⬜ | ⬜ | P2 | Lighthouse / HAR | |
| 2.1.4 | Performa di jaringan lambat (Slow 4G) | ⬜ | ⬜ | P2 | Lighthouse throttling | |
| 2.1.5 | Load/stress test | n/a | n/a | P3 | — | Wix/Vercel/ThriveCart adalah SaaS. Jangan lakukan load test ke production. |

### 2.2 SEO

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 2.2.1 | Sitemap hanya berisi URL final (200, tanpa redirect) | ✅ | ✅ | P2 | page-health | `sitemapRedirect` (AKS-017) |
| 2.2.2 | robots.txt valid; halaman penting tidak diblokir | ⬜ | ⬜ | P1 | Request + parser | |
| 2.2.3 | `noindex` hanya di halaman yang seharusnya | 🟡 | ⬜ | P1 | | course: 2 halaman wajib noindex ✅. Belum ada cek "halaman jual TIDAK boleh noindex". |
| 2.2.4 | Title & meta description: ada, unik, panjang wajar | 🟡 | 🟡 | P2 | page-health + agregasi | Hanya "title tidak kosong" |
| 2.2.5 | Canonical benar (mengarah ke dirinya / versi utama) | ⬜ | ⬜ | P2 | page-health | |
| 2.2.6 | Satu H1 per halaman, heading berurutan | ⬜ | ⬜ | P3 | page-health | |
| 2.2.7 | Open Graph / Twitter card (gambar share) | ⬜ | ⬜ | P3 | page-health | |
| 2.2.8 | Structured data (Course, Product, FAQ) valid | ⬜ | ⬜ | P3 | Rich Results Test / schema validator | |

### 2.3 Aksesibilitas (WCAG 2.2 AA)

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 2.3.1 | Scan otomatis axe-core di halaman jual & checkout | ⬜ | ⬜ | P1 | `@axe-core/playwright` | Mulai dari severity serious/critical |
| 2.3.2 | Semua tombol/ikon punya nama yang dapat diakses | 🟡 | 🟡 | P1 | axe | Hamburger www tanpa label (AKS-031) |
| 2.3.3 | Alt text gambar | ⬜ | ⬜ | P2 | axe | |
| 2.3.4 | Kontras warna teks/tombol | ⬜ | ⬜ | P2 | axe | |
| 2.3.5 | Navigasi keyboard: Tab mencapai CTA & form, fokus terlihat, tidak ada jebakan fokus di pop-up | 🖐 | 🖐 | P1 | Manual + Playwright keyboard | |
| 2.3.6 | Label form & pesan error terbaca screen reader | 🖐 | 🖐 | P2 | NVDA / VoiceOver | |
| 2.3.7 | Video punya subtitle | 🖐 | 🖐 | P3 | Manual | |

### 2.4 Keamanan (pasif, aman untuk production)

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 2.4.1 | HTTPS di semua halaman, HTTP → HTTPS redirect, tanpa mixed content | 🟡 | 🟡 | P1 | Request + console | Mixed content muncul sebagai console error |
| 2.4.2 | Header keamanan: HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors | ⬜ | ⬜ | P2 | Request header check | www dikontrol Wix (terbatas) |
| 2.4.3 | CSP: saat ini report-only, rencanakan mode enforce | 🟡 | n/a | P2 | Console | AKS-024–030 |
| 2.4.4 | Sertifikat SSL tidak hampir kedaluwarsa (semua subdomain termasuk checkout.) | ⬜ | ⬜ | P1 | Monitoring | |
| 2.4.5 | Pembayaran hanya lewat iframe Stripe/ThriveCart (kartu tidak menyentuh server Akasha) | ✅ | 🖐 | P1 | checkout.spec (course) | www: langkah pembayaran Wix tidak dicapai test otomatis |
| 2.4.6 | Tidak ada data sensitif/API key di source halaman | ⬜ | ⬜ | P2 | Scan HTML | |
| 2.4.7 | Tidak ada open redirect di parameter URL | 🖐 | 🖐 | P3 | Manual | |

### 2.5 Kompatibilitas

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 2.5.1 | Chrome/Edge desktop | ✅ | ✅ | P1 | Chromium | Satu-satunya browser saat ini |
| 2.5.2 | Safari (macOS & iOS) | 🟡 | ⬜ | P1 | `@mobile` iPhone 15 (WebKit) + 🖐 iPhone asli (MT-C-08) | course: halaman jual + checkout di WebKit emulasi iPhone sejak 22 Des 2026. Safari macOS dan iPhone asli belum |
| 2.5.3 | Firefox | ⬜ | ⬜ | P3 | Project `firefox` | |
| 2.5.4 | Android Chrome (viewport HP) untuk flow checkout | ✅ | 🟡 | P1 | `@mobile` Pixel 7 | course: halaman jual → tap Enroll → checkout → Back / ✕, checkout langsung, Slow 4G, JS mati. www (legacy): hanya menu |
| 2.5.5 | Tablet (768–1024 px) | ⬜ | ⬜ | P3 | Viewport | |
| 2.5.6 | **Halaman enrollment tidak blank di HP** (keluhan owner Des 2026): halaman jual + checkout tampil, tidak ada layar "Application error", iframe ThriveCart terlihat dan muat di layar, Back/✕ dari checkout tidak meninggalkan layar putih | ✅ | n/a | P1 | `@mobile` (iPhone 15 + Pixel 7) + 🖐 MT-C-08..12 | Juga mendeteksi hydration error React, file `/_next/static` gagal, scroll ke samping, popup promo Popupsmart. Kasus kadang-kadang: `--repeat-each=5` |
| 2.5.7 | Konten tidak bergantung pada JavaScript cepat (Slow 4G, JS mati) | ✅ | n/a | P2 | `@mobile` Pixel 7 (Chromium saja) | Konten ≤ 8 s di Slow 4G, form checkout ≤ 45 s, h1 + Enroll terlihat tanpa JS |
| 2.5.8 | In-app browser (Instagram, WhatsApp, Facebook) | 🖐 | n/a | P1 | Manual MT-C-10 | Tidak bisa diemulasi dengan andal |

### 2.6 Keandalan & monitoring

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 2.6.1 | Tidak ada JS error/console error di halaman | ✅ | ✅ | P2 | page-health | Low/Info |
| 2.6.2 | Resource first-party tidak 4xx/5xx | ✅ | ✅ | P2 | page-health | AKS-007/008/011 |
| 2.6.3 | Uptime monitoring halaman jual & checkout (5 menitan) | ⬜ | ⬜ | P1 | UptimeRobot / Better Stack | Di luar test suite |
| 2.6.4 | Smoke otomatis terjadwal | ⬜ | ⬜ | P1 | GitHub Actions cron | GUIDE T5 |

### 2.7 Privasi & kepatuhan

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 2.7.1 | Banner cookie tampil untuk pengunjung baru | 🟡 | 🟡 | P1 | SitePage menutupnya | Belum dicek "harus tampil" |
| 2.7.2 | Tracking (Mixpanel/GA/Meta) **tidak** berjalan sebelum consent (pengunjung EU) | ⬜ | ⬜ | P1 | Playwright network log | Risiko GDPR |
| 2.7.3 | Link kebijakan privasi & syarat ada di footer dan checkout | ⬜ | ⬜ | P2 | page-health | |
| 2.7.4 | Kebijakan refund terlihat sebelum bayar | 🖐 | 🖐 | P2 | Manual | |

### 2.8 Analytics & tracking

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 2.8.1 | Mixpanel dimuat sekali per halaman | 🟡 | 🟡 | P2 | Console | AKS-023: dimuat 2× di 62 halaman |
| 2.8.2 | Event klik Enroll / checkout dimulai terkirim | ⬜ | ⬜ | P2 | Playwright network log | |
| 2.8.3 | UTM parameter dibawa sampai ke checkout | ⬜ | ⬜ | P2 | Playwright | Penting untuk atribusi iklan |
| 2.8.4 | Judul checkout per kursus (agar laporan konversi tidak tercampur) | ✅ | n/a | P3 | checkout.spec | AKS-015 |

---

## 3. Visual testing

| # | Item cek | course | www | Prio | Cara / tool | Catatan |
|---|---|---|---|---|---|---|
| 3.1 | Screenshot baseline halaman jual utama (desktop 1366 & HP 390) dan perbandingan otomatis | ⬜ | ⬜ | P1 | Playwright `toHaveScreenshot()` | Mulai ±10 halaman/site. Mask video, carousel, countdown, Elfsight. |
| 3.2 | Screenshot baseline checkout (form kosong) | ⬜ | ⬜ | P1 | `toHaveScreenshot()` | Mask iframe Stripe |
| 3.3 | Tidak ada scroll horizontal di HP (konten melebihi layar) | ⬜ | ⬜ | P1 | Playwright: `scrollWidth > innerWidth` | Murah dan efektif |
| 3.4 | Elemen saling tumpuk / menutupi tombol | 🟡 | 🟡 | P1 | page-health | Hanya untuk CTA (AKS-003) |
| 3.5 | Breakpoint: 360, 390, 768, 1024, 1366, 1920 px | ⬜ | ⬜ | P2 | Viewport loop + screenshot | |
| 3.6 | Teks terpotong / overflow di tombol & kartu harga | ⬜ | ⬜ | P2 | Visual baseline / 🖐 | |
| 3.7 | Gambar: rasio benar, tidak pecah/blur, lazy-load tidak menyisakan ruang kosong | 🟡 | 🟡 | P2 | brokenImage + 🖐 | |
| 3.8 | Font web termuat (tidak fallback ke Times) | ⬜ | ⬜ | P3 | `document.fonts.check()` | |
| 3.9 | Konsistensi brand antar-site: logo, warna, gaya tombol, favicon | 🖐 | 🖐 | P3 | Manual / design review | |
| 3.10 | Header sticky / chat widget / cookie banner tidak menutupi CTA di HP | 🟡 | 🟡 | P2 | trial click + screenshot | |

---

## 4. Roadmap implementasi yang disarankan

| Fase | Isi | Item checklist | Kebutuhan |
|---|---|---|---|
| **0. Fondasi** (sekarang) | Baseline run per site pada struktur baru, kesepakatan severity & exit criteria | 0.1–0.12 | Tidak ada |
| **1. Celah fungsional P1** | ThriveCart direct links (1.3.7), harga & tanggal (1.1.7, 1.1.8, 1.8.1), tampilan form tanpa submit (1.6.1–1.6.2), tabel redirect www (1.2.9), noindex checkout www (1.4.7) | 1.x | Hanya kode (lihat [ADDING-TESTS](ADDING-TESTS.md)) |
| **2. Non-fungsional murah** | Scan axe-core, cek scroll horizontal di HP, header keamanan, canonical/meta, tracking sebelum consent | 2.2, 2.3.1, 2.4.2, 2.7.2, 3.3 | `npm i -D @axe-core/playwright` |
| **3. Visual regression** | Baseline screenshot 10 halaman/site × 2 viewport + checkout | 3.1, 3.2, 3.5 | Folder baseline per site, aturan masking |
| **4. Browser & performa** | Project WebKit + Pixel untuk flow checkout, Lighthouse CI untuk 10 halaman | 2.1, 2.5 | Lighthouse CI atau PageSpeed API key |
| **5. Transaksi uji** | Pembelian end-to-end di mode test, email, akses LMS | 1.4.8–1.4.11, 1.5.x | Izin & data uji (0.4, 0.5) |
| **6. Otomasi jadwal** | Smoke harian, run penuh mingguan, notifikasi Discord | 2.6.3, 2.6.4 | GitHub repo + Actions |

Setiap kali sebuah item diimplementasikan, ubah statusnya di file ini ke ✅/🟡, lalu catat spec atau file yang mengujinya di kolom "Cara / tool".
