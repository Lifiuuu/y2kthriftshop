## Why

Saat ini, ketika Customer menerima tawaran lelang (Accept Bid), alur pembayaran tidak terintegrasi dengan Xendit — Customer hanya diminta upload bukti transfer manual dan menunggu verifikasi supplier. Selain itu, UI tracking status pesanan lelang yang sudah menang (DP, pengiriman, pelunasan) tercampur di halaman **Bursa Lelang**, bukan di halaman **Pesanan**, sehingga membingungkan dan tidak konsisten dengan alur pesanan reguler.

## What Changes

- **acceptBid endpoint** diubah: saat bid diterima, sistem otomatis membuat record `orders` dengan `source='bidding'`, `is_from_auction=true`, `payment_status='menunggu_dp'`, lalu langsung men-generate Xendit Invoice untuk DP 50% (dengan split payment ke sub-account supplier) — menggantikan alur upload bukti manual.
- **Xendit Webhook** diperluas: tambah handler baru untuk mengenali invoice DP lelang (`external_id` bertipe `AUCTION-DP-{order_id}`) dan invoice Pelunasan (`AUCTION-PELUNASAN-{order_id}`), sehingga `payment_status` di tabel `orders` diperbarui otomatis.
- **Halaman Pesanan** ditambah UI Tabs baru: "Pesanan Reguler" (source=catalog) dan "Pesanan Lelang" (source=bidding). Pada tab Pesanan Lelang, kartu pesanan menampilkan tombol "Bayar DP 50%" yang mengarah langsung ke `xendit_dp_invoice_url`.
- **Halaman Bursa Lelang** dibersihkan: hapus semua UI terkait status pembayaran DP / tracking pesanan lelang yang sudah menang. Tambahkan komponen Filter (kategori komoditas, budget, deadline) agar Customer mudah mencari lelang aktif.
- Tidak ada migration baru — semua kolom yang diperlukan (`source`, `is_from_auction`, `payment_status`, `xendit_dp_invoice_id`, `xendit_dp_invoice_url`, `xendit_pelunasan_invoice_id`, `xendit_pelunasan_invoice_url`) sudah ada di tabel `orders`.

## Capabilities

### New Capabilities

- `auction-dp-xendit-invoice`: Saat bid diterima, backend membuat order bidding dan men-generate Xendit Invoice DP 50% secara otomatis dengan split payment ke supplier sub-account.
- `auction-order-tracking-in-pesanan`: UI tracking pesanan lelang (DP, pengiriman, pelunasan) dipindahkan ke halaman Pesanan dengan tab terpisah "Pesanan Lelang".
- `auction-webhook-handler`: Xendit Webhook Controller diperluas untuk memproses pembayaran DP dan Pelunasan invoice khusus lelang.
- `bursa-lelang-feed-and-filter`: Halaman Bursa Lelang difokuskan sebagai feed lelang aktif saja, dengan filter komoditas/budget/deadline.

### Modified Capabilities

- `bidding-accept`: Alur accept bid berubah — tidak lagi hanya membuat order kosong, tapi juga men-generate Xendit Invoice DP langsung.

## Impact

- **Backend**: `BiddingController@acceptBid` (buat order + Xendit DP invoice), `XenditWebhookController` (tambah handler AUCTION-DP & AUCTION-PELUNASAN).
- **Frontend**: `useOrderList.ts` & `pesanan/page.tsx` (tabs Reguler vs Lelang, tombol Bayar DP), `useConsumerLelang.ts` & `lelang/page.tsx` (hapus tracking status, tambah filter feed).
- **Tidak ada** perubahan skema database / migration.
- **Xendit**: Menggunakan `XenditService@createInvoice` yang sudah ada; hanya external_id prefix yang berbeda (`AUCTION-DP-` dan `AUCTION-PELUNASAN-`).
