## 1. Global Audit & Klasifikasi

- [x] 1.1 Baca semua 35 file `page.tsx` di `app/`, `app/dashboard/`, `app/supplier/`, `app/admin/`, dan `app/auth/`
- [x] 1.2 Konfirmasi kategori setiap file: (A) Sudah bersih, (B) Perlu ekstraksi hook, (C) Perlu lazy loading fix
- [x] 1.3 Identifikasi semua komponen yang menggunakan `MapPicker` tanpa `next/dynamic`
- [x] 1.4 Identifikasi semua komponen yang menggunakan `SalesChart` (Recharts) tanpa `next/dynamic`
- [x] 1.5 Identifikasi semua `page.tsx` yang memiliki `"use client"` tapi tidak menggunakan state/hooks browser

## 2. Fase 1 — Ekstraksi Hook: Supplier Chat List

- [x] 2.1 Buat file `app/supplier/chat/useSupplierChatList.ts` — pindahkan semua state (`storeId`, `rooms`, `isLoading`, `error`) dan `useEffect` fetch logic dari `page.tsx`
- [x] 2.2 Export type `ChatRoomRow` dari hook file (atau dari file types terpisah)
- [x] 2.3 Update `app/supplier/chat/page.tsx` — hapus semua logika bisnis, import hook, destructure return values, pertahankan UI identik
- [x] 2.4 Verifikasi `supplier/chat/page.tsx` < 100 baris dan tidak ada `useState`/`useEffect`/Supabase import
- [x] 2.5 Jalankan `npm run build` di `frontend/` dan pastikan tidak ada TypeScript error

## 3. Fase 2 — Ekstraksi Hook: Auth Forgot Password

- [x] 3.1 Baca dan audit `app/auth/forgot-password/page.tsx` (9.6KB, ~200+ baris)
- [x] 3.2 Buat `app/auth/forgot-password/useForgotPassword.ts` — pindahkan semua form logic (react-hook-form, state, Supabase calls)
- [x] 3.3 Update `app/auth/forgot-password/page.tsx` — import hook, pertahankan UI 100% identik
- [x] 3.4 Verifikasi halaman < 80 baris dan tidak ada business logic inline
- [x] 3.5 Jalankan `npm run build` dan pastikan tidak ada error

## 4. Fase 3 — Ekstraksi Hook: Auth Update Password

- [x] 4.1 Baca dan audit `app/auth/update-password/page.tsx` (13KB, ~280+ baris)
- [x] 4.2 Buat `app/auth/update-password/useUpdatePassword.ts` — pindahkan semua form logic, validation, password show/hide state, Supabase calls
- [x] 4.3 Update `app/auth/update-password/page.tsx` — import hook, pertahankan UI 100% identik
- [x] 4.4 Verifikasi halaman < 80 baris dan tidak ada business logic inline
- [x] 4.5 Jalankan `npm run build` dan pastikan tidak ada error

## 5. Fase 4 — Extend Hook: Dashboard Checkout Address Modal

- [x] 5.1 Baca `app/dashboard/checkout/useCheckout.ts` untuk memahami return API yang ada
- [x] 5.2 Pindahkan address modal state (`isAddressModalOpen`, `addressModalTab`, `allAddresses`, `selectedAddress`, field form, handlers) dari `page.tsx` ke `useCheckout.ts`
- [x] 5.3 Pindahkan `fetchAddresses` useEffect dan semua handler modal ke hook
- [x] 5.4 Pindahkan `reverseGeocode` utility function ke hook (atau ke `lib/`)
- [x] 5.5 Update `app/dashboard/checkout/page.tsx` — import expanded hook, hapus address modal state/handlers
- [x] 5.6 Verifikasi `checkout/page.tsx` < 150 baris, fungsionalitas modal address identik
- [x] 5.7 Jalankan `npm run build` dan pastikan tidak ada TypeScript error

## 6. Fase 5 — Lazy Loading Standardization

- [x] 6.1 Audit `app/supplier/dashboard/page.tsx` — tambahkan `next/dynamic` untuk `SalesChart` jika belum ada
- [x] 6.2 Audit `app/dashboard/page.tsx` — tambahkan `next/dynamic` untuk `SalesChart` jika ada
- [x] 6.3 Cari semua import `MapPicker` di codebase yang tidak menggunakan `next/dynamic` dan perbaiki
- [x] 6.4 Tambahkan `loading` placeholder ke semua dynamic imports (skeleton `animate-pulse`)
- [x] 6.5 Jalankan `npm run build` dan pastikan tidak ada warning atau error SSR

## 7. Fase 6 — `"use client"` Audit

- [x] 7.1 Periksa `app/403/page.tsx` — hapus `"use client"` jika tidak ada state/interactivity
- [x] 7.2 Periksa `app/diagnostics/page.tsx` — evaluasi apakah bisa jadi Server Component
- [x] 7.3 Periksa `app/dashboard/chat/page.tsx` dan `app/dashboard/chat/[roomId]/page.tsx`
- [x] 7.4 Periksa `app/supplier/chat/[roomId]/page.tsx`
- [x] 7.5 Pastikan semua layout files (`layout.tsx`) tidak memiliki `"use client"` yang tidak perlu
- [x] 7.6 Jalankan `npm run build` final — pastikan build sukses tanpa error

## 8. Verifikasi Final

- [ ] 8.1 Jalankan `npm run dev` dan test manual semua halaman yang di-refactor di browser
- [ ] 8.2 Test supplier chat list — pastikan percakapan muncul dan unread count berfungsi
- [ ] 8.3 Test forgot password flow — pastikan email terkirim dan success state tampil
- [ ] 8.4 Test update password flow — pastikan validasi dan submit berfungsi
- [ ] 8.5 Test checkout address modal — tambah alamat baru, pilih alamat, pastikan koordinat ter-update
- [ ] 8.6 Test SalesChart di supplier dashboard — pastikan chart render dengan benar
- [ ] 8.7 Konfirmasi tidak ada `console.log` debug yang tersisa di file yang di-refactor
- [ ] 8.8 Deploy ke Vercel staging — pastikan tidak ada Error 500 atau ReferenceError
