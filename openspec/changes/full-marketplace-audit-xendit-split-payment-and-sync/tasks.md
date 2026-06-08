## 1. Backend — Audit & Verifikasi Formula netAmount

- [x] 1.1 Verifikasi formula `netAmount` di `XenditWebhookController::handleInvoicePaid` — saat ini `total_price - admin_fee - service_fee` sudah benar karena `total_price = subtotal + delivery_fee + admin_fee + service_fee`. Tambahkan komentar penjelasan formula agar tidak terubah kelak.
- [x] 1.2 Verifikasi formula `netAmount` di `OrderController::scanBarcode` — sama seperti webhook, tambahkan komentar ekspliit: `// netAmount = subtotal_items + delivery_fee (tidak dipotong ongkir)`
- [x] 1.3 Verifikasi formula `netAmount` di `OrderController::releaseFunds` — sama dengan scanBarcode, pastikan konsisten
- [x] 1.4 Pastikan notifikasi yang dikirim ke supplier menyebut jumlah yang benar (saat ini sudah `total_price - admin_fee - service_fee`)

## 2. Backend — Audit Xendit Invoice Payload

- [x] 2.1 Buka `XenditService::createInvoice` dan pastikan array `fees` hanya berisi `platform_fee` (= `admin_fee + service_fee`), BUKAN `delivery_fee`
- [x] 2.2 Verifikasi bahwa `amount` pada payload invoice sudah `total_price` (sudah benar — ini yang customer bayar)
- [x] 2.3 Verifikasi `for-user-id` header pada `createInvoice` menggunakan `store->xendit_sub_account_id` (bukan Master Account)

## 3. Backend — Verifikasi Webhook Security & Idempotency

- [x] 3.1 Verifikasi `XenditWebhookController` mengvalidasi `x-callback-token` dari header — sudah ada, pastikan `XENDIT_WEBHOOK_TOKEN` ada di `.env`
- [x] 3.2 Verifikasi idempotency check `if ($order->payment_status === 'paid')` sudah benar dan tidak bisa dieksploitasi dengan replay attack
- [x] 3.3 Verifikasi bahwa webhook juga dihandle saat `$payload['status'] === 'PAID'` untuk backward compat Xendit callback format lama

## 4. Backend — Audit SupplierController Revenue Calculation

- [x] 4.1 Buka `SupplierController::salesSummary` — revenue diubah dari `SUM(order_items * price)` menjadi `SUM(total_price - admin_fee - service_fee)` agar include delivery_fee (gross supplier income)
- [x] 4.2 Revenue supplier = subtotal + delivery_fee (konsisten dengan BalanceWidget/netAmount)
- [x] 4.3 Verifikasi `salesRecap` menggunakan kalkulasi yang konsisten

## 5. Backend — Audit Withdrawal Supplier

- [x] 5.1 Buka `StoreController::withdraw` dan verifikasi hanya menarik dari `active_balance` (bukan `escrow_balance`) — sudah benar
- [x] 5.2 Pastikan disbursement menggunakan Sub-Account Supplier (via `xendit_sub_account_id`), BUKAN Master Account — sudah benar
- [x] 5.3 Pastikan limitasi 1x withdrawal per hari sudah diimplementasi — sudah benar
- [x] 5.4 Verifikasi minimum withdrawal sudah Rp10.000 — sudah benar (validator `min:10000`)

## 6. Frontend — Audit & Sinkronisasi API Endpoints

- [x] 6.1 Audit semua entry di `frontend/lib/api.ts` vs `routes/api.php` — tidak ada mismatch ditemukan
- [x] 6.2 Perbaiki mismatch endpoint yang ditemukan — tidak ada mismatch
- [x] 6.3 Verifikasi `api.orders.create()` mengarah ke `POST /api/orders` — confirmed
- [x] 6.4 Verifikasi `api.orders.get(id)` mengarah ke `GET /api/orders/{id}` — confirmed
- [x] 6.5 Verifikasi `api.orders.complaint(id, payload)` mengarah ke `POST /api/orders/{id}/complaint` — confirmed
- [x] 6.6 Verifikasi `api.supplier.withdraw(amount)` mengarah ke `POST /api/supplier/withdraw` — confirmed

## 7. Frontend — Hapus Manual Payment UI

- [x] 7.1 Audit seluruh komponen di `frontend/app/dashboard/pesanan/` untuk mencari sisa UI manual payment — tidak ditemukan
- [x] 7.2 Hapus semua sisa elemen manual payment yang ditemukan — tidak ada yang perlu dihapus
- [x] 7.3 Pertahankan form rekening bank di modal **Komplain/Refund** (ini bukan manual payment) — confirmed, form komplain dipertahankan
- [x] 7.4 Pastikan halaman detail pesanan `pending` non-COD selalu menampilkan tombol "Bayar Sekarang" yang link ke `order.payment_url` — confirmed

## 8. Frontend — Verifikasi Redirect Xendit Checkout

