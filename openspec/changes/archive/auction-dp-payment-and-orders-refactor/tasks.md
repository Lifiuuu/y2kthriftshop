## 1. Backend — BiddingController: Accept Bid + Xendit DP Invoice

- [x] 1.1 Di `BiddingController@acceptBid`, hapus validasi `payment_method` dari request (tidak lagi diperlukan dari frontend untuk flow lelang)
- [x] 1.2 Tambah pengecekan `xendit_sub_account_id` pada store pemenang sebelum memulai transaksi; return 503 jika tidak ada
- [x] 1.3 Dalam DB transaction, ubah pembuatan order: set `source='bidding'`, `is_from_auction=true`, `payment_status='menunggu_dp'`, `status='pending'`
- [x] 1.4 Tambah `use App\Services\XenditService;` dan inject `XenditService` ke constructor `BiddingController`
- [x] 1.5 Di luar transaksi DB, panggil `XenditService@createInvoice` dengan `external_id='AUCTION-DP-{order_id}'`, `amount = (int) ($order->total_price * 0.5)`, dan `for_sub_account_id = $store->xendit_sub_account_id`
- [x] 1.6 Simpan hasil Xendit response ke `xendit_dp_invoice_id` dan `xendit_dp_invoice_url` pada order jika berhasil; log warning jika gagal
- [x] 1.7 Ubah response `acceptBid` menjadi return `$order->fresh()` (bukan hanya `$order`) agar `xendit_dp_invoice_url` ikut terkirim
- [x] 1.8 Notify supplier accepted (sudah ada, pastikan tidak terpengaruh)

## 2. Backend — XenditWebhookController: Auction DP & Pelunasan Handlers

- [x] 2.1 Di `handleInvoicePaid`, tambah branch kondisi untuk `external_id` dengan prefix `AUCTION-DP-`: extract `order_id`, cari order, cek idempotency (`payment_status === 'dp_dibayar'`)
- [x] 2.2 Jika AUCTION-DP: update order `payment_status='dp_dibayar'`, `status='processing'`, increment `escrow_balance` sebesar 50% dari `total_price`
- [x] 2.3 Tambah branch untuk `external_id` dengan prefix `AUCTION-PELUNASAN-`: extract `order_id`, cari order, cek idempotency (`payment_status === 'paid'`)
- [x] 2.4 Jika AUCTION-PELUNASAN: update order `payment_status='paid'`, `status='completed'`, increment `escrow_balance` sebesar sisa 50% dari `total_price`
- [x] 2.5 Tambah log info untuk kedua event baru di atas (konsisten dengan pola existing)
- [x] 2.6 Tambah notifikasi ke supplier untuk kedua event (DP dikonfirmasi, pelunasan dikonfirmasi)

## 3. Frontend — useOrderList.ts: Tabs Reguler vs Lelang

- [x] 3.1 Tambah type `SourceType = 'reguler' | 'lelang'` dan state `activeSource` di `useOrderList`
- [x] 3.2 Ubah `fetchOrders` untuk fetch semua order tanpa filter source (atau fetch dua kali sesuai kebutuhan); pastikan response includes `source`, `payment_status`, `xendit_dp_invoice_url`
- [x] 3.3 Pisah `filteredOrders` berdasarkan `activeSource`: jika `'reguler'` filter `source === 'catalog'`, jika `'lelang'` filter `source === 'bidding'`
- [x] 3.4 Status tab (Semua, Belum Bayar, dst.) hanya aktif ketika `activeSource === 'reguler'`
- [x] 3.5 Tambah helper `getAuctionStatusBadge(order)` yang membaca `payment_status` untuk display badge lelang

## 4. Frontend — pesanan/page.tsx: UI Tabs & Kartu Pesanan Lelang

