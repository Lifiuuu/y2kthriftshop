## ADDED Requirements

### Requirement: Admin dapat melihat daftar sengketa aktif
Halaman Dashboard Admin SHALL menampilkan tabel "Penyelesaian Sengketa" berisi semua refund dengan status `pending`. Setiap baris SHALL menampilkan: ID pesanan, nama Customer, alasan komplain, bank_code & account_number tujuan, jumlah refund, dan tombol aksi "Setujui Refund".

#### Scenario: Admin melihat tabel sengketa
- **WHEN** Admin membuka halaman Dashboard Admin
- **THEN** tabel "Penyelesaian Sengketa" ditampilkan dengan semua refund berstatus `pending`

#### Scenario: Tabel kosong jika tidak ada sengketa aktif
- **WHEN** tidak ada refund berstatus `pending`
- **THEN** tabel menampilkan pesan "Tidak ada sengketa aktif saat ini"

### Requirement: Admin dapat menyetujui refund dari dashboard
Tombol "Setujui Refund" pada tabel sengketa SHALL memanggil `POST /api/orders/{id}/refund` dan menampilkan konfirmasi sebelum eksekusi. Setelah sukses, baris tersebut dihapus dari tabel sengketa.

#### Scenario: Admin berhasil menyetujui refund
- **WHEN** Admin mengklik "Setujui Refund" dan mengkonfirmasi dialog
- **THEN** sistem memanggil endpoint refund; baris menghilang dari tabel; toast sukses ditampilkan

#### Scenario: Refund gagal ditampilkan ke Admin
- **WHEN** endpoint refund mengembalikan error
- **THEN** toast error ditampilkan; baris tetap ada di tabel dengan status `failed`

### Requirement: API menyediakan daftar sengketa untuk Admin
Sistem SHALL menyediakan endpoint `GET /api/admin/disputes` (Admin only) yang mengembalikan paginated list refund dengan status `pending`, beserta relasi `order` dan `customer`.

#### Scenario: API disputes berhasil dipanggil
- **WHEN** Admin melakukan `GET /api/admin/disputes`
- **THEN** respons JSON berisi paginated list `refunds` berstatus `pending` dengan data order dan customer
