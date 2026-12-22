# Test Case Manual

Skenario yang tidak boleh atau tidak bisa diotomatiskan: pembelian uji, perangkat asli, email, dan penilaian visual.
Cara menambah: tambahkan satu baris ke tabel site yang sesuai dengan ID berikutnya. Setiap eksekusi dicatat di tabel **Hasil eksekusi**.

**Prioritas:** P1 = memengaruhi penjualan · P2 = kualitas · P3 = nice to have
**Prasyarat transaksi:** jangan menjalankan test case bertanda 💳 sebelum ada izin dan data uji (TESTING-CHECKLIST 0.4).

## course.akashayogaacademy.com

| ID | Judul | Prio | Prasyarat | Langkah | Hasil yang diharapkan | Otomatis? | Checklist |
|---|---|---|---|---|---|---|---|
| MT-C-01 💳 | Pembelian uji 200h Essential sampai thank-you | P1 | ThriveCart mode test, kartu uji Stripe | 1. Buka `/200h-essential` 2. Klik Enroll 3. Isi data uji + kartu `4242…` 4. Bayar | Halaman thank-you tampil, order muncul di ThriveCart (test), email konfirmasi diterima | Tidak | 1.5.1, 1.5.2 |
| MT-C-02 💳 | Akses LMS setelah pembelian uji | P1 | MT-C-01 selesai | Login dengan email uji di online.akashayogaacademy.com | Kursus yang dibeli muncul dan bisa dibuka | Tidak | 1.5.3 |
| MT-C-03 | Checkout di iPhone Safari | P1 | iPhone asli | Buka `/checkout?product=premium` di Safari, scroll form, tap field | Form bisa diisi, keyboard tidak menutupi tombol Pay, Apple Pay (jika diaktifkan) muncul | Sebagian (Chromium HP) | 2.5.2, 1.4.11 |
| MT-C-04 | Navigasi keyboard sampai tombol Pay | P2 | Desktop | Dari halaman course tekan Tab berulang sampai checkout | Fokus selalu terlihat, Enroll dan Pay bisa dicapai tanpa mouse | Tidak | 2.3.5 |
| MT-C-05 | Halaman extension baru: tiap tombol membuka produk ThriveCart yang sesuai | P1 | — | Buka `/200-hour-course-access-extension`, `/support-extension-program-200hr`, `/300-hour-support-extension-program`, `/300-hr-online-current-students-payment-plan`; klik setiap tombol | Nama & durasi produk di ThriveCart sesuai teks tombol | Rencana (GUIDE T3) | 1.3.7 |
| MT-C-06 💳 | Pembelian nyata enrollment course dengan kupon 100% | P1 | Kupon 100% dari pemilik toko, email uji | 1. Buka halaman course 2. Klik Enroll 3. Isi data uji 4. Masukkan kupon 100% 5. Selesaikan order | Order 0 USD berhasil, halaman thank-you tampil, email notifikasi diterima | Tidak | 1.5.1, 1.5.2 |
| MT-C-07 | Tampilan mobile: semua link dan layout | P1 | HP asli atau DevTools 390 px | Buka setiap halaman di menu & footer, klik semua link | Layout sesuai di layar HP, semua link menuju halaman yang benar | Sebagian (navigasi desktop) | 2.5 |
| MT-C-08 | iPhone Safari: halaman jual → Enroll → checkout tidak blank | P1 | iPhone asli, Safari, tab privat | Untuk `/200h-essential`, `/200h-premium`, `/80h-yin`, `/300h-ytt`, `/kundalini-india`: buka halaman, tunggu 15 s (popup promo boleh ditutup dengan ✕), tap Enroll, tunggu form. Ulangi 3× per halaman, di Wi-Fi **dan** data seluler | Halaman jual dan form checkout selalu tampil; tidak pernah layar putih / "Application error". Bila blank: rekam layar, catat jam, jaringan, versi iOS | Sebagian (`@mobile` WebKit) | 2.5.2, 2.5.6 |
| MT-C-09 | Android Chrome: flow yang sama dengan MT-C-08 | P1 | HP Android asli, Chrome, mode Incognito | Langkah sama dengan MT-C-08 | Sama dengan MT-C-08 | Sebagian (`@mobile` Pixel 7) | 2.5.4, 2.5.6 |
| MT-C-10 | Link kursus dibuka dari in-app browser | P1 | Instagram, WhatsApp, Facebook terpasang | Kirim link `/200h-essential` dan `/checkout?product=essential` lewat DM/chat, tap dari dalam app → Enroll → tunggu form | Halaman dan form ThriveCart tampil di browser bawaan app (tidak blank, field Stripe muncul) | Tidak | 2.5.8 |
| MT-C-11 | Back, swipe-back dan pindah aplikasi | P1 | iPhone + Android asli | 1. Halaman jual → Enroll → swipe-back / tombol Back 2. Buka checkout → pindah ke app lain 2 menit → kembali 3. Kunci layar 2 menit → buka lagi | Halaman jual tampil lagi dan Enroll bisa di-tap; checkout tetap tampil (tidak putih) setelah kembali ke browser | Sebagian (`@mobile`: Back dan ✕) | 2.5.6 |
| MT-C-12 | Ambil bukti saat blank terjadi | P1 | Mac + kabel (iPhone) atau PC + kabel USB (Android) | iPhone: Safari Mac → Develop → [nama iPhone] → halaman. Android: `chrome://inspect` di PC. Salin error Console dan request merah di Network | Bukti (screenshot console/network, jam, URL) dilampirkan ke laporan untuk tim web | Tidak | 2.5.6 |

