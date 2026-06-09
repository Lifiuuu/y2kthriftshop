## ADDED Requirements

### Requirement: Xendit Split Payment netAmount Formula
Sistem SHALL menghitung `netAmount` (dana yang berpindah dari `escrow_balance` ke `active_balance` Supplier) menggunakan formula: `netAmount = total_price - admin_fee - service_fee`, yang ekuivalen dengan `subtotal_items + delivery_fee`. Formula ini WAJIB diterapkan secara konsisten di `scanBarcode`, `releaseFunds`, dan `XenditWebhookController`.

#### Scenario: Customer scan barcode untuk konfirmasi terima barang
- **WHEN** customer men-scan barcode pengiriman pada pesanan berstatus `shipped`
- **THEN** sistem HARUS memindahkan dana dari `escrow_balance` ke `active_balance` supplier sebesar `order.total_price - order.admin_fee - order.service_fee`
- **THEN** `order.status` berubah menjadi `completed`

#### Scenario: Customer klik "Konfirmasi Terima" (release-funds) pada pesanan shipped
- **WHEN** customer memanggil endpoint `POST /api/orders/{id}/release-funds`
- **THEN** sistem HARUS memindahkan dana sebesar `total_price - admin_fee - service_fee` dari `escrow_balance` ke `active_balance` supplier
- **THEN** delivery_fee TIDAK BOLEH dipotong dari dana supplier

#### Scenario: Webhook Xendit menerima pembayaran invoice
- **WHEN** Xendit mengirim webhook `PAID` dengan `external_id` format `ORDER-{id}`
- **THEN** sistem HARUS increment `escrow_balance` supplier sebesar `order.total_price - order.admin_fee - order.service_fee`
- **THEN** `order.payment_status` berubah menjadi `paid`

### Requirement: Xendit Invoice fees payload
Payload pembuatan Xendit Invoice HARUS hanya menyertakan `platform_fee` (admin_fee + service_fee) dalam array `fees`. Delivery fee TIDAK BOLEH masuk ke array `fees` karena delivery fee diteruskan penuh ke Sub-Account Supplier.

#### Scenario: Membuat invoice untuk order non-COD
- **WHEN** order non-COD dibuat dan `createInvoice` dipanggil
- **THEN** payload `fees` HANYA berisi satu entry dengan `type: "PLATFORM"` dan `value: platform_fee`
- **THEN** `delivery_fee` TIDAK ada dalam array `fees`

### Requirement: Checkout redirect ke Xendit
Setelah order non-COD berhasil dibuat, sistem HARUS selalu redirect customer ke `payment_url` Xendit. Tidak boleh ada path yang memperbolehkan customer "melewati" pembayaran Xendit.

#### Scenario: Checkout non-COD berhasil dan payment_url tersedia
- **WHEN** customer submit checkout dengan `payment_method = va` atau `qris`
- **THEN** backend mengembalikan `order.payment_url` yang valid
- **THEN** frontend langsung mengeksekusi `window.location.href = order.payment_url`

#### Scenario: Checkout non-COD tapi payment_url tidak ada (fallback)
- **WHEN** backend gagal mendapatkan payment_url dari Xendit
- **THEN** frontend redirect ke halaman detail order (bukan kembali ke checkout)
- **THEN** halaman detail order menampilkan tombol "Bayar Sekarang" yang me-redirect ke xendit invoice jika payment_url sudah tersimpan

## MODIFIED Requirements

### Requirement: Order Invoice Display (Customer)
Halaman detail pesanan HARUS menampilkan rincian biaya secara akurat dan transparan. Jika order non-COD, tampilkan: subtotal produk, ongkos kirim, biaya platform (admin_fee + service_fee), dan total pembayaran. Tidak ada sisa komponen "verifikasi manual" atau "upload bukti transfer" yang ditampilkan.

#### Scenario: Customer melihat rincian pesanan non-COD yang sudah dibayar
- **WHEN** customer membuka halaman detail pesanan dengan `payment_status = paid`
- **THEN** sistem menampilkan rincian: subtotal items, delivery_fee, platform_fee, total_price
- **THEN** TIDAK ada tombol atau form terkait upload bukti pembayaran manual

#### Scenario: Customer melihat rincian pesanan COD
- **WHEN** customer membuka halaman detail pesanan dengan `payment_method = cod`
- **THEN** sistem menampilkan total tanpa biaya platform (admin_fee = 0)
- **THEN** status pembayaran ditampilkan sebagai "Bayar saat pengiriman"

## REMOVED Requirements

### Requirement: Manual Payment UI
**Reason**: Semua pembayaran kini menggunakan Xendit xenPlatform. Upload bukti transfer manual sudah tidak relevan dan menciptakan kebingungan UX.
**Migration**: Fitur komplain/refund yang memerlukan input rekening bank customer DIPERTAHANKAN (bukan manual payment, melainkan refund flow yang sah).
