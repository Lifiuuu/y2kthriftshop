## MODIFIED Requirements

### Requirement: Checkout menampilkan rincian biaya dan mengarahkan ke Xendit
Halaman Checkout SHALL menampilkan breakdown biaya lengkap: Subtotal Produk, Total Ongkir, dan untuk metode non-COD SHALL menampilkan baris tambahan "Biaya Admin (Rp8.000)" dan "Biaya Layanan (Rp2.000)". Grand total SHALL mencerminkan penambahan Rp10.000 untuk non-COD. Saat Customer mengklik "Lanjutkan Pembayaran" untuk metode non-COD, sistem SHALL melakukan redirect ke `order.payment_url` (URL Xendit). Untuk COD, alur tidak berubah.

#### Scenario: Checkout non-COD menampilkan fee breakdown
- **WHEN** Customer memilih metode `va` atau `qris` di halaman checkout
- **THEN** ditampilkan "Biaya Admin: Rp8.000" dan "Biaya Layanan: Rp2.000" di ringkasan; grand total = subtotal + ongkir + Rp10.000

#### Scenario: Klik "Lanjutkan Pembayaran" non-COD redirect ke Xendit
- **WHEN** Customer mengklik tombol "Lanjutkan Pembayaran" pada order non-COD
- **THEN** browser diarahkan ke `order.payment_url` yang merupakan URL Xendit Invoice

#### Scenario: Checkout COD tidak menampilkan fee tambahan
- **WHEN** Customer memilih metode `cod`
- **THEN** tidak ada baris "Biaya Admin" dan "Biaya Layanan"; grand total = subtotal + ongkir saja

## REMOVED Requirements

### Requirement: Halaman pembayaran manual internal (`/bayar`)
**Reason**: Digantikan oleh redirect ke URL Xendit Invoice. Tidak ada lagi halaman internal untuk upload bukti transfer atau simulasi pembayaran.
**Migration**: Navigasi ke `/dashboard/pesanan/[id]/bayar` akan menghasilkan 404 atau redirect ke order detail. Gunakan `order.payment_url` untuk pembayaran.