## www.akashayogaacademy.com

| ID | Judul | Prio | Prasyarat | Langkah | Hasil yang diharapkan | Otomatis? | Checklist |
|---|---|---|---|---|---|---|---|
| MT-W-01 | Menu hamburger di HP | P1 | HP asli atau DevTools 390 px | Buka homepage, tap ikon menu, buka 3 item menu | Menu terbuka, semua link menuju halaman yang benar | Tidak (AKS-031) | 1.2.2 |
| MT-W-02 | "Go to the app" di halaman challenge | P3 | Desktop + HP | Buka challenge page, klik "Go to the app" | Desktop: halaman undangan Fit by Wix. HP: aplikasi/store terbuka. Tidak ada 404. | Tidak (AKS-005) | 1.7.5 |
| MT-W-03 💳 | Pembelian uji produk Wix dengan kupon 100% | P1 | Kupon uji dari pemilik toko | Product page → Add to Cart → checkout → isi data uji → kupon → selesai | Order 0 USD tercatat, email konfirmasi diterima, order dibatalkan setelahnya | Tidak | 1.4.9, 1.5.1 |
| MT-W-04 | Isi halaman promo sesuai produk | P2 | — | Buka `/200-hr-online-enroll-now-special`, baca kartu paket & FAQ | Harga, paket, dan FAQ membahas kursus 200h online (bukan retreat lain) | Sebagian (CTA saja) | 1.1.9 |
| MT-W-05 | Konsistensi brand www ↔ course | P3 | — | Bandingkan header, logo, warna tombol, font di homepage kedua site | Terlihat sebagai satu brand | Tidak | 3.9 |

## Hasil eksekusi

| Tanggal | ID | Tester | Perangkat / browser | Status (Pass/Fail/Blocked) | Catatan / link temuan | Bukti |
|---|---|---|---|---|---|---|
| 2026-12-03 | MT-W-02 | Claude (Playwright, klik sungguhan) | Chromium desktop 1366 | Pass | Membuka apps.wix.com Fit by Wix di tab baru (2/2 percobaan). Versi HP belum dicek. | [review 3 Des](../reviews/2026-12-03-sitemap-and-findings-review/README.md) |
| s.d. 2026-12-07 | MT-C-06 | Erico | — | Pass | 3 order enrollment nyata dengan kupon 100%, semua berhasil sesuai harapan, email notifikasi diterima. Order 0 USD perlu dibatalkan/ditandai test di ThriveCart. | — |
| s.d. 2026-12-07 | MT-C-07 | Erico | HP | Pass | Semua link dicoba, tampilan sudah sesuai. | — |
| | | | | | | |
