# XENDIT SETUP GUIDE — AgriDirect (Sandbox Mode)

> Panduan lengkap untuk mengonfigurasi Xendit Payment Gateway + xenPlatform pada project AgriDirect.

---

## 1. Prasyarat

- Akun Xendit (daftar di [dashboard.xendit.co](https://dashboard.xendit.co))
- PHP 8.2+, Laravel 12+, Composer
- Node.js 18+, Next.js
- [Ngrok](https://ngrok.com/) (untuk expose localhost ke internet untuk webhook testing)

---

## 2. Mendapatkan API Keys dari Xendit Dashboard

### A. Secret Key (untuk API calls)

1. Login ke [dashboard.xendit.co](https://dashboard.xendit.co)
2. Klik profil (pojok kanan atas) → **Settings** → **API Keys**
3. Pastikan toggle di **Test Mode** (bukan Live Mode)
4. Klik **Generate Secret Key**
5. Copy key yang dimulai dengan `xnd_development_...`

### B. Webhook Callback Token (untuk validasi webhook)

1. Dari Settings → **Webhooks**
2. Scroll ke bawah ke **Callback Verification Token**
3. Copy tokennya

---

## 3. Update Environment Variables

Edit file `.env` di root project Laravel:

```env
# Xendit Payment Gateway (Sandbox Mode)
XENDIT_SECRET_KEY=xnd_development_XXXXXXXXXXXXXXXXXXXXXXXXXX
XENDIT_WEBHOOK_TOKEN=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

> ⚠️ **JANGAN** commit nilai secret ke Git. Gunakan `.env` yang ada di `.gitignore`.

---

## 4. Menjalankan Database Migrations ke Supabase

Karena tidak ada auto-migrate, jalankan manual via SQL atau `php artisan migrate`:

### Via SQL (Supabase Dashboard)

Buka **SQL Editor** di Supabase Dashboard dan jalankan SQL berikut secara berurutan:

#### Migration 1: Xendit fields di Stores
```sql
ALTER TABLE stores 
ADD COLUMN IF NOT EXISTS xendit_sub_account_id TEXT,
ADD COLUMN IF NOT EXISTS active_balance DECIMAL(15,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS escrow_balance DECIMAL(15,2) DEFAULT 0;
```

#### Migration 2: Xendit fields di Orders
```sql
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS payment_url TEXT,
ADD COLUMN IF NOT EXISTS xendit_invoice_id TEXT,
ADD COLUMN IF NOT EXISTS admin_fee DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS service_fee DECIMAL(10,2) DEFAULT 2000;

-- Tambah value ENUM (PostgreSQL)
ALTER TYPE orders_status_enum ADD VALUE IF NOT EXISTS 'komplain';
ALTER TYPE orders_status_enum ADD VALUE IF NOT EXISTS 'refunded';
```

> **Catatan:** Jika `orders_status_enum` bukan tipe ENUM tapi `varchar`, lewati ALTER TYPE dan pastikan validasi status di kode aplikasi sudah diupdate.

#### Migration 3: Tabel Refunds
```sql
CREATE TABLE IF NOT EXISTS refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  evidence_url TEXT,
  bank_code VARCHAR(50) NOT NULL,
  account_number VARCHAR(50) NOT NULL,
  account_name VARCHAR(100),
  amount DECIMAL(15,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'failed')),
  failure_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refunds_order_status ON refunds(order_id, status);
```

#### Migration 4: Tabel Store Penalties
```sql
CREATE TABLE IF NOT EXISTS store_penalties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  penalty_amount DECIMAL(15,2) NOT NULL,
  reason VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_penalties_store ON store_penalties(store_id);
```

---

## 5. Setup Ngrok untuk Webhook Testing

Xendit perlu mengakses server Anda melalui URL publik untuk mengirim webhook.

### Install & Jalankan Ngrok

```bash
# Install Ngrok (jika belum)
# https://ngrok.com/download

# Expose Laravel local server (port 8000)
ngrok http 8000
```

Ngrok akan memberikan URL seperti: `https://abcd1234.ngrok-free.app`

### Daftarkan Webhook URL di Xendit Dashboard

1. Xendit Dashboard → **Settings** → **Webhooks**
2. Klik **+ Add Webhook**
3. Masukkan URL: `https://abcd1234.ngrok-free.app/api/webhooks/xendit`
4. Pilih event: **Invoice Paid** (`invoice.paid`)
5. Simpan

> ⚠️ URL Ngrok berubah setiap restart. Update di Xendit Dashboard setiap kali restart Ngrok.

---

## 6. Mengaktifkan xenPlatform (Sub-Account)

Untuk menggunakan Split Payment, fitur **xenPlatform** harus diaktifkan di akun Xendit.

1. Hubungi Xendit Support atau aktivasi melalui Dashboard
2. Setelah aktif, Sub-Account bisa dibuat via API (sudah otomatis saat toko diverifikasi Admin)

---

## 7. Testing dengan Xendit Invoice Simulator

Setelah setup:

1. Buat pesanan dari frontend dengan metode `va` atau `qris`
2. Backend akan membuat Xendit Invoice dan mengembalikan `payment_url`
3. Frontend akan redirect ke `payment_url` (halaman invoice Xendit)
4. Di halaman invoice Xendit **Test Mode**, klik **Simulate Payment** atau gunakan:

### Simulate Invoice Paid via API

```bash
curl -X POST https://api.xendit.co/v2/invoices/{invoice_id}/simulate_payment \
  -u xnd_development_YOUR_SECRET_KEY: \
  -H "Content-Type: application/json"
```

Atau gunakan Xendit Dashboard → Invoices → Klik Invoice → **Simulate Payment**

---

## 8. Flow Pembayaran Lengkap

```
Customer Checkout (non-COD)
        ↓
Backend: POST /api/orders
    → XenditService::createInvoice()
    → Simpan payment_url & xendit_invoice_id
        ↓
Frontend: window.location.href = order.payment_url
        ↓
Customer membayar di Xendit Invoice Page
        ↓
Xendit → POST /api/webhooks/xendit (invoice.paid)
    → Validasi x-callback-token
    → Update order: payment_status=paid, status=processing
    → Increment store.escrow_balance
        ↓
Supplier: proses dan kirim pesanan
    → status = shipped
        ↓
Customer konfirmasi terima
    → POST /api/orders/{id}/release-funds
    → escrow_balance → active_balance (Supplier)
    → status = completed
        ↓
[Jika ada masalah]
Customer: POST /api/orders/{id}/complaint
        ↓
Admin: POST /api/admin/orders/{id}/refund
    → XenditService::createDisbursement()
    → Kirim dana ke Customer
    → Potong denda Rp15.000 dari Supplier active_balance
    → Buat record store_penalties
```

---

## 9. Variabel Environment Lengkap untuk Production

```env
# App
APP_ENV=production
APP_URL=https://your-laravel-domain.com
FRONTEND_URL=https://your-nextjs-domain.com

# Xendit (GANTI ke Live Keys untuk production)
XENDIT_SECRET_KEY=xnd_production_XXXXXXXXXXXXXXXXXX
XENDIT_WEBHOOK_TOKEN=your_production_webhook_token

# Supabase (sama seperti sandbox)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_JWT_SECRET=...
```

---

## 10. Troubleshooting

| Problem | Solusi |
|---------|--------|
| Webhook 401 Unauthorized | Pastikan `XENDIT_WEBHOOK_TOKEN` di `.env` sama persis dengan token di Xendit Dashboard |
| Invoice tidak terbuat | Pastikan store sudah punya `xendit_sub_account_id` (toko harus diverifikasi Admin) |
| Order status tidak update setelah bayar | Cek URL webhook di Xendit Dashboard, cek log Laravel `storage/logs/laravel.log` |
| Disbursement gagal | Pastikan `bank_code` valid (lihat [Xendit Bank List](https://developers.xendit.co/api-reference/#disbursements)) |
| `ENUM` error di migration | Jika status di orders menggunakan VARCHAR bukan ENUM, lewati `ALTER TYPE` dan gunakan `CHECK` constraint |

---

*Dibuat oleh: AgriDirect Dev Team | Terakhir diupdate: 2026-06-05*
