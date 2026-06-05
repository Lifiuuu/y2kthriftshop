## ADDED Requirements

### Requirement: Xendit Invoice dibuat untuk setiap order non-COD
Sistem SHALL membuat Xendit Invoice via API `POST /v2/invoices` setiap kali Customer membuat order dengan `payment_method != 'cod'`. Invoice SHALL menggunakan header `for-user-id` berisi `xendit_sub_account_id` Supplier dan parameter `fees` untuk menarik platform fee Rp10.000. Response invoice SHALL berisi `invoice_url` yang disimpan sebagai `payment_url` di tabel `orders`.

#### Scenario: Invoice berhasil dibuat saat checkout non-COD
- **WHEN** Customer mengirim `POST /api/orders` dengan `payment_method = 'va'`
- **THEN** sistem membuat Invoice Xendit, menyimpan `payment_url` & `xendit_invoice_id` di order, dan merespons dengan `order.payment_url` dalam JSON

#### Scenario: Checkout gagal jika Supplier belum punya Sub-Account Xendit
- **WHEN** Customer checkout dari toko yang `xendit_sub_account_id` NULL
- **THEN** sistem mengembalikan HTTP 503 dengan pesan error bahwa pembayaran online belum tersedia untuk toko ini

#### Scenario: Order COD tidak memanggil Xendit
- **WHEN** Customer mengirim `POST /api/orders` dengan `payment_method = 'cod'`
- **THEN** tidak ada panggilan ke Xendit API; order langsung berstatus `processing`; `admin_fee = 0`; `service_fee = 2000`

### Requirement: Webhook invoice.paid memperbarui status order
Sistem SHALL menyediakan endpoint `POST /api/webhooks/xendit` yang menerima notifikasi Xendit. Endpoint SHALL memvalidasi `x-callback-token` dengan `XENDIT_WEBHOOK_TOKEN` dari environment. Saat event `invoice.paid` diterima, sistem SHALL memperbarui `payment_status = 'paid'` dan `status = 'processing'` pada order terkait, serta menambahkan `escrow_balance` Supplier.

#### Scenario: Webhook invoice.paid valid diterima
- **WHEN** Xendit mengirim POST ke `/api/webhooks/xendit` dengan header `x-callback-token` valid dan body event `invoice.paid`
- **THEN** sistem memperbarui order `payment_status = 'paid'`, `status = 'processing'`, menambah `escrow_balance` Supplier, dan mengirim notifikasi ke Supplier

#### Scenario: Webhook dengan token tidak valid ditolak
- **WHEN** POST diterima di `/api/webhooks/xendit` dengan `x-callback-token` yang salah
- **THEN** sistem mengembalikan HTTP 401 dan tidak memproses event apapun

#### Scenario: Webhook duplikat (idempotency)
- **WHEN** Xendit mengirim ulang webhook untuk invoice yang sudah `paid`
- **THEN** sistem mengembalikan HTTP 200 tanpa mengubah saldo atau status (idempotent check via `payment_status`)
