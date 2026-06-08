## Why

Alur penerimaan tawaran lelang saat ini langsung membuat pesanan tanpa mekanisme komitmen finansial dari customer. Menambahkan pembayaran DP 50% memastikan kedua pihak berkomitmen sebelum supplier memproses pesanan, mengurangi risiko pembatalan sepihak.

## What Changes

- **Customer** – Tombol "Terima Tawaran" sekarang membuka modal DP sebelum pesanan dibuat, meminta upload bukti transfer DP 50%.
- **Supplier** – Halaman bursa lelang menampilkan status pembayaran DP pada tawaran yang sudah diterima, dengan modal verifikasi bukti bayar.
- Tabel `bids` memanfaatkan kolom baru: `payment_status`, `dp_amount`, `dp_receipt_url` yang sudah tersedia di database.
- Supabase Storage bucket `bukti_pembayaran` digunakan untuk menyimpan bukti transfer (sudah tersedia).

## Capabilities

### New Capabilities
- `dp-payment-customer`: Modal checkout DP di sisi customer — menampilkan ringkasan, info rekening, form upload bukti, dan logika update tabel `bids`.
- `dp-verification-supplier`: Panel verifikasi DP di sisi supplier — badge status, modal preview bukti, dan konfirmasi DP diterima.

### Modified Capabilities
- (tidak ada perubahan spec-level pada capability yang sudah ada)

## Impact

- `frontend/app/dashboard/lelang/page.tsx` – Tambah modal DP payment, ganti logika "Terima Tawaran".
- `frontend/app/dashboard/lelang/useConsumerLelang.ts` – Tambah state dan fungsi DP.
- `frontend/app/supplier/lelang/page.tsx` – Tambah badge status dan modal verifikasi DP.
- `frontend/app/supplier/lelang/useSupplierLelang.ts` – Tambah logika fetch bids milik supplier dan konfirmasi DP.
- Supabase client digunakan langsung untuk storage upload dan update tabel `bids`.
