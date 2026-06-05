## ADDED Requirements

### Requirement: Dana escrow dicairkan ke saldo aktif Supplier saat Customer konfirmasi penerimaan
Sistem SHALL menyediakan endpoint `POST /api/orders/{id}/release-funds` yang dipanggil saat Customer mengklik "Pesanan Diterima". Endpoint SHALL memindahkan nilai `(order.total_price - order.admin_fee - order.service_fee)` dari `stores.escrow_balance` ke `stores.active_balance` dan memperbarui status order menjadi `completed`.

#### Scenario: Release funds berhasil setelah pesanan diterima Customer
- **WHEN** Customer melakukan `POST /api/orders/{id}/release-funds` pada order berstatus `shipped` dengan `payment_status = 'paid'`
- **THEN** `escrow_balance` Supplier berkurang dan `active_balance` bertambah sejumlah `total_price - admin_fee - service_fee`; `order.status` menjadi `completed`

#### Scenario: Release funds ditolak untuk order COD
- **WHEN** Customer mencoba `POST /api/orders/{id}/release-funds` pada order COD
- **THEN** sistem mengembalikan HTTP 422; saldo tidak berubah (COD tidak memiliki escrow)

#### Scenario: Release funds ditolak untuk order yang belum `shipped`
- **WHEN** Customer mencoba `POST /api/orders/{id}/release-funds` pada order berstatus `processing`
- **THEN** sistem mengembalikan HTTP 422 dengan pesan "Pesanan belum dalam status shipped"

### Requirement: Saldo escrow dan aktif tercermin di database
Kolom `escrow_balance` dan `active_balance` pada tabel `stores` SHALL selalu konsisten dengan hasil operasi: `escrow_balance` bertambah saat webhook `invoice.paid`, berkurang saat `release-funds` atau refund; `active_balance` bertambah saat `release-funds`, berkurang saat denda.

#### Scenario: Escrow balance bertambah saat pembayaran dikonfirmasi
- **WHEN** webhook `invoice.paid` diterima dan diproses
- **THEN** `stores.escrow_balance` bertambah sejumlah `order.total_price - order.admin_fee - order.service_fee`
