## ADDED Requirements

### Requirement: Dashboard Supplier menampilkan ringkasan keuangan
Halaman Dashboard Supplier SHALL menampilkan widget "Saldo Keuangan" yang memuat: (1) Saldo Tertahan (`escrow_balance`) — dana dari pesanan yang sudah dibayar tapi belum dikonfirmasi terima; (2) Saldo Aktif (`active_balance`) — dana yang siap dicairkan; (3) Riwayat Denda/Potongan dari tabel `store_penalties`.

#### Scenario: Supplier melihat saldo keuangan di dashboard
- **WHEN** Supplier mengakses halaman Dashboard Toko
- **THEN** ditampilkan widget dengan `escrow_balance`, `active_balance`, dan daftar denda terbaru (maks 5 entri)

#### Scenario: Saldo tertahan bertambah setelah pembayaran dikonfirmasi
- **WHEN** webhook `invoice.paid` diproses untuk pesanan Supplier tersebut
- **THEN** nilai `escrow_balance` di widget dashboard bertambah sesuai jumlah yang diterima

#### Scenario: Saldo aktif berkurang setelah denda
- **WHEN** Admin menyetujui refund dan denda Rp15.000 dipotong
- **THEN** nilai `active_balance` di widget dashboard berkurang; riwayat denda menampilkan entri baru

### Requirement: API menyediakan data keuangan Supplier
Sistem SHALL menyediakan endpoint `GET /api/supplier/balance` yang mengembalikan `escrow_balance`, `active_balance`, dan `penalties` (list terbaru dari `store_penalties`) untuk Supplier yang terautentikasi.

#### Scenario: API balance berhasil dipanggil
- **WHEN** Supplier melakukan `GET /api/supplier/balance`
- **THEN** respons JSON berisi `{ escrow_balance, active_balance, penalties: [...] }`
