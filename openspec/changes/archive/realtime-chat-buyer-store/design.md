## Context

AgriDirect adalah platform agri-commerce berbasis Next.js (App Router) + Laravel API + Supabase. Saat ini pembeli tidak bisa berkomunikasi langsung dengan toko. Database sudah menyediakan tabel `chat_rooms` dan `chat_messages` dengan Supabase Realtime diaktifkan.

Stack yang relevan:
- **Frontend**: Next.js 14 App Router, Tailwind CSS, TypeScript
- **Auth**: Supabase Auth via `@supabase/ssr` (browser client di `lib/supabase.ts`); user ID tersedia lewat `useAuth().session.user.id`
- **Realtime**: Supabase channel API (`supabase.channel().on('postgres_changes', ...).subscribe()`)
- **Routing**: App Router dynamic route `[roomId]`; redirect via `useRouter().push()`

## Goals / Non-Goals

**Goals:**
- Pembeli bisa memulai/melanjutkan chat dengan toko dari satu tombol
- Pesan tampil real-time tanpa refresh halaman (Supabase Realtime channel)
- UI menyerupai WhatsApp/Shopee: bubble kiri (lawan bicara) dan kanan (current user)
- Auto-scroll ke pesan terbaru saat ada pesan masuk
- Sidebar dashboard mendapat link navigasi "Chat"

**Non-Goals:**
- Notifikasi push / badge unread di luar halaman chat (bisa jadi iterasi berikutnya)
- Upload gambar/file dalam chat
- Chat multi-participant (group chat)
- Panel toko (seller) untuk membalas chat — hanya sisi pembeli pada iterasi ini

## Decisions

### 1. Server Component + Client Component split untuk halaman chat
**Keputusan**: `page.tsx` adalah Server Component yang membaca `roomId` dari params dan session user, lalu merender `<ChatRoomClient>` sebagai Client Component.

**Alasan**: Next.js App Router mengharuskan `useEffect`, `useState`, dan Supabase Realtime channel berjalan di client. Server Component hanya meneruskan props statis (`roomId`, `currentUserId`) sehingga initial HTML tetap di-render server-side dan SEO tidak terganggu.

**Alternatif dipertimbangkan**: Membuat seluruh halaman sebagai `"use client"` — ditolak karena kehilangan manfaat SSR dan tidak mengikuti pola yang sudah ada di codebase.

### 2. Upsert pattern untuk chat_rooms via Supabase query (bukan API Laravel)
**Keputusan**: `ChatButton` langsung query Supabase (`select` lalu `insert` jika tidak ada) tanpa melalui Laravel API.

**Alasan**: Operasi ini sederhana, tidak memerlukan business logic di server, dan schema sudah ada. Menghindari roundtrip tambahan ke Laravel untuk fitur chat yang latency-sensitif.

**Alternatif dipertimbangkan**: Membuat endpoint Laravel `POST /api/chat/rooms` — lebih kompleks dan tidak diperlukan untuk MVP ini.

### 3. Realtime via `postgres_changes` channel dengan filter
**Keputusan**: Subscribe ke `postgres_changes` event `INSERT` pada tabel `chat_messages` dengan filter `room_id=eq.[roomId]`.

**Alasan**: Supabase Realtime sudah diaktifkan untuk tabel ini. Filter per-room mencegah komponen menerima pesan dari room lain yang tidak relevan.

**Alternatif dipertimbangkan**: Polling dengan `setInterval` — ditolak karena lebih boros bandwidth dan latency lebih tinggi.

### 4. Komponen ChatButton sebagai Client Component terpisah
**Keputusan**: `ChatButton.tsx` adalah file terpisah di `frontend/components/` yang bisa di-import di halaman produk manapun.

**Alasan**: Reusabilitas — tombol ini bisa dipasang di card produk, halaman detail produk, atau halaman toko tanpa duplikasi logika.

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| Race condition saat dua tab membuka ChatButton bersamaan dan membuat dua room | Tambahkan unique constraint di DB (`user_id`, `store_id`) — sudah seharusnya ada; pada query, lakukan `select` sebelum `insert` dan handle error duplicate gracefully |
| Pesan duplikat di state jika Realtime mengirim event untuk pesan yang baru di-insert oleh user sendiri | Cek apakah `id` pesan sudah ada di state sebelum `push`; atau hanya tambahkan pesan dari orang lain via Realtime, pesan sendiri langsung append dari response insert |
| Token Supabase kedaluwarsa saat chat berlangsung lama | `@supabase/ssr` dengan `createBrowserClient` otomatis refresh token via cookie |
| Supabase Realtime channel tidak ter-cleanup | Selalu panggil `supabase.removeChannel(channel)` di `useEffect` cleanup |

## Migration Plan

1. Tidak ada migrasi database — tabel sudah ada.
2. Deploy frontend changes; fitur bersifat additive (tidak breaking).
3. Tambahkan link "Chat" ke sidebar setelah halaman chat tersedia.
4. Rollback: hapus route `dashboard/chat/[roomId]` dan tombol `ChatButton` dari UI.
