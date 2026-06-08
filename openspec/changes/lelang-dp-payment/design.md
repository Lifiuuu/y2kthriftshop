## Context

AgriDirect menggunakan Next.js App Router + Supabase untuk autentikasi dan storage. Database menggunakan PostgreSQL via Supabase dengan tabel `bids` yang sudah memiliki kolom `payment_status`, `dp_amount`, dan `dp_receipt_url`. Alur lelang saat ini langsung membuat Order setelah customer menerima tawaran, tanpa verifikasi finansial awal.

## Goals / Non-Goals

**Goals:**
- Menambah modal DP payment di sisi customer dengan upload bukti transfer ke Supabase Storage
- Menampilkan badge status DP dan modal verifikasi di sisi supplier berdasarkan `payment_status`
- Menggunakan Supabase client langsung (bukan Laravel API) untuk operasi tabel `bids` dan storage upload
- Semua interaksi UI menggunakan loading state agar tombol tidak bisa diklik dua kali

**Non-Goals:**
- Tidak mengubah alur pesanan (`orders`) atau sistem pembayaran penuh yang sudah ada
- Tidak membuat backend API baru — hanya memanfaatkan Supabase client
- Tidak implementasi notifikasi real-time (websocket/push)

## Decisions

**1. Supabase Direct vs Laravel API**
- Dipilih: Supabase client langsung untuk upload storage dan UPDATE tabel `bids`
- Alasan: Tabel `bids` belum memiliki endpoint Laravel API khusus untuk DP. Supabase client sudah tersedia di `@/lib/supabase` dan lebih sederhana untuk PATCH satu row.

**2. State management: useState lokal di hooks**
- Dipilih: State DP disimpan di `useConsumerLelang.ts` dan `useSupplierLelang.ts`
- Alasan: Konsisten dengan pola yang sudah ada, tidak perlu context/redux baru.

**3. Upload path di Storage**
- Format: `dp/{bidId}-{timestamp}.{ext}`
- Alasan: Path unik mencegah collision, mudah di-trace ke bid ID tertentu.

**4. Status enum `payment_status`**
- `menunggu_dp` → Customer belum bayar (default)
- `menunggu_verifikasi_dp` → Customer sudah upload bukti, menunggu supplier verifikasi
- `dp_dibayar` → Supplier sudah konfirmasi, pesanan diproses

## Risks / Trade-offs

- [Risk] Upload gagal di tengah jalan tapi row `bids` sudah terupdate → Mitigation: Update tabel hanya setelah URL berhasil didapat
- [Risk] Supabase Storage policy publik membuat URL bukti transfer bisa diakses siapa saja → Mitigation: Path diacak dengan timestamp; untuk production gunakan private bucket dengan signed URL
- [Risk] Customer supplier melihat tabel `bids` milik pihak lain → Mitigation: Query difilter dengan `store_id` milik supplier yang login
