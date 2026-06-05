## Context

AgriDirect adalah aplikasi Next.js 14+ (App Router) yang terdiri dari tiga portal: **Consumer Dashboard** (`app/dashboard/`), **Supplier Portal** (`app/supplier/`), dan **Admin Panel** (`app/admin/`). Saat ini terdapat 35 file `page.tsx` di seluruh proyek.

Audit menunjukkan bahwa mayoritas halaman sudah mengadopsi pola custom hook co-located (contoh: `useSupplierToko.ts`, `useCheckout.ts`, `useOrderList.ts`), tetapi ada beberapa halaman yang **belum terekstraksi** dan masih mencampur logika bisnis dengan UI di satu file. Selain itu, penggunaan `next/dynamic` untuk komponen berat belum konsisten.

**State saat ini:**
| Kategori | Halaman | Status |
|---|---|---|
| Sudah bersih (hook ada) | `supplier/toko`, `supplier/produk`, `supplier/pesanan`, `supplier/lelang`, `supplier/dashboard`, `admin/*`, `auth/`, `dashboard/checkout`, `dashboard/keranjang`, `dashboard/lelang`, `dashboard/scan`, `dashboard/search`, `dashboard/pesanan` | ✅ Tidak perlu refactor |
| Perlu ekstraksi hook | `supplier/chat/page.tsx` (274 baris, semua logika inline) | 🔴 Prioritas Tinggi |
| Perlu ekstraksi hook | `app/auth/forgot-password/page.tsx` (belum ada hook) | 🟡 Prioritas Medium |
| Perlu ekstraksi hook | `app/auth/update-password/page.tsx` (belum ada hook) | 🟡 Prioritas Medium |
| Perlu lazy loading | `SalesChart` di `supplier/dashboard`, `dashboard/page.tsx` | 🟡 Prioritas Medium |
| Perlu address modal hook | `dashboard/checkout/page.tsx` (modal state masih inline di page) | 🟡 Prioritas Medium |

## Goals / Non-Goals

**Goals:**
- Setiap `page.tsx` harus menjadi "thin wrapper" — hanya import hook, destructure, dan return JSX utama (idealnya <100 baris)
- Semua logika bisnis (useState, useEffect, fetch/Supabase calls) harus berada di custom hook `.ts` yang co-located dengan `page.tsx`
- Komponen berat (`MapPicker`, `SalesChart`, modal dengan konten kompleks) harus menggunakan `next/dynamic` dengan `ssr: false`
- `"use client"` hanya ada di file yang benar-benar membutuhkan state/event handlers browser
- Build Vercel tetap hijau (tidak ada error TS/ESLint baru) setelah setiap fase

**Non-Goals:**
- Tidak mengubah logika bisnis, API routes, atau Supabase queries
- Tidak mengubah UI, warna, layout, atau copy text apapun
- Tidak memindahkan hooks ke folder `/hooks/` terpusat — proyek ini sudah menggunakan pola co-location yang konsisten dan tidak perlu diubah
- Tidak menambahkan fitur baru
- Tidak meng-upgrade dependencies

## Decisions

### D1: Co-location Hook Pattern (bukan centralized `/hooks/` folder)
**Keputusan**: Pertahankan pola co-location hook di sebelah `page.tsx` (misal: `supplier/chat/useSupplierChatList.ts`), bukan memindahkan ke folder `/hooks/` terpusat.

**Alasan**: Proyek sudah konsisten menggunakan co-location di 15+ halaman yang ada. Memindahkan ke `/hooks/` terpusat akan memerlukan perubahan import di banyak file dan berisiko memperkenalkan bug, bertentangan dengan constraint "tidak mengubah logika bisnis".

**Alternatif dipertimbangkan**: `/hooks/` terpusat di level `frontend/` — ditolak karena scope terlalu besar untuk refactoring ini.

### D2: Eksekusi Bertahap per Portal
**Keputusan**: Refactoring dilakukan secara berurutan: (1) `supplier/chat` → (2) `auth/forgot-password` → (3) `auth/update-password` → (4) `dashboard/checkout` address modal → (5) lazy loading standardization.

**Alasan**: Memungkinkan review dan testing per perubahan, mengurangi risiko regresi. File yang sudah bersih tidak disentuh.

### D3: `next/dynamic` Pattern
**Keputusan**: Gunakan `next/dynamic` dengan `{ ssr: false }` untuk: `MapPicker` (semua halaman yang belum pakai), `SalesChart` (component Recharts).

**Alasan**: Leaflet (digunakan oleh MapPicker) tidak kompatibel dengan SSR dan akan menyebabkan `ReferenceError: window is not defined`. Recharts juga sangat berat dan tidak perlu di-render saat SSR.

**Contoh pattern yang sudah ada** (dari `supplier/toko/page.tsx`):
```tsx
const MapPicker = dynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-gray-100 rounded-lg animate-pulse" />,
})
```

### D4: Address Modal State di Checkout
**Keputusan**: Pindahkan state address modal (`isAddressModalOpen`, `allAddresses`, `selectedAddress`, handlers) dari `dashboard/checkout/page.tsx` ke dalam `useCheckout.ts` yang sudah ada.

**Alasan**: State ini terkait erat dengan logika checkout (memanggil `updateDeliveryLocation`). Menjadikannya bagian dari hook yang ada lebih kohesif daripada membuat hook baru.

## Risks / Trade-offs

| Risk | Mitigation |
|---|---|
| Breaking import paths setelah memindahkan state | Tidak ada file yang dipindah, hanya kode dipindah dari page ke hook co-located | 
| TypeScript type errors saat memindahkan interfaces ke hook | Export interfaces dari hook file, import di page |
| `console.log` debug statements ikut terbawa ke hooks | Hapus semua `console.log` saat memindahkan (cleanup bonus) |
| Supabase client tidak bisa dipakai di Server Component | Pertahankan `"use client"` di semua page yang menggunakan Supabase client-side |
| Gagal build karena `useEffect` dependency array changes | Jalankan `npm run build` lokal setelah setiap fase sebelum commit |
