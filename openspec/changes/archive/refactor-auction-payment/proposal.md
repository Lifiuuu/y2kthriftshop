## Why

Saat ini sistem lelang menggunakan skema pembayaran terpisah: DP 50% di awal dan Pelunasan 50% setelah barang diterima. Alur ini dinilai terlalu rumit untuk Customer maupun Supplier, karena membutuhkan dua kali proses invoice dan pembayaran yang memakan waktu. Untuk menyederhanakan alur transaksi dan memberikan pengalaman yang setara dengan transaksi pesanan Spot Market reguler, pembayaran lelang perlu dirombak menjadi Pembayaran Penuh (100%) di awal melalui transfer bank virtual account via Xendit.

## What Changes

- **BREAKING**: Mengubah pembuatan pesanan hasil lelang untuk menagih 100% total biaya (harga barang + ongkir + biaya platform) di awal.
- Menghapus pembuatan invoice DP (50%) dan menggantinya dengan pembuatan invoice penuh ke sub-account Xendit Supplier.
- Mengubah status awal pesanan lelang setelah 'Terima Tawaran' menjadi `menunggu_pembayaran` (sebelumnya `menunggu_dp`).
- Menghapus seluruh komponen UI dan logika frontend yang berkaitan dengan "Upload Bukti DP", "Verifikasi DP", dan "Bayar Pelunasan 50%" di sisi Customer dan Supplier.
- Menyesuaikan logika webhook Xendit untuk memproses pembayaran lelang secara penuh.
- Alur BAST (Berita Acara Serah Terima) menggunakan Scan QR tetap dipertahankan. Saat QR di-scan, dana akan dicairkan secara penuh (setelah dipotong biaya platform) ke Saldo Aktif Supplier.

## Capabilities

### New Capabilities
- `auction-full-payment`: Mendukung alur pembayaran penuh 100% di awal via Xendit untuk transaksi lelang, menyederhanakan siklus pembayaran lelang menjadi setara dengan pesanan Spot Market.

### Modified Capabilities


## Impact

- **Controllers**: `BiddingController@acceptBid` (mengubah nominal invoice dan status awal pesanan), `OrderController@scanBarcode` (menghapus pembuatan invoice pelunasan), `OrderController@processRefund` (menyesuaikan pencairan refund 100%).
- **Frontend UI**: Halaman Lelang Customer, Daftar Pesanan Customer, Daftar Pesanan Supplier. Status dan tombol aksi pembayaran akan direstrukturisasi.
- **Model / Database**: Status pesanan `menunggu_dp` dan `dp_dibayar` serta `menunggu_pelunasan` tidak akan terpakai lagi untuk lelang baru. Kolom Xendit terkait invoice pelunasan tidak akan diisi lagi.
