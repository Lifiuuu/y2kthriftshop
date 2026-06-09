## Why

AgriDirect sedang memasuki fase **End-to-End Testing** sebelum go-live. Audit menyeluruh diperlukan untuk memastikan alur pembayaran Xendit xenPlatform (Split Payment/Escrow) sudah 100% benar dari sisi perhitungan dana, integrasi frontend-backend, dan kelengkapan fitur ketiga role (Admin, Supplier, Customer).

Ditemukan sejumlah isu kritis:
1. **Rumus `netAmount` (dana ke Supplier) salah** — saat ini `total_price - admin_fee - service_fee`, namun `total_price` sudah include `delivery_fee`, jadi rumusnya seharusnya `subtotal + delivery_fee` (atau `total_price - platform_fee`). Kedua rumus ekuivalen tetapi harus dipastikan konsisten.
2. **Xendit Invoice `fees` payload** — field `fees` di createInvoice hanya boleh berisi keuntungan platform, bukan `delivery_fee`.
3. **Redirect ke Xendit** — saat checkout non-COD, `payment_url` dari backend sudah dicapture dan `window.location.href` sudah ada di `useCheckout.ts`. Namun perlu diverifikasi tidak ada path yang mem-bypass redirect ini.
4. **Sisa UI Manual Payment** — perlu audit apakah masih ada komponen "upload bukti transfer" atau form pembayaran manual yang belum dihapus.
5. **Kelengkapan alur role** — beberapa fitur (tracking supplier withdrawal, admin dispute approval UI) perlu dipastikan terhubung penuh.

## What Changes

- **[BACKEND]** Perbaiki `netAmount` di `scanBarcode` dan `releaseFunds` di `OrderController.php` agar formula konsisten dan benar: `subtotal_items + delivery_fee`.
- **[BACKEND]** Pastikan `fees` array di `XenditService::createInvoice` hanya menyertakan `platform_fee` (admin_fee + service_fee), bukan delivery_fee.
- **[BACKEND]** Verifikasi Webhook Xendit (`XenditWebhookController`) memindahkan dana ke `escrow_balance` supplier dengan jumlah benar (bukan total invoice).
- **[BACKEND]** Pastikan `SupplierController::salesSummary` menghitung revenue sebagai `subtotal items + delivery_fee` (pendapatan bersih supplier), bukan `total_price` order.
- **[FRONTEND]** Audit `useCheckout.ts` — redirect `window.location.href` ke Xendit sudah benar, verifikasi tidak ada fallback yang melewati pembayaran.
- **[FRONTEND]** Hapus semua sisa UI manual payment (form upload bukti, dsb) di seluruh frontend.
- **[FRONTEND]** Pastikan endpoint di `api.ts` 100% match dengan `routes/api.php`.
- **[FRONTEND]** Perbaiki tampilan invoice/detail pesanan agar menampilkan rincian biaya secara akurat (subtotal, delivery, platform_fee, total).
- **[FRONTEND]** Lengkapi UI fitur Admin: dispute/refund approval, supplier withdrawal verification.
- **[FRONTEND]** Lengkapi UI fitur Supplier: tracking status withdrawal, notifikasi.

## Capabilities

### New Capabilities
- `xendit-split-payment-audit`: Audit dan perbaikan kalkulasi Split Payment Xendit xenPlatform — pastikan semua endpoint yang memanipulasi saldo (escrow, active_balance, disbursement) menggunakan formula yang benar dan konsisten.

### Modified Capabilities
- `order-checkout`: Verifikasi dan perbaikan alur checkout non-COD — pastikan redirect ke Xendit `payment_url` selalu terjadi, dan tidak ada fallback ke mode manual payment.
- `order-management`: Perbaikan status order dan perhitungan dana saat release escrow (scan barcode / release funds).
- `admin-dispute-management`: Pastikan UI dispute/refund approval Admin terhubung ke backend dengan benar.

## Impact

**Backend files:**
- `app/Http/Controllers/Api/OrderController.php` — perbaikan formula `netAmount`
- `app/Services/XenditService.php` — verifikasi `fees` payload pada createInvoice
- `app/Http/Controllers/Api/XenditWebhookController.php` — verifikasi logika escrow
- `app/Http/Controllers/Api/SupplierController.php` — verifikasi kalkulasi revenue

**Frontend files:**
- `frontend/lib/api.ts` — sinkronisasi endpoint
- `frontend/app/dashboard/checkout/useCheckout.ts` — verifikasi redirect Xendit
- `frontend/app/dashboard/pesanan/[id]/page.tsx` — hapus manual payment UI, perbaiki tampilan biaya
- `frontend/app/supplier/` — kelengkapan fitur withdrawal tracking
- `frontend/app/admin/` — kelengkapan UI dispute approval
