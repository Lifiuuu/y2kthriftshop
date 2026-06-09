## Context

AgriDirect adalah marketplace B2B/B2C Agri dengan arsitektur:
- **Backend**: Laravel 11 (API) dengan Xendit xenPlatform untuk pembayaran
- **Frontend**: Next.js 16 (App Router) dengan TypeScript
- **Pembayaran**: Xendit xenPlatform — Invoice (escrow) + Split Payment ke Sub-Account Supplier

**Alur Split Payment:**
1. Customer bayar → Invoice dibuat di Sub-Account Supplier (via `for-user-id` header)
2. Xendit menerima pembayaran → Webhook fired → Backend catat `escrow_balance` supplier naik sebesar amount invoice (minus `platform_fee` yang otomatis diretain ke Master Account)
3. Customer scan barcode konfirmasi terima → Backend pindahkan `escrow_balance` → `active_balance` Supplier
4. Supplier withdraw → Backend panggil Xendit Disbursement dari Sub-Account Supplier

**Temuan isu kritis saat audit:**
- `netAmount` di `scanBarcode` dan `releaseFunds` menggunakan formula: `total_price - admin_fee - service_fee`. Formula ini salah karena `total_price` sudah termasuk `delivery_fee` dan `platform_fee`, sehingga `netAmount` = `subtotal + delivery_fee` ✓, bukan `total_price - platform_fee - delivery_fee` ✗.
- Rumus yang BENAR: `netAmount = total_price - admin_fee - service_fee` sudah benar jika `total_price = subtotal + delivery_fee + admin_fee + service_fee`. Perlu verifikasi definisi `total_price`.
- Di `OrderController::store`, `totalPrice = subtotal + deliveryFee + platformFee`, di mana `platformFee` = `admin_fee + service_fee`. Jadi `total_price - admin_fee - service_fee = subtotal + deliveryFee`. **Formula sudah benar.**
- Isu sesungguhnya: Webhook mungkin mencatat escrow yang tidak konsisten. Perlu verifikasi `XenditWebhookController`.
- Sisa UI manual payment perlu dihapus dari frontend.
- Beberapa endpoint frontend (`api.ts`) tidak cocok dengan routes backend.

## Goals / Non-Goals

**Goals:**
- Memastikan formula `netAmount` (dana ke supplier saat escrow release) = `subtotal + delivery_fee` dan terdokumentasi jelas dalam kode
- Memastikan tidak ada `delivery_fee` masuk ke `fees` array dalam Xendit Invoice payload
- Memverifikasi Xendit Webhook mencatat `escrow_balance` dengan jumlah yang benar
- Menghapus semua sisa UI manual payment di frontend
- Memastikan redirect ke Xendit `payment_url` selalu terjadi pada checkout non-COD
- Memastikan 100% konsistensi endpoint URL antara `api.ts` dan `routes/api.php`
- Melengkapi flow Customer, Supplier, dan Admin end-to-end tanpa error

**Non-Goals:**
- Refactor arsitektur payment (bukan penggantian Xendit)
- Penambahan payment method baru
- Fitur baru diluar scope audit (bukan tambah fitur, tapi perbaikan)

## Decisions

### Decision 1: netAmount Formula Verification

**Pilihan A** (Current): `netAmount = total_price - admin_fee - service_fee`
**Pilihan B** (Eksplisit): `netAmount = subtotal + delivery_fee`

Keduanya ekuivalen karena `total_price = subtotal + delivery_fee + admin_fee + service_fee`.

**Keputusan: Pakai Pilihan B** — lebih eksplisit dan tahan terhadap perubahan struktur `total_price`. Implementasikan dengan menyimpan `subtotal` di tabel `orders` atau hitung dari `order_items`.

**Alternatif Ditolak**: Menyimpan `subtotal` di tabel order memerlukan migrasi. Solusi: hitung dari `order_items.sum(quantity * unit_price)`.

### Decision 2: Xendit Invoice `fees` payload

Saat ini `XenditService::createInvoice` memasukkan `platform_fee` (= `admin_fee + service_fee`) ke dalam `fees` array. Ini benar.

**Keputusan**: Pastikan tidak ada penambahan `delivery_fee` ke `fees`. Kode sudah benar, hanya perlu verifikasi dan dokumentasi.

### Decision 3: Webhook escrow recording

Saat Xendit webhook paid diterima, backend harus increment `escrow_balance` supplier sebesar `total_price - platform_fee` (= dana yang masuk ke Sub-Account setelah platform_fee diretain Xendit).

**Keputusan**: Verifikasi `XenditWebhookController` menggunakan formula ini. Jika belum, perbaiki.

### Decision 4: Frontend Endpoint Audit

Lakukan audit manual semua `apiFetch(...)` di `api.ts` vs `routes/api.php`. Perbaiki ketidakcocokan yang ditemukan.

### Decision 5: Manual Payment UI Removal

Hapus semua elemen UI yang terkait manual payment:
- Form upload bukti pembayaran
- Input rekening bank manual oleh customer (bukan untuk komplain)
- Status "menunggu verifikasi admin untuk pembayaran"
- Tombol "sudah transfer"

Pertahankan: form rekening bank untuk **komplain/refund** (ini bukan manual payment).

## Risks / Trade-offs

- **[Risk]** Formula `netAmount` menggunakan kalkulasi dari `order_items` bisa salah jika ada diskon atau modifikasi harga setelah order dibuat → **Mitigation**: Simpan snapshot `subtotal` saat order dibuat, atau gunakan `total_price - admin_fee - service_fee` sebagai fallback yang terbukti ekuivalen.
- **[Risk]** Menghapus UI manual payment bisa memutus user yang sedang dalam proses bayar manual → **Mitigation**: Karena ini pre-launch, tidak ada data real. Hapus tuntas.
- **[Risk]** Endpoint mismatch antara frontend-backend sulit dideteksi tanpa integrasi testing → **Mitigation**: Audit manual baris per baris kedua file.
- **[Risk]** Xendit webhook validation (`x-callback-token`) mungkin tidak diimplementasi → **Mitigation**: Verifikasi dan tambahkan validasi jika belum ada.
