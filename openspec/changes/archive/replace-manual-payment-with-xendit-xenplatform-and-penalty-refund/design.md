## Context

AgriDirect adalah platform B2B/B2C agrikultur dengan dua mode pembelian: Catalog (Spot Market) dan Bidding (RFQ). Saat ini, pesanan non-COD menggunakan alur simulasi manual: backend langsung mengubah `payment_status = 'paid'` tanpa verifikasi nyata, dan ada endpoint `POST /api/orders/{id}/confirm-payment` yang bersifat dummy. Saldo supplier dikelola via field `wallet_balance` di tabel `stores`. Tidak ada mekanisme escrow, tidak ada split payment otomatis ke platform, dan tidak ada alur penyelesaian sengketa terstruktur.

Stack: Laravel 11 (backend API), Next.js 14 App Router (frontend), Supabase (PostgreSQL + Auth), Railway (deployment).

## Goals / Non-Goals

**Goals:**
- Mengganti sepenuhnya payment flow manual dengan Xendit Invoice API (Sandbox).
- Mengimplementasikan xenPlatform: setiap Supplier yang diverifikasi mendapat Xendit Sub-Account; platform memotong Rp10.000 (admin_fee Rp8.000 + service_fee Rp2.000) via `fees` parameter invoice.
- Mengimplementasikan escrow: dana pembayaran ditahan di Sub-Account Supplier sampai Customer konfirmasi penerimaan.
- Membuat alur disbursement normal: saat barcode scan / tombol "Pesanan Diterima" → update `escrow_balance` → `active_balance`.
- Membuat alur refund + denda: Admin approval → Xendit disbursement ke Customer + debit `active_balance` Supplier sebesar Rp15.000.
- Menyediakan UI baru di Checkout (fee breakdown), Order Detail (tombol terima/komplain), Dashboard Supplier (saldo), Dashboard Admin (dispute table).
- Membuat `XENDIT_SETUP_GUIDE.md` di root project.
- Semua pekerjaan di branch `lifia`.

**Non-Goals:**
- Implementasi Xendit Production mode (hanya Sandbox).
- Refund parsial (partial refund) — hanya full refund.
- Integrasi Xendit untuk alur Bidding/RFQ (hanya Catalog/Spot Market untuk MVP ini).
- Implementasi auto-disbursement terjadwal (misal cron release) — release funds dipicu manual oleh Customer.
- Xendit Sub-Account KYC document upload — cukup create sub-account dengan data profile.

## Decisions

### D1: Menggunakan Xendit Invoice API (bukan Payment Link atau Direct API)

**Keputusan**: Gunakan `POST /v2/invoices` Xendit dengan parameter `for-user-id` (Sub-Account ID Supplier) dan `fees` untuk split payment.

**Alasan**: Invoice API mendukung multiple payment channels (VA, QRIS, e-wallet) dalam satu endpoint, mendukung `for-user-id` header untuk xenPlatform escrow, dan mendukung `fees` array untuk platform fee extraction otomatis. Alternatif Payment Link kurang fleksibel untuk split payment. Direct API membutuhkan sertifikasi tambahan.

### D2: Escrow via xenPlatform Sub-Account (bukan Xendit Escrow API terpisah)

**Keputusan**: Dana mengalir ke Sub-Account Supplier (`for-user-id`), bukan ke Master Account. Platform fee ditarik via `fees`. Disbursement manual via Xendit Disbursement API saat "Pesanan Diterima".

**Alasan**: xenPlatform (`for-user-id` + `fees`) adalah pola resmi Xendit untuk marketplace. Dana terisolasi per Supplier secara native. Tidak perlu `Xendit Escrow` produk terpisah yang lebih kompleks.

### D3: Saldo Internal (tidak hanya bergantung pada Xendit Balance)

**Keputusan**: Simpan `escrow_balance` dan `active_balance` di tabel `stores` sebagai cermin internal saldo Xendit.

**Alasan**: Memungkinkan tampilan saldo instan di dashboard tanpa hit Xendit API setiap request. Juga memudahkan potongan denda (debit `active_balance` secara lokal) yang tidak perlu melalui Xendit. Saldo Xendit adalah sumber kebenaran untuk pencairan nyata; saldo internal hanya untuk display & audit trail.