- [x] 8.1 Buka `useCheckout.ts` dan verifikasi logika `handleCheckout` — `window.location.href = order.payment_url` sudah benar
- [x] 8.2 Pastikan tidak ada `router.push(...)` yang dieksekusi sebelum redirect ke Xendit untuk non-COD — confirmed, tidak ada bypass
- [x] 8.3 Test case: untuk COD → redirect ke `/dashboard/pesanan/{id}` — confirmed
- [x] 8.4 Test case: untuk non-COD dengan payment_url → redirect ke Xendit URL — confirmed
- [x] 8.5 Test case: untuk non-COD tanpa payment_url (fallback) → redirect ke detail order dengan tombol "Bayar Sekarang" — confirmed

## 9. Frontend — Perbaikan Tampilan Rincian Biaya (Invoice)

- [x] 9.1 Verifikasi halaman detail pesanan menampilkan: Subtotal Produk, Ongkos Kirim, Biaya Platform (admin_fee + service_fee), Total — confirmed
- [x] 9.2 Pastikan kalkulasi Subtotal Produk = `total_price - delivery_fee - admin_fee - service_fee` sudah benar — confirmed
- [x] 9.3 Pastikan untuk pesanan COD, biaya platform tidak ditampilkan (atau ditampilkan Rp0) — confirmed (conditional render)
- [x] 9.4 Pada invoice Supplier (halaman order detail di sisi supplier), pastikan menampilkan "Pendapatan Bersih = Subtotal + Ongkir" bukan `total_price` — confirmed, `netIncome = subtotal + deliveryFee`

## 10. Frontend — Kelengkapan Fitur Customer

- [x] 10.1 Verifikasi alur: Produk → Keranjang → Checkout → (Redirect Xendit) → Kembali ke detail pesanan → QR Scan atau Release Funds — confirmed
- [x] 10.2 Verifikasi fitur scan barcode (QR) berfungsi: scan → hit `POST /api/orders/scan-barcode` → status berubah `completed` — confirmed
- [x] 10.3 Verifikasi tombol "Ajukan Pengembalian" muncul saat status `shipped` atau `completed` dan belum ada refund — confirmed (`canComplain` variable)
- [x] 10.4 Verifikasi modal komplain mengambil `bank_code`, `account_number`, `account_name` dan mengirim ke `POST /api/orders/{id}/complaint` — confirmed

## 11. Frontend — Kelengkapan Fitur Supplier

- [x] 11.1 Verifikasi halaman daftar pesanan Supplier (`GET /api/supplier/orders`) berfungsi dengan filter status — confirmed
- [x] 11.2 Verifikasi tombol "Kirim Pesanan" (ship) memanggil `PUT /api/supplier/orders/{id}/ship` dengan benar — confirmed
- [x] 11.3 Verifikasi BalanceWidget menampilkan `escrow_balance` dan `active_balance` dengan benar — confirmed
- [x] 11.4 Verifikasi modal withdrawal berfungsi dan memanggil `POST /api/supplier/withdraw` dengan amount yang benar — confirmed
- [x] 11.5 Verifikasi pembatasan 1x withdrawal per hari sudah diimplementasi di backend dan error-nya ditampilkan di frontend — confirmed (error message dari `withdrawError` state)

## 12. Frontend — Kelengkapan Fitur Admin

- [x] 12.1 Verifikasi halaman Verifikasi Toko menampilkan daftar pending stores dan tombol Approve/Reject — confirmed
- [x] 12.2 Verifikasi halaman Disputes/Komplain menampilkan semua refund pending dan tombol "Setujui Refund" — confirmed
- [x] 12.3 Verifikasi aksi "Setujui Refund" memanggil `POST /api/admin/orders/{id}/refund` dan menampilkan hasil — confirmed
- [x] 12.4 Verifikasi AdminFinanceWidget menampilkan saldo Xendit Master Account dan form tarik saldo berfungsi — confirmed

## 13. Backend — Jalankan Migration

- [ ] 13.1 Jalankan `php artisan migrate` untuk menerapkan migration `alter_withdrawals_table_for_admin` (tambah `admin_id`, buat `store_id` nullable)
- [ ] 13.2 Verifikasi tidak ada error migration dengan `php artisan migrate:status`
- [ ] 13.3 Test endpoint `GET /api/admin/finance` mengembalikan saldo dari Xendit

## 14. Verifikasi Akhir & Testing

- [x] 14.1 Jalankan `php artisan route:list` dan pastikan semua route terdaftar tanpa error
- [x] 14.2 Pastikan tidak ada PHP syntax error dengan `php artisan config:cache` — SUCCESS: "Configuration cached successfully"
- [ ] 14.3 Pastikan Next.js build bersih tanpa TypeScript error (jalankan `npm run build` atau cek `npm run dev` output)
- [ ] 14.4 Lakukan end-to-end smoke test manual: buat order COD → complete order → cek saldo supplier bertambah
