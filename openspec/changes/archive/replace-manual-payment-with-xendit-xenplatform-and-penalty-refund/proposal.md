## Why

AgriDirect saat ini menggunakan sistem pembayaran manual (upload bukti transfer, konfirmasi manual oleh Supplier/Admin) yang rawan fraud, lambat, dan tidak scalable. Migrasi ke Xendit dengan pola xenPlatform (escrow + split payment) memberikan verifikasi pembayaran otomatis, keamanan transaksi melalui escrow, dan alur penyelesaian sengketa terstruktur, sekaligus mengeliminasi sepenuhnya proses manual yang ada.

## What Changes

- **HAPUS** endpoint `POST /api/orders/{id}/confirm-payment` (konfirmasi bayar manual/simulasi).
- **HAPUS** halaman `/dashboard/pesanan/[id]/bayar` (manual payment page) beserta logikanya.
- **HAPUS** field `payment_receipt_url` (bukti transfer manual) di mana pun digunakan.
- **TAMBAH** integrasi Xendit PHP SDK (`xendit/xendit-php`) di backend Laravel.
- **TAMBAH** pembuatan Sub-Account Xendit otomatis saat Supplier di-approve Admin (xenPlatform onboarding).
- **TAMBAH** logika Create Invoice Xendit di `OrderController::store` untuk `payment_method != cod`.
- **TAMBAH** endpoint `POST /api/webhooks/xendit` untuk menangkap event `invoice.paid` dari Xendit.
- **TAMBAH** endpoint `POST /api/orders/{id}/release-funds` (dipanggil saat "Pesanan Diterima") untuk disbursement dari escrow ke Saldo Aktif Supplier.
- **TAMBAH** endpoint `POST /api/orders/{id}/refund` (Admin only) untuk refund ke Customer + potong denda Supplier.
- **TAMBAH** migrasi database baru: kolom `xendit_sub_account_id`, `active_balance`, `escrow_balance` pada `stores`; kolom `payment_url`, `admin_fee`, `service_fee`, status baru `komplain` & `refunded` pada `orders`; tabel baru `refunds` dan `store_penalties`.
- **MODIFY** Checkout UI: tampilkan rincian Admin Fee (Rp8.000) & Service Fee (Rp2.000); tombol "Bayar" redirect ke `payment_url` Xendit.
- **MODIFY** Order Detail UI (Customer): tambah tombol "Pesanan Diterima" (trigger release funds) & "Ajukan Pengembalian" (modal refund form).
- **TAMBAH** UI "Saldo Keuangan" di Dashboard Supplier: Saldo Tertahan, Saldo Aktif, Riwayat Denda.
- **TAMBAH** Tabel "Penyelesaian Sengketa" di Dashboard Admin beserta tombol "Setujui Refund".
- **TAMBAH** `XENDIT_SETUP_GUIDE.md` di root project.

## Capabilities

### New Capabilities

- `xendit-payment-gateway`: Integrasi Xendit Invoice API untuk checkout non-COD — membuat invoice, menerima webhook `invoice.paid`, dan memperbarui status pesanan secara otomatis.
- `xenplatform-escrow-split`: Sub-Account creation saat verifikasi store, penghitungan dan penarikan platform fee (Rp10.000) via parameter `fees` pada invoice, penahanan dana di akun Supplier (escrow).
- `fund-release-disbursement`: Mekanisme pencairan dana Escrow → Saldo Aktif Supplier via `POST /api/orders/{id}/release-funds` setelah Customer konfirmasi penerimaan.
- `refund-and-penalty`: Alur komplain → Admin approval → disbursement refund ke Customer (Xendit API) + pemotongan denda Rp15.000 dari Saldo Aktif Supplier + log di tabel `store_penalties`.
- `supplier-financial-dashboard`: Widget keuangan Supplier yang menampilkan Saldo Tertahan, Saldo Aktif, dan riwayat potongan/denda.
- `admin-dispute-management`: Antarmuka Admin untuk melihat detail komplain, rekening tujuan refund, dan menyetujui refund.

### Modified Capabilities

- `checkout-flow`: Kalkulasi total tagihan berubah — non-COD menambahkan `admin_fee` (Rp8.000) + `service_fee` (Rp2.000) = +Rp10.000; alur "Bayar" berubah dari navigasi ke halaman bayar internal menjadi redirect ke `payment_url` Xendit.
- `order-lifecycle`: Status order diperluas dengan `komplain` dan `refunded`; state machine VALID_TRANSITIONS diperbarui; tombol aksi Customer di order detail berubah (tidak ada lagi tombol bayar manual).

## Impact

- **Backend Laravel**: `OrderController` (besar), `AdminController` (tambah dispute endpoints), `StoreController` (verifyStore trigger xenplatform), routes `api.php`, model `Order` & `Store` (fillable + casts + state machine), 2 model baru (`Refund`, `StorePenalty`), 1 service baru `XenditService`.
- **Database**: 4 file migrasi baru (non-destructive `addColumn`); 2 tabel baru `refunds` & `store_penalties`.
- **Frontend Next.js**: `checkout/page.tsx` & `useCheckout.ts`, `pesanan/[id]/page.tsx`, `pesanan/[id]/bayar/page.tsx` (dihapus/diganti), Dashboard Supplier, Dashboard Admin.
- **Dependencies**: `composer require xendit/xendit-php`.
- **Environment**: Tambah `XENDIT_SECRET_KEY` dan `XENDIT_WEBHOOK_TOKEN` ke `.env`.
- **Branch**: Semua perubahan dikerjakan di branch `lifia`.
