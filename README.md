# Reramu Coffee House — Point of Sale (POS) & Financial Analytics

Aplikasi web Point of Sale (POS) modern untuk coffee shop dibangun dengan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Recharts**, **Lucide Icons**, dan dukungan **Supabase (PostgreSQL)** serta penyimpanan lokal JSON.

## Fitur Utama
- **Layar Kasir POS:** Katalog menu (`Coffee`, `Non-Coffee`, `Pastry`, `Main Course`), pencarian & filter, pop-up modifier (`Hot/Ice`, `Regular/Large`, tingkat gula, `Fresh Milk / Oat Milk`, catatan), voucher/diskon, PB1 10%, pembayaran (`Tunai`, `QRIS`, `Kartu`), dan struk thermal (`58mm`/`80mm`) + kirim via WhatsApp.
- **Open Bill & Split Bill:** Simpan pesanan meja (bayar nanti), tambah item ke bill berjalan, serta Split Bill per item.
- **Manajemen Menu, Resep (HPP) & Stok:** CRUD menu beserta foto, komposisi bahan baku untuk kalkulasi HPP & margin laba kotor otomatis, serta Low Stock Alert.
- **Dashboard Analitik & Laba Rugi (P&L):** KPI harian, grafik tren Omset Kotor vs HPP vs Laba Bersih (7 hari / 30 hari / rentang khusus), laporan Laba Rugi otomatis, input pengeluaran operasional, Pie Chart kategori, Top 5 menu terlaris, dan Export CSV.
- **Manajemen Shift, Riwayat Transaksi & Staff:** Buka/tutup kasir dengan selisih kas, riwayat transaksi + Void/Refund dengan PIN Manager (`123456`), serta manajemen akun staff (`OWNER` / `KASIR`).

## Cara Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

### Akun Demo Awal
- **Owner / Manager:** username `owner`, password `reramu-owner`
- **Kasir Outlet:** username `kasir`, password `reramu-kasir`
- **PIN Manager (Void/Refund):** `123456`

## Cara Deploy Online (Supabase + Vercel)
1. Buat proyek baru di Supabase lalu jalankan isi `database/schema.sql` di **SQL Editor**.
2. Push repository ini ke GitHub (private).
3. Import ke Vercel dan isi Environment Variables mengacu pada `.env.example` (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, `MANAGER_PIN`).
4. Deploy — pada akses pertama, tabel Supabase otomatis terisi data awal.
