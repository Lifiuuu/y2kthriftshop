## Why

Sebagian besar file `page.tsx` di AgriDirect (terutama `supplier/chat/page.tsx`, beberapa halaman admin, dan halaman utama/auth) masih mencampur logika bisnis (state, side-effects, API calls) dengan UI rendering dalam satu file yang terlalu besar. Sementara banyak halaman sudah punya custom hook (co-located di folder yang sama), hooks tersebut belum dipindah ke folder `hooks/` yang terpusat, dan banyak komponen UI berat belum menggunakan `next/dynamic`. Ini menyebabkan initial bundle yang lebih besar, rendering yang lebih lambat di Vercel, dan file yang sulit di-maintain ketika ada bug atau feature request baru.

## What Changes

- **Audit & Klasifikasi**: Scan seluruh 35 `page.tsx` di `app/`, `app/dashboard/`, `app/supplier/`, dan `app/admin/`, lalu klasifikasikan ke dalam tiga kategori: (A) Sudah bersih, (B) Perlu ekstraksi hook, (C) Perlu ekstraksi hook + komponen UI.
- **Ekstraksi Custom Hook**: Untuk setiap halaman Kategori B/C yang belum punya hook (terutama `supplier/chat/page.tsx`, halaman root `app/page.tsx`, `app/auth/forgot-password/page.tsx`, `app/auth/update-password/page.tsx`), pindahkan seluruh state/effect/API logic ke `use[NamaHalaman].ts` yang ditempatkan bersama file `page.tsx` (co-located pattern yang sudah dipakai di project ini).
- **Lazy Loading Komponen Berat**: Terapkan `next/dynamic` dengan `ssr: false` pada komponen berat seperti `MapPicker`, chart Recharts (`SalesChart`), modal besar, dan map-based components yang belum menggunakannya secara konsisten.
- **Pembersihan `page.tsx`**: Setelah ekstraksi, setiap `page.tsx` harus hanya berisi: import hook, destructure return values, dan return JSX utama — idealnya di bawah 100 baris.
- **`"use client"` Audit**: Pastikan `"use client"` hanya ada di file yang benar-benar butuh state/interaktivitas. Evaluasi apakah layout files sudah mematuhi ini.
- **TIDAK ADA perubahan logika, API, warna, atau UI** — murni restrukturisasi file.

## Capabilities

### New Capabilities
- `supplier-chat-hook`: Ekstraksi logika fetch chat rooms dari `supplier/chat/page.tsx` ke custom hook `useSupplierChatList.ts`
- `auth-forgot-password-hook`: Ekstraksi logika form & submit dari `auth/forgot-password/page.tsx` ke `useForgotPassword.ts`
- `auth-update-password-hook`: Ekstraksi logika form & submit dari `auth/update-password/page.tsx` ke `useUpdatePassword.ts`
- `consumer-checkout-address-hook`: Ekstraksi address modal state logic dari `dashboard/checkout/page.tsx` ke dalam `useCheckout.ts` (extend existing hook)
- `lazy-loading-standardization`: Standarisasi penggunaan `next/dynamic` untuk `MapPicker`, `SalesChart`, dan modal berat di semua portal

### Modified Capabilities
- `supplier-chat-hook`: Halaman `supplier/chat/page.tsx` saat ini mencampur semua logika fetch ke satu komponen function; requirement berubah sehingga page hanya boleh berisi UI rendering.
- `lazy-loading-standardization`: Beberapa halaman sudah punya `next/dynamic` untuk MapPicker (e.g., checkout), namun SalesChart di dashboard supplier dan beberapa halaman lain belum menggunakannya.

## Impact

- **Affected files**: 35 `page.tsx` di seluruh `app/` (teridentifikasi 5-10 yang butuh perubahan signifikan, sisanya sudah cukup bersih)
- **New files**: 3-5 custom hook files (`useSupplierChatList.ts`, `useForgotPassword.ts`, `useUpdatePassword.ts`)
- **Modified files**: `useCheckout.ts` (extend untuk address modal), beberapa `page.tsx` untuk dynamic imports
- **No API changes**: Semua route dan Supabase queries tetap sama
- **No UI/styling changes**: Semua warna, layout, dan komponen UI tetap identik
- **Build impact**: Diharapkan mengurangi initial JS bundle size dan meningkatkan Vercel Core Web Vitals (LCP, FID)
