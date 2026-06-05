## MODIFIED Requirements

### Requirement: Status order diperluas dengan `komplain` dan `refunded`
Order SHALL mendukung dua status tambahan: `komplain` (Customer mengajukan sengketa, menunggu keputusan Admin) dan `refunded` (refund disetujui dan diproses). State machine VALID_TRANSITIONS SHALL diperbarui:
- `completed` → `['komplain']`
- `shipped` → `['completed', 'komplain']`
- `komplain` → `['refunded']`
- `refunded` → `[]`

#### Scenario: Order berhasil berpindah ke status komplain
- **WHEN** Customer mengajukan komplain pada order `completed`
- **THEN** `order.status = 'komplain'`; tidak bisa lagi dikembalikan ke `completed`

#### Scenario: Order berpindah ke refunded setelah Admin approval
- **WHEN** Admin menyetujui refund pada order `komplain`
- **THEN** `order.status = 'refunded'`

### Requirement: Tombol aksi Order Detail Customer diperbarui
Halaman Order Detail Customer SHALL menampilkan:
- Saat status `shipped`: tombol "Pesanan Diterima" (trigger `release-funds`) dan tombol "Ajukan Pengembalian" (buka modal refund form).
- Saat status `pending` dan `payment_method != 'cod'`: tombol "Bayar Sekarang" yang redirect ke `order.payment_url` (bukan ke halaman `/bayar` internal).
- Saat status `komplain`: badge status "Sedang dalam Proses Sengketa".
- Saat status `refunded`: badge "Dana Telah Dikembalikan".

#### Scenario: Customer mengklik "Pesanan Diterima" saat shipped
- **WHEN** Customer mengklik tombol "Pesanan Diterima" pada order `shipped`
- **THEN** sistem memanggil `POST /api/orders/{id}/release-funds`; status berubah menjadi `completed`; saldo Supplier diperbarui

#### Scenario: Customer mengklik "Ajukan Pengembalian"
- **WHEN** Customer mengklik "Ajukan Pengembalian" pada order `shipped` atau `completed`
- **THEN** modal refund form terbuka dengan field: Alasan, Upload Bukti (opsional), Pilih Bank/E-Wallet, Input Nomor Rekening

#### Scenario: Tombol "Bayar Sekarang" redirect ke Xendit
- **WHEN** Customer mengklik "Bayar Sekarang" pada order `pending` non-COD
- **THEN** browser redirect ke `order.payment_url` (URL Xendit Invoice)

## REMOVED Requirements

### Requirement: Endpoint konfirmasi pembayaran manual
**Reason**: `POST /api/orders/{id}/confirm-payment` adalah endpoint simulasi dummy yang tidak lagi diperlukan karena pembayaran dikonfirmasi otomatis via webhook Xendit.
**Migration**: Tidak ada endpoint pengganti untuk operasi ini. Konfirmasi pembayaran sepenuhnya otomatis via webhook `invoice.paid`.
