## Context

Saat ini, transaksi lelang di AgriDirect menggunakan skema Split Payment (DP 50% saat kesepakatan, Pelunasan 50% setelah barang tiba). Alur ini dirasa terlalu kompleks karena memerlukan sinkronisasi dua invoice terpisah via Xendit, dan membebani pengguna dengan langkah ekstra. Kita perlu menyederhanakan alur ini menjadi pembayaran penuh 100% di awal (di-escrow oleh sistem) sama seperti transaksi Spot Market.

## Goals / Non-Goals

**Goals:**
- Memastikan transaksi lelang dibayar penuh 100% via transfer bank Xendit pada saat konsumen menyetujui tawaran.
- Menyamakan siklus escrow dan pencairan dana (setelah BAST/QR Scan) antara lelang dan reguler.
- Menghapus kerumitan UI dan state pembayaran parsial.

**Non-Goals:**
- Merombak metode pembayaran Xendit itu sendiri.
- Mengubah alur pengiriman dan pelacakan barang di luar sistem BAST QR.

## Decisions

- **Total Harga dan Status Awal**: Di `BiddingController@acceptBid`, pembuatan order baru tidak lagi memisahkan 50%. Invoice Xendit dibuat untuk nominal 100%. Status pembayaran di-set menjadi `unpaid` atau `menunggu_pembayaran`.
- **Hapus Invoice Pelunasan**: Di `OrderController@scanBarcode`, blok kode khusus untuk `is_from_auction` yang bertugas membuat invoice pelunasan akan dihapus. Logika pencairan dana disamakan dengan Spot Market non-COD, di mana dana langsung masuk ke `active_balance` supplier.
- **Refund 100%**: Di `OrderController@processRefund`, tidak ada perubahan major karena refund sudah didesain memotong 100% transaksi (yang mana di sistem baru memang uangnya masuk 100% ke escrow).

## Risks / Trade-offs

- **[Risk]** Kompatibilitas dengan pesanan lelang lama yang statusnya masih `menunggu_dp` atau `dp_dibayar`.
- **Mitigation**: Perubahan ini diasumsikan bersifat "breaking change" yang diterapkan pada data yang masih fresh atau di tahap uji coba. Jika perlu, data lama dapat disesuaikan script migrasinya secara terpisah, atau kita membatasi efeknya hanya pada pesanan baru.
