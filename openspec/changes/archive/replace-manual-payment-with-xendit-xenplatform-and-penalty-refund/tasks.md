## 1. Branch & Dependency Setup

- [x] 1.1 Checkout atau buat branch `lifia` dari `main`
- [x] 1.2 Jalankan `composer require xendit/xendit-php` di root project
- [x] 1.3 Tambahkan `XENDIT_SECRET_KEY` dan `XENDIT_WEBHOOK_TOKEN` ke `.env` dan `.env.example`
- [x] 1.4 Buat file konfigurasi `config/xendit.php` yang membaca dari `.env`

## 2. Database Migrations (Non-Destructive)

- [x] 2.1 Buat migrasi `add_xendit_fields_to_stores_table`: tambah kolom `xendit_sub_account_id` (string nullable), `active_balance` (decimal default 0), `escrow_balance` (decimal default 0)
- [x] 2.2 Buat migrasi `add_xendit_fields_to_orders_table`: tambah kolom `payment_url` (string nullable), `xendit_invoice_id` (string nullable), `admin_fee` (decimal default 0), `service_fee` (decimal default 2000); tambah value `komplain` dan `refunded` ke ENUM `status`
- [x] 2.3 Buat migrasi `create_refunds_table`: kolom `id` (uuid PK), `order_id` (uuid FK), `reason` (text), `evidence_url` (string nullable), `bank_code` (string), `account_number` (string), `amount` (decimal), `status` (enum: pending, approved, failed), timestamps
- [x] 2.4 Buat migrasi `create_store_penalties_table`: kolom `id` (uuid PK), `store_id` (uuid FK), `order_id` (uuid FK nullable), `penalty_amount` (decimal), `reason` (string), timestamps

## 3. Backend — Service & Models

- [x] 3.1 Buat `App\Services\XenditService` dengan method: `createSubAccount(array $data)`, `createInvoice(array $data, string $subAccountId)`, `createDisbursement(array $data)`
- [x] 3.2 Update model `Store`: tambah `xendit_sub_account_id`, `active_balance`, `escrow_balance` ke `$fillable` dan `$casts`
- [x] 3.3 Update model `Order`: tambah `payment_url`, `xendit_invoice_id`, `admin_fee`, `service_fee` ke `$fillable` dan `$casts`; tambah `komplain` dan `refunded` ke `VALID_TRANSITIONS`
- [x] 3.4 Buat model `Refund` (`HasUuids`, fillable: order_id, reason, evidence_url, bank_code, account_number, amount, status) dengan relasi `belongsTo(Order)`
- [x] 3.5 Buat model `StorePenalty` (`HasUuids`, fillable: store_id, order_id, penalty_amount, reason) dengan relasi `belongsTo(Store)` dan `belongsTo(Order)`
- [x] 3.6 Tambah relasi `hasMany(Refund)` dan `hasMany(StorePenalty)` ke model `Order` dan `Store`

## 4. Backend — Penghapusan Manual Payment

- [x] 4.1 Hapus method `confirmPayment` dari `OrderController`
- [x] 4.2 Hapus route `POST /api/orders/{id}/confirm-payment` dari `routes/api.php`
- [x] 4.3 Hapus atau kosongkan logika di migrasi lama `2026_05_27_175156_add_payment_receipt_url_to_orders_table.php` (jika ada field `payment_receipt_url` yang sudah ada di DB, migrasi baru tidak boleh menghapusnya — biarkan saja)

## 5. Backend — Xendit Sub-Account (verifyStore)

- [x] 5.1 Inject `XenditService` ke `AdminController`
- [x] 5.2 Update method `verifyStore`: setelah `$store->update(['verified' => true])`, panggil `XenditService::createSubAccount` dengan data store owner; simpan ID ke `store.xendit_sub_account_id`; wrap dalam try-catch (verifikasi tetap sukses meski Xendit error)

## 6. Backend — Order Checkout dengan Xendit Invoice

- [x] 6.1 Update `OrderController::store`: hitung `admin_fee` dan `service_fee` berdasarkan `payment_method`; untuk non-COD, validasi `store.xendit_sub_account_id` tidak null; panggil `XenditService::createInvoice` dengan `fees`; simpan `payment_url` dan `xendit_invoice_id` ke order
- [x] 6.2 Pastikan `total_price` untuk non-COD sudah menyertakan `admin_fee + service_fee` (Rp10.000)

## 7. Backend — Webhook Xendit

- [x] 7.1 Buat `App\Http\Controllers\Api\XenditWebhookController` dengan method `handle(Request $request)`
- [x] 7.2 Implementasi validasi `x-callback-token` header; return 401 jika tidak valid
- [x] 7.3 Handle event `invoice.paid`: find order by `xendit_invoice_id`, cek idempotency, update `payment_status = 'paid'` & `status = 'processing'`, increment `escrow_balance` Supplier, kirim notifikasi Supplier
- [x] 7.4 Daftarkan route `POST /api/webhooks/xendit` di `routes/api.php` (tanpa middleware JWT — public endpoint)
- [x] 7.5 Exclude route webhook dari CSRF protection (jika ada; di Laravel API biasanya sudah excluded)

## 8. Backend — Release Funds

