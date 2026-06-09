## Context

**Current state:**  
Saat Customer menekan "Terima Tawaran" di halaman Bursa Lelang, frontend langsung membuka modal yang meminta Customer mengupload bukti transfer manual. Data disimpan ke kolom `dp_receipt_url` dan `payment_status` di tabel `bids` (bukan `orders`). Supplier harus memverifikasi secara manual. Setelah diterima, status tracking (DP, pengiriman, pelunasan) tetap ditampilkan di halaman **Bursa Lelang** (`/dashboard/lelang`), bukan di **Pesanan** (`/dashboard/pesanan`).

**Constraints:**
- Tabel `orders` sudah memiliki semua kolom yang dibutuhkan: `source`, `is_from_auction`, `payment_status` (enum: `menunggu_dp`, `dp_dibayar`, dll.), `xendit_dp_invoice_id`, `xendit_dp_invoice_url`, `xendit_pelunasan_invoice_id`, `xendit_pelunasan_invoice_url`.
- `XenditService@createInvoice` sudah mendukung split payment via `xendit_sub_account_id`.
- Tidak boleh ada migration baru.

---

## Goals / Non-Goals

**Goals:**
- Otomatisasi pembayaran DP 50% via Xendit saat bid diterima (hapus alur upload manual untuk DP).
- Memindahkan seluruh UI tracking pesanan lelang ke halaman Pesanan (`/dashboard/pesanan`) dengan tabs "Pesanan Reguler" vs "Pesanan Lelang".
- Membersihkan halaman Bursa Lelang menjadi feed-only + filter pencarian.
- Webhook Xendit memperbarui `payment_status` di tabel `orders` secara otomatis untuk invoice DP dan Pelunasan lelang.

**Non-Goals:**
- Mengubah alur pelunasan 50% — pelunasan tetap via upload manual untuk saat ini (hanya DP yang dimigrasi ke Xendit).
- Mengubah alur pesanan reguler (catalog/checkout) yang sudah berjalan.
- Membuat migration baru atau menambah kolom baru.
- Menghapus tabel `bids` atau mengubah relasi data existing.

---

## Decisions

### 1. Order dibuat di `acceptBid`, bukan di endpoint terpisah

**Decision:** Membuat record `orders` sekaligus generate Xendit Invoice DP di dalam satu transaksi DB pada endpoint `PUT /api/requests/{id}/accept-bid`. Pemanggilan Xendit dilakukan **di luar** transaksi (sama dengan pola di `OrderController@store`) untuk menghindari koneksi pooler menggantung.

**Rationale:** Konsisten dengan pola existing di `OrderController`; menjamin atomicity antara perubahan status bid dan pembuatan order; menghindari race condition jika ada dua request accept bid bersamaan.

**Alternative considered:** Endpoint `POST /api/orders/from-bid` terpisah yang dipanggil frontend setelah accept. Ditolak karena menambah kompleksitas client-side dan potensi partial state (bid accepted tapi order belum dibuat).

### 2. External ID Xendit: prefix `AUCTION-DP-{order_id}` dan `AUCTION-PELUNASAN-{order_id}`

**Decision:** Gunakan prefix berbeda dari pesanan reguler (`ORDER-{order_id}`) untuk membedakan jenis invoice di webhook handler.

**Rationale:** Webhook handler perlu membedakan apakah invoice yang PAID adalah DP lelang atau pelunasan lelang, karena tindakan yang berbeda (set `payment_status='dp_dibayar'` vs `'paid'`). Prefix eksplisit di `external_id` adalah cara paling simpel tanpa perlu lookup DB tambahan.

### 3. Tabs di halaman Pesanan berdasarkan kolom `source`

**Decision:** `useOrderList.ts` diubah untuk menambah dua kategori utama: "Pesanan Reguler" (filter `source='catalog'`) dan "Pesanan Lelang" (filter `source='bidding'`). Tab status (Semua, Belum Bayar, dst.) hanya berlaku di dalam kategori "Pesanan Reguler". Pada kategori "Pesanan Lelang", ditampilkan state khusus berdasarkan `payment_status`.

**Rationale:** Kolom `source` sudah ada dan ter-populate di semua order. Ini cara paling bersih tanpa query tambahan.

**Alternative considered:** Satu daftar campuran dengan badge label. Ditolak karena alur aksi (tombol Bayar DP vs tombol Lihat Rincian reguler) terlalu berbeda untuk digabung.

### 4. Pembayaran DP: redirect ke Xendit Invoice URL (bukan modal upload)

**Decision:** Setelah order terbuat, `xendit_dp_invoice_url` disimpan ke tabel `orders`. Di halaman Pesanan Lelang, tombol "Bayar DP 50%" membuka URL tersebut di tab baru (`window.open`).

**Rationale:** Sesuai dengan pola `pesanan/{id}/bayar` yang sudah ada untuk pesanan reguler. Tidak perlu membangun UI pembayaran custom; Xendit hosted page sudah handle semua metode.

### 5. Webhook: extend `XenditWebhookController` bukan buat controller baru

**Decision:** Tambah branch kondisi di `handleInvoicePaid` untuk membedakan `AUCTION-DP-` dan `AUCTION-PELUNASAN-` dari `ORDER-`.

**Rationale:** Satu entry point webhook lebih mudah di-maintain dan tidak perlu konfigurasi route/Xendit dashboard tambahan.

---

## Risks / Trade-offs

- **[Risk] Supplier tidak punya `xendit_sub_account_id`** → Mitigation: Cek seperti di `OrderController@store`; return error 503 dengan pesan jelas agar Customer tahu tidak bisa bayar online dan hubungi supplier.
- **[Risk] Webhook tidak diterima** (network issue, Xendit retry) → Mitigation: Idempotency check sudah ada di webhook handler (`payment_status === 'dp_dibayar'` → skip); Xendit otomatis retry sampai 48 jam.
- **[Risk] `acceptBid` dipanggil tanpa `delivery_address`** → Mitigation: Validasi `delivery_address` tetap required di request validation.
- **[Risk] Data bid lama (payment_status di `bids`, bukan `orders`)** → Trade-off yang diterima: Data lama di tabel `bids` tidak dimigrasikan; frontend baru hanya membaca dari `orders`. Bid lama yang sudah `menunggu_verifikasi_dp` tetap terlihat di halaman Bursa Lelang lama (tidak di-break).

---

## Migration Plan

1. Deploy backend changes (`BiddingController`, `XenditWebhookController`) — backward compatible karena endpoint dan webhook route tidak berubah.
2. Deploy frontend changes (`lelang/page.tsx`, `pesanan/page.tsx`, hooks) — UI baru langsung aktif.
3. Order lama (source='bidding' dengan payment_status lama di `bids`) tidak terpengaruh karena tidak ada data order lama yang `payment_status='menunggu_dp'` di tabel `orders` untuk flow baru.

**Rollback:** Revert commit backend + frontend ke versi sebelumnya. Tidak ada schema change yang perlu di-rollback.

---

## Open Questions

- Apakah pelunasan 50% juga perlu dimigrasi ke Xendit Invoice dalam iterasi yang sama, atau tetap manual?
- Apakah perlu notifikasi push ke Customer saat Xendit webhook menerima konfirmasi DP?
