## Why

AgriDirect saat ini tidak memiliki saluran komunikasi langsung antara pembeli dan toko. Fitur chat real-time akan memungkinkan pembeli bertanya tentang produk, negosiasi harga, atau konfirmasi ketersediaan stok sebelum membeli — meningkatkan kepercayaan dan konversi transaksi pada platform.

## What Changes

- **NEW**: Komponen `ChatButton` yang dapat dipasang di halaman produk/toko untuk memulai percakapan antara pembeli dan toko.
- **NEW**: Halaman ruang chat `/dashboard/chat/[roomId]` dengan tampilan WhatsApp/Shopee-style.
- **NEW**: Client Component `ChatRoomClient` yang mengelola state, initial fetch pesan, Supabase Realtime subscription, dan pengiriman pesan.
- **NEW**: Logika upsert chat room — cek apakah room sudah ada, buat baru jika belum, redirect ke room yang ada/baru.
- **NEW**: Navigasi menu "Chat" ditambahkan ke sidebar dashboard pembeli.
- Database tables `chat_rooms` dan `chat_messages` sudah tersedia dan Realtime sudah diaktifkan di Supabase (tidak perlu migrasi DB).

## Capabilities

### New Capabilities
- `realtime-chat`: Fitur real-time chat antara pembeli (user) dan toko (store), mencakup: pembuatan/pengecekan room chat, tampilan daftar pesan, pengiriman pesan baru, dan pembaruan pesan secara real-time via Supabase channel subscription.

### Modified Capabilities
- `dashboard-navigation`: Penambahan menu item "Chat" ke sidebar navigasi dashboard pembeli (modifikasi `layout.tsx`).

## Impact

- **Frontend files baru**: `frontend/components/ChatButton.tsx`, `frontend/app/dashboard/chat/[roomId]/page.tsx`, `frontend/app/dashboard/chat/[roomId]/ChatRoomClient.tsx`
- **Frontend files dimodifikasi**: `frontend/app/dashboard/layout.tsx` (tambah nav link Chat)
- **Dependencies**: `@supabase/supabase-js` dan `@supabase/ssr` sudah terpasang; tidak ada dependency baru yang diperlukan
- **Supabase Realtime**: Menggunakan channel subscription (`supabase.channel()`) dengan filter `room_id=eq.[roomId]` — fitur sudah diaktifkan di Supabase
- **Auth**: Menggunakan `useAuth()` dari `AuthContext` untuk mendapatkan `session.user.id` sebagai `currentUserId`
- **Routing**: Next.js App Router dynamic route `[roomId]`; `ChatButton` menggunakan `useRouter().push()` untuk redirect