### D4: Refund via Xendit Disbursement (bukan Xendit Refund API)

**Keputusan**: Untuk refund ke Customer, gunakan `POST /disbursements` Xendit (transfer ke bank/e-wallet Customer yang diisi saat mengajukan komplain), bukan Xendit Invoice Refund.

**Alasan**: Xendit Invoice Refund memerlukan pembayaran sudah lunas dan memiliki batasan kanal tertentu. Disbursement API lebih fleksibel, mendukung semua bank dan e-wallet, dan sudah tersedia di Sandbox. Customer mengisi rekening tujuan saat mengajukan komplain.

### D5: Webhook Token Validation (bukan signature HMAC)

**Keputusan**: Validasi webhook dengan mencocokkan header `x-callback-token` dengan `XENDIT_WEBHOOK_TOKEN` dari `.env`.

**Alasan**: Xendit Sandbox menggunakan callback token (bukan HMAC signature seperti Stripe). Lebih sederhana untuk Sandbox/development. Di production, upgrade ke signature validation.

### D6: COD flow tidak berubah secara fundamental

**Keputusan**: COD tidak memanggil Xendit API sama sekali. `admin_fee = 0`, `service_fee = Rp2.000` (tidak dibebankan ke total, hanya dicatat). Status langsung `processing`.

**Alasan**: COD adalah pembayaran tunai di tempat, tidak perlu payment gateway. Menjaga simplisitas untuk Supplier yang melayani area pedesaan dengan konektivitas terbatas.

### D7: XenditService sebagai Facade

**Keputusan**: Buat `App\Services\XenditService` yang membungkus Xendit PHP SDK. Controller tidak memanggil SDK langsung.

**Alasan**: Memudahkan unit testing (mock service), mengurangi duplikasi konfigurasi, dan mengisolasi perubahan SDK di satu tempat.

## Risks / Trade-offs

- **[Risk] Webhook missed/delayed** → Mitigation: Tampilkan status "menunggu pembayaran" di UI dengan polling setiap 30 detik; Xendit retry webhook otomatis 5x.
- **[Risk] Saldo internal tidak sinkron dengan Xendit** → Mitigation: Saldo internal hanya diupdate via webhook (single source of truth event). Tambahkan log setiap mutasi.
- **[Risk] Supplier belum punya Sub-Account saat checkout** → Mitigation: Validasi `xendit_sub_account_id` di `OrderController::store` sebelum membuat invoice; return error `503` jika belum ada.
- **[Risk] Disbursement gagal (rekening Customer salah)** → Mitigation: Xendit Disbursement API return error detail; Admin melihat status refund di dashboard. Admin bisa re-trigger.
- **[Risk] Branch `lifia` conflict dengan `main`** → Mitigation: Semua pekerjaan di branch `lifia`. PR ke `main` di-review terpisah.
- **[Trade-off] Saldo internal bisa lag** → Penerimaan: Acceptable untuk MVP. Dapat ditambahkan background job sync di iterasi berikutnya.

## Migration Plan

1. **Tidak ada `php artisan migrate` otomatis**. Developer menjalankan manual setelah review.
2. Urutan migrasi: 
   - `add_xendit_fields_to_stores_table`
   - `add_xendit_fields_to_orders_table`
   - `create_refunds_table`
   - `create_store_penalties_table`
3. Migrasi bersifat additive (`addColumn`) — tidak ada kolom lama yang dihapus. Aman dijalankan ke Supabase production tanpa downtime.
4. Endpoint `POST /api/orders/{id}/confirm-payment` dihapus dari routes. Jika ada client lama yang memanggil endpoint ini, akan menerima 404.
5. Halaman `/dashboard/pesanan/[id]/bayar` diganti redirect ke `payment_url` Xendit (bukan halaman internal lagi).

## Open Questions

- Apakah `service_fee` Rp2.000 untuk COD juga perlu dicatat di database? (Saat ini keputusan: dicatat tapi tidak dibebankan ke `total_price` Customer COD.)
- Apakah Admin bisa mengubah jumlah denda (bukan fixed Rp15.000)? (Saat ini: hardcoded Rp15.000.)
- Apakah Customer bisa mengajukan komplain lebih dari sekali per pesanan? (Saat ini: satu komplain per pesanan, jika sudah ada refund aktif maka ditolak.)
