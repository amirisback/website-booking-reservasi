## 🧠 Context

- **Nama Website:** Diserahkan ke AI (sesuai contoh barbershop / klinik gigi & kecantikan / kos eksklusif / villa / rental mobil & kamera)
- **Jenis Website:** Website Booking & Reservasi
- **Bentuk:** Kalender ketersediaan jadwal/kamar/unit, pilihan layanan, dan sistem DP/konfirmasi.
- **Alasan:** Menghilangkan chat admin bolak-balik untuk tanya jadwal kosong, cegah double booking, dan hindari komisi OTA.
- **Cocok Untuk:** Barbershop, klinik gigi/kecantikan, kos eksklusif, villa, rental mobil/kamera.
- **Objective:** Membangun website Booking & Reservasi mandiri dengan kalender ketersediaan jadwal/unit, pilihan layanan, perhitungan DP otomatis, dan konfirmasi instan tanpa perlu tanya admin bolak-balik atau potongan komisi OTA.
- **Project Base:** Repository ini (`Init-nextjs-app`) — sudah ter-setup dengan Next.js 16, Tailwind CSS v4, TypeScript strict, Serwist PWA
- **Target Audience:** Pelanggan yang ingin mengecek ketersediaan jadwal/unit secara transparan dan langsung mengamankan slot booking secara online.
- **Tujuan Bisnis:** Menghilangkan chat admin berulang untuk cek jadwal kosong, mencegah risiko double booking, dan meningkatkan margin dengan menghindari komisi OTA.

## 📋 Requirements

### Halaman yang dibutuhkan

1. **Homepage** (`/`) — Hero dengan widget quick-check ketersediaan, highlight layanan/unit, keunggulan booking langsung (harga terbaik tanpa biaya OTA), galeri, dan ulasan.
2. **Daftar Layanan / Unit** (`/layanan`) — Katalog layanan/kamar/unit lengkap dengan foto, spesifikasi/fasilitas, durasi, harga, dan indikator ketersediaan.
3. **Alur Booking & Kalender** (`/booking`) — Wizard multi-langkah: Pilih Layanan/Unit -> Pilih Tanggal & Slot Waktu pada Kalender Ketersediaan -> Isi Data Pemesan -> Pilih Opsi Bayar DP / Lunas -> Konfirmasi.
4. **Konfirmasi & Tiket Booking** (`/konfirmasi/[kode]`) — Menampilkan kode reservasi unik, detail jadwal/unit, status DP, instruksi kehadiran/check-in, dan tombol simpan/cetak atau kirim bukti ke WhatsApp.
5. **Cek Status Reservasi** (`/cek-booking`) — Form pencarian berdasarkan kode booking/nomor HP untuk melihat status reservasi.

### Fitur Utama
- [ ] Kalender ketersediaan interaktif (tampilkan status Tersedia, Terbatas, dan Penuh/Booked)
- [ ] Validasi anti-double booking (slot yang sudah terpesan otomatis disabled)
- [ ] Pilihan layanan/unit beserta add-on tambahan dan kalkulasi harga otomatis
- [ ] Sistem pembayaran DP (persentase DP vs bayar lunas) dengan simulasi konfirmasi instan
- [ ] Generasi kode booking unik & halaman cek status reservasi

### Desain & UI

- **Style:** Clean Hospitality / Service Booking — Serahkan ke AI sesuaikan dengan Thema Website
- **Color Palette:** Tenang, premium, dengan indikator warna status jadwal yang sangat jelas — Serahkan ke AI sesuaikan dengan Thema Website
- **Typography:** Gunakan Geist (sudah setup) atau font lain dari Google Fonts
- **Layout:** Mobile-first, responsive
- **Dark Mode:** Wajib support

### Referensi Web
- Platform reservasi langsung (direct booking) dengan alur pilih tanggal-slot yang cepat, transparan, dan bebas hambatan di mobile.