- [x] 4.1 Tambah source toggle/tabs di bagian atas halaman Pesanan: "Pesanan Reguler" | "Pesanan Lelang" — styling konsisten dengan tab status yang ada
- [x] 4.2 Pada tab "Pesanan Lelang", render daftar order lelang menggunakan komponen kartu yang berbeda (tidak mencoba render `order.items`)
- [x] 4.3 Kartu Pesanan Lelang menampilkan: nama toko, total_price, badge `payment_status` yang sesuai
- [x] 4.4 Jika `payment_status === 'menunggu_dp'` dan `xendit_dp_invoice_url` tidak null, tampilkan tombol "Bayar DP 50%" yang memanggil `window.open(order.xendit_dp_invoice_url, '_blank')`
- [x] 4.5 Jika `payment_status === 'dp_dibayar'`, tampilkan badge "DP Terkonfirmasi ✓" (hijau) tanpa tombol aksi pembayaran
- [x] 4.6 Jika `payment_status === 'paid'`, tampilkan badge "Lunas" (hijau gelap)
- [x] 4.7 Tambah link "Lihat Detail" ke `/dashboard/pesanan/{order.id}` pada setiap kartu lelang

## 5. Frontend — lelang/page.tsx & useConsumerLelang.ts: Bersihkan Halaman Bursa

- [x] 5.1 Di `useConsumerLelang.ts`, hapus semua state dan logika terkait DP manual (dpBid, dpFile, isDpUploading, dpError, submitDp, openDpModal) — sudah tidak digunakan
- [x] 5.2 Di `useConsumerLelang.ts`, hapus semua state dan logika Pelunasan manual (pelunasanBid, pelunasanFile, isPelunasanUploading, pelunasanError, submitPelunasan, openPelunasanModal)
- [x] 5.3 Di `useConsumerLelang.ts`, tambah state `categoryFilter` (string | null) dan `statusFilter` ('all' | 'open' | 'closed') dengan `filteredRequests` yang menerapkan filter ke `requests`
- [x] 5.4 Di `lelang/page.tsx`, hapus `<Modal Pembayaran DP>` dan `<Modal Pelunasan 50%>` beserta semua JSX dan import terkait
- [x] 5.5 Di `lelang/page.tsx`, hapus semua rendering status DP/pelunasan di dalam `requestCard` (bagian `{acceptedBid ? (...) : (...)}`)
- [x] 5.6 Untuk RFQ dengan `acceptedBid` (lelang sudah ditutup), ganti UI dengan pesan singkat "Tawaran diterima" + link/button "Lihat di Halaman Pesanan" yang mengarah ke `/dashboard/pesanan`
- [x] 5.7 Di `lelang/page.tsx`, tambah komponen Filter Bar: dropdown/toggle untuk kategori komoditas (sayur/buah/ikan/daging/produk peternakan) dan status (Semua/Aktif/Ditutup)
- [x] 5.8 Hubungkan Filter Bar ke `categoryFilter` dan `statusFilter` dari hook

## 6. Frontend — API & Types

- [x] 6.1 Di `lib/api.ts` (atau equivalent), update type `Order` untuk memastikan field `source`, `is_from_auction`, `payment_status`, `xendit_dp_invoice_url`, `bid_id` ada dan bertipe benar
- [x] 6.2 Pastikan `api.orders.list()` response include field-field di atas (backend `index` endpoint sudah return semua kolom dari model)
- [x] 6.3 Update atau hapus panggilan `api.bidding.acceptBid` di frontend jika masih menggunakan `payment_method` sebagai required field

## 7. Verifikasi & Testing

- [ ] 7.1 Test end-to-end: Customer accept bid → order terbuat dengan `payment_status='menunggu_dp'` → Xendit invoice terbuat (cek di Xendit dashboard staging)
- [ ] 7.2 Test webhook: simulate Xendit PAID callback dengan `external_id='AUCTION-DP-{order_id}'` → `payment_status` berubah menjadi `'dp_dibayar'`
- [ ] 7.3 Verifikasi halaman Pesanan menampilkan tab "Pesanan Lelang" dengan kartu dan tombol "Bayar DP 50%" yang aktif
- [ ] 7.4 Verifikasi halaman Bursa Lelang tidak menampilkan modal DP atau status pembayaran lelang
- [ ] 7.5 Verifikasi filter kategori dan status di Bursa Lelang berfungsi
- [ ] 7.6 Test skenario supplier tanpa `xendit_sub_account_id` → API return 503 dengan pesan yang benar
