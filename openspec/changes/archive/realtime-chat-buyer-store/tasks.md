## 1. Komponen ChatButton

- [x] 1.1 Buat file `frontend/components/ChatButton.tsx` sebagai Client Component (`"use client"`)
- [x] 1.2 Definisikan props interface: `{ storeId: string; userId: string; className?: string }`
- [x] 1.3 Implementasikan logika: query `chat_rooms` untuk cek apakah room antara `userId` dan `storeId` sudah ada
- [x] 1.4 Jika room belum ada: lakukan `insert` ke `chat_rooms` dan ambil `id` room baru
- [x] 1.5 Jika room sudah ada: ambil `id` room yang ada
- [x] 1.6 Setelah mendapat `roomId`, redirect ke `/dashboard/chat/[roomId]` menggunakan `useRouter().push()`
- [x] 1.7 Tampilkan loading state (spinner) saat proses sedang berjalan
- [x] 1.8 Tangani error dengan try-catch dan tampilkan pesan error (toast/alert) jika query/insert gagal

## 2. Halaman Chat Room

- [x] 2.1 Buat direktori `frontend/app/dashboard/chat/[roomId]/`
- [x] 2.2 Buat `frontend/app/dashboard/chat/[roomId]/page.tsx` sebagai Server Component (baca params dan ambil session user)
- [x] 2.3 Di `page.tsx`, ekstrak `roomId` dari `params` dan `currentUserId` dari Supabase session (server-side via `createServerClient` atau passing dari layout)
- [x] 2.4 Render komponen `<ChatRoomClient roomId={roomId} currentUserId={currentUserId} />` dari `page.tsx`

## 3. ChatRoomClient — State & Initial Fetch

- [x] 3.1 Buat file `frontend/app/dashboard/chat/[roomId]/ChatRoomClient.tsx` sebagai Client Component (`"use client"`)
- [x] 3.2 Definisikan interface `Message { id: string; room_id: string; sender_id: string; message: string; created_at: string }`
- [x] 3.3 Definisikan props: `{ roomId: string; currentUserId: string }`
- [x] 3.4 Implementasikan `useState<Message[]>` untuk `messages` dan `useState<string>` untuk `inputText`
- [x] 3.5 Di `useEffect`, fetch semua pesan dari `chat_messages` dengan filter `room_id=eq.[roomId]`, order by `created_at` ascending
- [x] 3.6 Simpan hasil fetch ke state `messages`
- [x] 3.7 Tangani error fetch dengan try-catch dan tampilkan error state di UI

## 4. ChatRoomClient — Realtime Subscription

- [x] 4.1 Di `useEffect` yang sama (atau terpisah), buat Supabase channel untuk subscribe ke `postgres_changes` event `INSERT` pada tabel `chat_messages` dengan filter `room_id=eq.[roomId]`
- [x] 4.2 Saat menerima payload baru, tambahkan pesan baru ke state `messages` (append, bukan replace)
- [x] 4.3 Cegah duplikasi: cek apakah `id` pesan sudah ada di state sebelum menambahkan
- [x] 4.4 Implementasikan cleanup: panggil `supabase.removeChannel(channel)` saat komponen di-unmount (return dari useEffect)

## 5. ChatRoomClient — Auto-scroll & Send Message

- [x] 5.1 Buat `useRef` untuk area scroll (div messages container) dan panggil `scrollIntoView` saat `messages` berubah untuk auto-scroll ke bawah
- [x] 5.2 Implementasikan fungsi `sendMessage`: insert ke `chat_messages` dengan `room_id`, `sender_id: currentUserId`, dan `message: inputText.trim()`
- [x] 5.3 Kosongkan `inputText` setelah insert berhasil
- [x] 5.4 Jangan kirim jika `inputText.trim()` kosong
- [x] 5.5 Jika insert gagal, tampilkan error dan JANGAN kosongkan inputText
- [x] 5.6 Dukung pengiriman via tombol kirim (onClick) DAN via Enter key (onKeyDown)

## 6. UI ChatRoomClient — Layout WhatsApp/Shopee Style

- [x] 6.1 Implementasikan layout tiga bagian: **Header** (nama/ID toko), **Body** (area pesan scroll), **Footer** (input + tombol kirim)
- [x] 6.2 Gunakan Tailwind CSS untuk styling; body menggunakan `overflow-y-auto` dengan tinggi terbatas (misal: `flex-1`)
- [x] 6.3 Bubble pesan kanan (currentUser): align kanan, background hijau/biru (`bg-green-500` atau `bg-blue-500`), teks putih
- [x] 6.4 Bubble pesan kiri (lawan bicara): align kiri, background abu-abu/putih (`bg-gray-100`), teks gelap
- [x] 6.5 Tampilkan timestamp pesan di bawah setiap bubble (format: HH:mm)
- [x] 6.6 Tampilkan empty state yang ramah saat belum ada pesan (contoh: ilustrasi + "Mulai percakapan dengan toko ini!")
- [x] 6.7 Pastikan layout responsive — bekerja di mobile dan desktop

## 7. Navigasi Sidebar — Tambah Link Chat

- [x] 7.1 Di `frontend/app/dashboard/layout.tsx`, import ikon `MessageCircle` dari `lucide-react`
- [x] 7.2 Tambahkan item `{ href: '/dashboard/chat', label: 'Chat', icon: MessageCircle }` ke array `navLinks`
- [x] 7.3 Pastikan link aktif ketika pathname dimulai dengan `/dashboard/chat` (gunakan `pathname.startsWith(link.href)`)

## 8. Halaman Daftar Chat (Index)

- [x] 8.1 Buat file `frontend/app/dashboard/chat/page.tsx` sebagai halaman fallback yang listing semua room chat milik user (query `chat_rooms` dengan filter `user_id=eq.[currentUserId]`)
- [x] 8.2 Tampilkan daftar room dengan nama toko dan klik untuk masuk ke `/dashboard/chat/[roomId]`
- [x] 8.3 Jika belum ada room, tampilkan empty state yang ramah

## 9. Verifikasi & Testing

- [x] 9.1 Uji alur: klik ChatButton → room dibuat/ditemukan → redirect ke halaman chat
- [x] 9.2 Uji pengiriman pesan: pesan muncul di UI langsung setelah dikirim
- [x] 9.3 Uji Realtime: buka dua tab dengan room yang sama, kirim pesan dari satu tab, verifikasi muncul di tab lain tanpa refresh
- [x] 9.4 Uji cleanup: navigasi keluar dari halaman chat, pastikan tidak ada console error terkait channel yang tidak ter-cleanup
- [x] 9.5 Uji mobile responsiveness: pastikan layout tidak rusak di layar kecil