- [x] 8.1 Buat method `releaseFunds(Request $request, string $id)` di `OrderController`
- [x] 8.2 Validasi: order milik Customer, status = `shipped`, payment_status = `paid`, payment_method != `cod`
- [x] 8.3 Dalam DB transaction: kurangi `escrow_balance`, tambah `active_balance`, update `order.status = 'completed'`
- [x] 8.4 Kirim notifikasi ke Supplier bahwa dana telah dicairkan ke saldo aktif
- [x] 8.5 Daftarkan route `POST /api/orders/{id}/release-funds` (middleware `jwt:customer`)

## 9. Backend — Complaint & Refund

- [x] 9.1 Buat method `complaint(Request $request, string $id)` di `OrderController`: validasi, buat record `Refund`, update `order.status = 'komplain'`, notifikasi Admin
- [x] 9.2 Daftarkan route `POST /api/orders/{id}/complaint` (middleware `jwt:customer`)
- [x] 9.3 Buat method `refund(Request $request, string $id)` di `OrderController` (Admin only): load order + refund record, panggil `XenditService::createDisbursement`, update `refund.status`, update `order.status = 'refunded'`, potong denda `active_balance` Supplier, buat record `StorePenalty`, kirim notifikasi ke Customer dan Supplier
- [x] 9.4 Daftarkan route `POST /api/orders/{id}/refund` (middleware `jwt:admin`)

## 10. Backend — Admin Disputes API & Supplier Balance API

- [x] 10.1 Buat method `disputes(Request $request)` di `AdminController`: return paginated `Refund` dengan status `pending`, load relasi `order.customer`
- [x] 10.2 Daftarkan route `GET /api/admin/disputes` (middleware `jwt:admin`)
- [x] 10.3 Buat method `balance(Request $request)` di `SupplierController`: return `{ escrow_balance, active_balance, penalties: store.penalties()->latest()->take(20)->get() }`
- [x] 10.4 Daftarkan route `GET /api/supplier/balance` (middleware `jwt:supplier`)

## 11. Frontend — Checkout Page

- [x] 11.1 Update `useCheckout.ts`: kalkulasikan `adminFee` (0 untuk COD, 8000 untuk non-COD) dan `serviceFee` (2000); tambahkan ke `grandTotal` untuk non-COD
- [x] 11.2 Update `checkout/page.tsx`: tampilkan baris "Biaya Admin" dan "Biaya Layanan" di ringkasan order (hanya jika metode non-COD)
- [x] 11.3 Update `handleCheckout` di `useCheckout.ts`: setelah order berhasil dibuat, jika `order.payment_url` ada, redirect ke `order.payment_url` (via `window.location.href`); jika COD, navigate ke halaman pesanan seperti biasa

## 12. Frontend — Order Detail Page (Customer)

- [x] 12.1 Update `pesanan/[id]/page.tsx`: ganti tombol "Bayar Sekarang" agar redirect ke `order.payment_url` (bukan ke halaman `/bayar` internal)
- [x] 12.2 Tambahkan tombol "Pesanan Diterima" yang muncul saat status `shipped` — memanggil `POST /api/orders/{id}/release-funds`
- [x] 12.3 Tambahkan tombol "Ajukan Pengembalian" yang muncul saat status `shipped` atau `completed`
- [x] 12.4 Buat Modal Refund Form dengan field: Alasan (textarea), Upload Bukti (opsional, file input), Pilih Bank/E-Wallet (select), Nomor Rekening (input text); submit ke `POST /api/orders/{id}/complaint`
- [x] 12.5 Tambahkan badge status untuk `komplain` dan `refunded` di status stepper
- [x] 12.6 Hapus atau redirect halaman `pesanan/[id]/bayar/page.tsx` (dapat diganti dengan `redirect` ke order detail atau dihapus)

## 13. Frontend — Supplier Dashboard (Saldo Keuangan)

- [x] 13.1 Buat komponen `BalanceWidget.tsx` (atau tambahkan ke dashboard halaman Supplier) yang memanggil `GET /api/supplier/balance`
- [x] 13.2 Tampilkan `escrow_balance` (Saldo Tertahan), `active_balance` (Saldo Aktif) dengan format Rupiah
- [x] 13.3 Tampilkan tabel riwayat denda dari field `penalties` (kolom: tanggal, alasan, jumlah)
- [x] 13.4 Tambahkan widget ke halaman dashboard Supplier yang sudah ada

## 14. Frontend — Admin Dashboard (Penyelesaian Sengketa)

- [x] 14.1 Update halaman Admin Dashboard untuk memanggil `GET /api/admin/disputes`
- [x] 14.2 Tampilkan tabel sengketa dengan kolom: ID Pesanan, Nama Customer, Alasan, Rekening Tujuan, Jumlah, Aksi
- [x] 14.3 Implementasi tombol "Setujui Refund" dengan dialog konfirmasi sebelum memanggil `POST /api/orders/{id}/refund`
- [x] 14.4 Update tabel setelah refund disetujui (hapus baris); tampilkan toast sukses/error

## 15. Dokumentasi

- [x] 15.1 Buat file `XENDIT_SETUP_GUIDE.md` di root project dengan: cara mendapatkan Secret Key & Webhook Token dari Xendit Dashboard, cara setup Ngrok dan mendaftarkan webhook URL, perintah `php artisan migrate` manual ke Supabase, cara test dengan Xendit Invoice Simulator
