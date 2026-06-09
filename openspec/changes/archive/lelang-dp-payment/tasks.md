## 1. Persiapan Types & Hook Customer

- [x] 1.1 Tambahkan tipe `DpPaymentBid` di `useConsumerLelang.ts` untuk menyimpan data bid yang dipilih (bidId, storeName, totalCost)
- [x] 1.2 Tambahkan state `dpBid`, `dpFile`, `isDpUploading`, dan `dpError` di `useConsumerLelang.ts`
- [x] 1.3 Implementasikan fungsi `openDpModal(bid)` yang menyimpan bid terpilih ke state `dpBid`
- [x] 1.4 Implementasikan fungsi `submitDp()` yang: upload file ke Supabase Storage `bukti_pembayaran/dp/{bidId}-{timestamp}.{ext}`, ambil public URL, lakukan UPDATE tabel `bids` dengan `dp_receipt_url`, `dp_amount` (50% dari total_cost), `payment_status = 'menunggu_verifikasi_dp'`
- [x] 1.5 Return `dpBid`, `dpFile`, `setDpFile`, `isDpUploading`, `dpError`, `openDpModal`, `submitDp`, `setDpBid` dari hook

## 2. UI Modal DP Customer

- [x] 2.1 Di `frontend/app/dashboard/lelang/page.tsx`, ganti logika tombol "Terima Tawaran" untuk memanggil `openDpModal(bid)` alih-alih `acceptBid()` langsung
- [x] 2.2 Tambahkan Modal DP Payment di bawah modal evaluasi: tampilkan nama supplier, harga total (format Rupiah), dan tagihan DP (50% dari total)
- [x] 2.3 Tambahkan kotak info rekening tujuan (Bank AgriDirect, No. Rek: 1234567890, a.n. PT AgriDirect Indonesia)
- [x] 2.4 Tambahkan `<input type="file" accept="image/*" />` untuk upload bukti transfer
- [x] 2.5 Tambahkan tombol "Konfirmasi Pembayaran DP" dengan loading state (`isDpUploading`) dan disabled state saat proses upload
- [x] 2.6 Tampilkan `dpError` sebagai teks merah di atas tombol submit jika ada error
- [x] 2.7 Styling menggunakan palet warna AgriDirect (`#1A3626`, `#F4EFE6`, amber-600) dan Tailwind CSS

## 3. Hook Supplier untuk Status DP

- [x] 3.1 Tambahkan state `myBids` (list tawaran yang sudah diajukan supplier dan diterima customer) di `useSupplierLelang.ts`
- [x] 3.2 Implementasikan fungsi `loadMyBids()` yang query tabel `bids` dari Supabase, filter berdasarkan `store_id` supplier yang login, dengan status `accepted`/`dp_...`
- [x] 3.3 Tambahkan state `dpVerifyBid` (bid yang sedang dibuka untuk verifikasi), `isDpConfirming`
- [x] 3.4 Implementasikan fungsi `confirmDp(bidId)` yang UPDATE tabel `bids`: set `payment_status = 'dp_dibayar'`
- [x] 3.5 Return `myBids`, `dpVerifyBid`, `setDpVerifyBid`, `isDpConfirming`, `confirmDp` dari hook

## 4. UI Panel Verifikasi DP Supplier

- [x] 4.1 Tambahkan section "Tawaran Diterima & Status DP" di `frontend/app/supplier/lelang/page.tsx`
- [x] 4.2 Render list `myBids`: tampilkan nama komoditas, nama customer, harga total
- [x] 4.3 Jika `payment_status === 'menunggu_dp'`: tampilkan badge kuning "Menunggu Customer Transfer DP"
- [x] 4.4 Jika `payment_status === 'menunggu_verifikasi_dp'`: tampilkan badge biru "Bukti DP Diterima" + tombol "Cek Bukti DP"
- [x] 4.5 Jika `payment_status === 'dp_dibayar'`: tampilkan badge hijau "DP Dikonfirmasi"
- [x] 4.6 Tambahkan Modal Verifikasi DP: tampilkan `<img src={dpVerifyBid.dp_receipt_url}>` dan tombol "Konfirmasi & Proses Pesanan"
- [x] 4.7 Tombol konfirmasi menggunakan warna `#1b4d3e` (hijau utama) dan disabled + loading state saat `isDpConfirming`
- [x] 4.8 Setelah konfirmasi berhasil, perbarui `myBids` di state lokal tanpa reload penuh
