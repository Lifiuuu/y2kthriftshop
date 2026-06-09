## 1. Backend Controllers Refactor

- [x] 1.1 Update `BiddingController@acceptBid`: Ubah perhitungan `total_price` menjadi 100% (harga tawaran x volume + ongkir). Buat tagihan Xendit untuk 100% secara langsung menggunakan Sub-Account Supplier. Ubah `payment_status` menjadi `unpaid` / `menunggu_pembayaran`.
- [x] 1.2 Update `OrderController@scanBarcode`: Hapus logika pembuatan invoice Pelunasan Xendit yang khusus berjalan saat `is_from_auction` bernilai true. Samakan logika pembagian uang dan penyelesaian order persis seperti pesanan reguler Spot Market.
- [x] 1.3 Update `XenditWebhookController`: Sesuaikan agar saat invoice lelang (invoice penuh) dibayar, `payment_status` berubah menjadi `paid` (jika sistem menggunakan paid) dan `status` menjadi `processing` (siap kirim) seperti reguler, hapus handling webhook yang spesifik ke status `dp_dibayar` atau `menunggu_pelunasan` jika ada.

## 2. Frontend UI / Logic Cleanup

- [x] 2.1 Update Halaman Customer (Lelang & Pesanan): Hapus tombol, modal, atau instruksi terkait "Upload Bukti DP", "Bayar Pelunasan", atau validasi DP. Pastikan redirect Xendit langsung ke URL pembayaran penuh setelah "Terima Tawaran".
- [x] 2.2 Update Halaman Supplier (Daftar Pesanan): Hapus komponen UI terkait validasi/verifikasi DP. Order lelang baru akan langsung muncul sebagai `processing` setelah dibayar, sama seperti order reguler.
