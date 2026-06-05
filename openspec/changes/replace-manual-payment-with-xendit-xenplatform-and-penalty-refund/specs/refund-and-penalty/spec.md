## ADDED Requirements

### Requirement: Customer dapat mengajukan komplain dan refund
Sistem SHALL menyediakan endpoint `POST /api/orders/{id}/complaint` yang memungkinkan Customer mengajukan komplain pada pesanan berstatus `completed` atau `shipped`. Request SHALL mewajibkan: `reason` (string), `bank_code` (kode bank/e-wallet tujuan refund), `account_number` (nomor rekening), dan opsional `evidence_url`. Data disimpan di tabel `refunds` dengan status awal `pending`. Order status diubah menjadi `komplain`.

#### Scenario: Customer berhasil mengajukan komplain
- **WHEN** Customer mengirim `POST /api/orders/{id}/complaint` dengan `reason`, `bank_code`, dan `account_number` pada order `completed`
- **THEN** record baru di tabel `refunds` dengan `status = 'pending'`; `order.status = 'komplain'`; Admin menerima notifikasi

#### Scenario: Komplain ditolak untuk order yang sudah refunded
- **WHEN** Customer mencoba mengajukan komplain pada order yang sudah berstatus `refunded`
- **THEN** sistem mengembalikan HTTP 409 dengan pesan "Komplain sudah pernah diajukan dan diproses"

#### Scenario: Komplain ditolak untuk order COD
- **WHEN** Customer mencoba mengajukan komplain pada order COD
- **THEN** sistem mengembalikan HTTP 422 (COD tidak memiliki escrow/refund flow Xendit)

### Requirement: Admin dapat menyetujui refund dan memproses disbursement
Sistem SHALL menyediakan endpoint `POST /api/orders/{id}/refund` (Admin only) yang memproses refund yang telah diajukan. Saat disetujui, sistem SHALL memanggil Xendit Disbursement API untuk mentransfer `refund.amount` (100% dari total_price dikurangi delivery_fee) ke rekening Customer yang tersimpan di `refunds`. Setelah disbursement berhasil, `refund.status` menjadi `approved`, `order.status` menjadi `refunded`.

#### Scenario: Admin menyetujui refund dan disbursement berhasil
- **WHEN** Admin melakukan `POST /api/orders/{id}/refund`
- **THEN** sistem memanggil Xendit Disbursement API; `refund.status = 'approved'`; `order.status = 'refunded'`; Customer menerima notifikasi bahwa dana sedang ditransfer

#### Scenario: Disbursement Xendit gagal
- **WHEN** Xendit Disbursement API mengembalikan error (misal rekening tidak valid)
- **THEN** `refund.status = 'failed'`; Admin melihat pesan error di dashboard; Supplier tidak didenda

### Requirement: Supplier dikenakan denda Rp15.000 saat refund disetujui
Setelah disbursement berhasil, sistem SHALL mengurangi `stores.active_balance` Supplier sebesar Rp15.000 sebagai "Penalty Fee". Record denda SHALL disimpan di tabel `store_penalties` dengan `penalty_amount = 15000` dan `reason = 'Refund disetujui oleh Admin'`.

#### Scenario: Denda berhasil dipotong dari Saldo Aktif Supplier
- **WHEN** disbursement refund berhasil diproses
- **THEN** `stores.active_balance` berkurang Rp15.000; record baru di `store_penalties` dengan referensi `order_id`; Supplier menerima notifikasi denda

#### Scenario: Saldo Aktif Supplier tidak cukup untuk denda
- **WHEN** `stores.active_balance < 15000` saat refund disetujui
- **THEN** saldo menjadi negatif (dicatat sebagai hutang); disbursement tetap diproses; `store_penalties` mencatat dengan `penalty_amount = 15000`
