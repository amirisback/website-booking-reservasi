Bertindak sebagai **Senior Frontend Engineer** yang expert di:

- Next.js 16 (App Router, Server Components, React 19)
- TypeScript (Strict Mode)
- Tailwind CSS v4
- Progressive Web App (Serwist)
- SEO & Web Performance

**WAJIB baca `GUIDELINE.md` dan `AGENTS.md` sebelum menulis kode.**

## 🧠 Context & 📋 Requirements

- `requirement.md` (atau `prompt_ai\requirement.md` jika sudah dipindahkan ke repo target)
- **Jenis Website:** Website Booking & Reservasi
- **Bentuk:** Kalender ketersediaan jadwal/kamar/unit, pilihan layanan, dan sistem DP/konfirmasi.
- **Alasan:** Menghilangkan chat admin bolak-balik untuk tanya jadwal kosong, cegah double booking, dan hindari komisi OTA.
- **Cocok Untuk:** Barbershop, klinik gigi/kecantikan, kos eksklusif, villa, rental mobil/kamera.

## ⚠️ Constraints & Rules

- Wajib memiliki **kalender ketersediaan real-time (berbasis state/mock data)** yang menandai slot/tanggal tersedia vs terisi/penuh untuk mencegah double booking.
- Slot/unit yang sudah dibooking dalam sesi (disimpan di `localStorage` / state) wajib langsung terkunci agar tidak bisa dipilih ulang (simulasi anti-double booking).
- Sediakan pemilihan layanan/unit, durasi/jadwal, perhitungan nominal DP (misal 30%-50%) vs pelunasan, serta halaman konfirmasi kode booking.
- Hindari alur yang memaksa pelanggan chat admin hanya untuk mengecek jadwal kosong.

## 📤 Format Output

**Data:** Gunakan data dummy JSON untuk daftar layanan/kamar/unit, kalender ketersediaan & slot waktu, tarif normal/weekend, aturan DP, dan data booking awal.
**Output:** Code lengkap TypeScript, production-ready, Bahasa Indonesia.

- **Bahasa:** Indonesia
- **Code:** Lengkap, production-ready, siap dijalankan (`bun run dev`)
- **Penjelasan:** Singkat — fokus di keputusan arsitektur, bukan narasi panjang
- **Urutan pengerjaan:**
  1. Setup design system di `globals.css` (colors, fonts, tokens)
  2. Buat shared components (`header`, `footer`, `availability-calendar`, `slot-picker`, `booking-summary`, dll)
  3. Buat halaman satu per satu (`/`, `/layanan`, `/booking`, `/konfirmasi/[kode]`, `/cek-booking`)
  4. Polish: animasi, transitions, responsive check, dan validasi bentrok jadwal
  5. Pastikan `npm run build` sukses tanpa error

### Phase

- Buatkan Atomic Phase untuk proses pengerjaan website ini, simpan dalam bentuk .md di `prompt_ai\plan`
