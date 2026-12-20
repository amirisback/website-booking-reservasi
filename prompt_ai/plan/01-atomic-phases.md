# Atomic Phase Plan — Villa Arunika Ubud

Platform Booking & Reservasi mandiri untuk boutique villa & retreat di Ubud, Bali. Dibangun dengan Next.js 16 (App Router), React 19, TypeScript strict mode, Tailwind CSS v4, dan Serwist PWA.

## Phase 1 — Cleanup, Config & Design System
- Hapus rute demo `src/app/demo-encryption/`.
- Perbarui `e2e/app.test.ts` (hapus import & test demo-encryption, sesuaikan assertion manifest ke `"Villa Arunika Ubud"`).
- Perbarui `playwright/app.browser.ts` agar memverifikasi alur utama booking/layanan, bukan demo-encryption.
- Perbarui `.env`, `next.config.ts` (konfigurasi SVG aman untuk `next/image`), `src/app/manifest.ts`, `src/app/sitemap.ts`, `src/lib/seo.ts`.
- Terapkan design tokens **Tropical Calm Forest & Warm Teak** (`--primary: #14532d`, dark `#86efac`, `--warm: #b45309`, `--background: #faf9f5` / dark `#0a0f0c`, serta status kalender Tersedia / Terbatas / Penuh) di `src/app/globals.css`.
- Pastikan `ThemeSwitcher` dan `LanguageSwitcher` tetap tersimpan di repo namun tidak ditampilkan di UI utama.

## Phase 2 — Data Layer, Booking Engine & Unit Tests
- Tambah data dummy JSON di `src/data/`:
  - `units.json` (katalog villa/suite & paket retreat dengan tarif weekday/weekend, kapasitas, fasilitas, durasi)
  - `addons.json` (spa Bali, floating breakfast, airport pickup, yoga privat, makan malam romantis)
  - `availability.json` (konfigurasi status awal, tanggal terbatas/penuh, aturan DP 40% & slot check-in/check-out)
  - `seed-bookings.json` (reservasi awal untuk pengujian `/cek-booking` dan simulasi jadwal terisi)
  - `reviews.json` (ulasan tamu dan perbandingan biaya booking langsung vs OTA)
- Bangun `src/types/booking.ts` untuk seluruh tipe TypeScript strict.
- Bangun `src/lib/booking-engine.ts` (validasi anti-double booking, deteksi overlap rentang tanggal, kalkulasi tarif weekday/weekend per malam, add-on, DP 40% vs lunas, generasi kode booking unik, format IDR & URL WhatsApp).
- Bangun `src/lib/booking-storage.ts` untuk persistensi reservasi baru di `localStorage` secara aman (hydration-safe).
- Tulis unit tests komprehensif di `src/lib/__tests__/booking-engine.test.ts`.

## Phase 3 — Visual Assets, i18n & Shared UI Components
- Buat ilustrasi SVG arsitektural lokal bernuansa Ubud di `public/images/` (dirender dengan `next/image`).
- Sinkronisasi penuh kunci translasi `src/dictionaries/id.json` dan `src/dictionaries/en.json` tanpa menghilangkan key bawaan template.
- Buat ikon inline kustom di `src/app/_components/icons.tsx` (tanpa package tambahan).
- Bangun shared components:
  - `src/app/_components/site-header.tsx` (navigasi responsif mobile-first)
  - `src/app/_components/site-footer.tsx`
  - `src/app/_components/availability-calendar.tsx` (kalender interaktif Tersedia / Terbatas / Penuh + anti-double booking)
  - `src/app/_components/booking-summary.tsx` (ringkasan tarif, weekday/weekend breakdown, add-on, DP vs Lunas)
  - `src/app/_components/quick-check-widget.tsx` (widget quick-check ketersediaan di homepage)

## Phase 4 — Pages & Complete User Flows
- `/` — Homepage (hero + quick-check availability widget -> `/booking?unit=&checkIn=&checkOut=&guests=`, highlight villa/suite, keunggulan booking langsung vs OTA, galeri lokal, ulasan tamu).
- `/layanan` — Katalog villa/suite & retreat packages lengkap dengan filter kategori, fasilitas, kapasitas/durasi, tarif weekday/weekend, indikator ketersediaan, dan CTA "Pesan Sekarang".
- `/booking` — Multi-step wizard (Pilih Unit -> Kalender Ketersediaan & Slot Check-in/out + Add-on -> Data Pemesan -> Opsi Bayar DP 40% / Lunas -> Konfirmasi instan tersimpan ke `localStorage`, tanggal langsung terkunci).
- `/konfirmasi/[kode]` — Kode booking unik, detail unit & jadwal, rincian DP vs sisa pelunasan, instruksi check-in, tombol cetak tiket (`window.print()`) dan kirim ke WhatsApp.
- `/cek-booking` — Form pencarian reservasi berdasarkan kode booking atau nomor HP (menggabungkan seed JSON + reservasi `localStorage`).

## Phase 5 — Verification & Deployment Push
- Jalankan `bun run format`
- Jalankan `bun run typecheck`
- Jalankan `bun run lint`
- Jalankan `bun test`
- Jalankan `bun run build`
- Commit bersih & push ke `origin master`.
