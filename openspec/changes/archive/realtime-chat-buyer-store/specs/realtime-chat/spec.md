## ADDED Requirements

### Requirement: Pembeli dapat memulai atau melanjutkan chat dengan toko
Sistem SHALL menyediakan komponen `ChatButton` yang dapat dirender di halaman manapun dengan props `storeId` dan `userId`. Saat diklik, sistem SHALL mengecek apakah room chat antara `userId` dan `storeId` sudah ada di tabel `chat_rooms`. Jika belum ada, sistem SHALL membuat room baru via Supabase insert. Jika sudah ada, sistem SHALL menggunakan room yang sudah ada. Sistem MUST redirect pengguna ke `/dashboard/chat/[roomId]`.

#### Scenario: Room belum ada — room baru dibuat dan redirect terjadi
- **WHEN** pembeli mengklik ChatButton untuk toko yang belum pernah di-chat
- **THEN** sistem membuat baris baru di `chat_rooms` dengan `user_id` dan `store_id` yang sesuai
- **THEN** sistem meredirect pembeli ke `/dashboard/chat/[newRoomId]`

#### Scenario: Room sudah ada — tidak ada duplikasi
- **WHEN** pembeli mengklik ChatButton untuk toko yang sudah pernah di-chat
- **THEN** sistem TIDAK membuat room baru
- **THEN** sistem meredirect pembeli ke `/dashboard/chat/[existingRoomId]`

#### Scenario: Error saat query/insert
- **WHEN** Supabase mengembalikan error saat select atau insert chat_rooms
- **THEN** sistem menampilkan pesan error yang informatif kepada pengguna (toast atau alert)
- **THEN** sistem tidak meredirect pengguna

---

### Requirement: Pembeli dapat melihat pesan dalam ruang chat
Halaman `/dashboard/chat/[roomId]` SHALL menampilkan seluruh pesan dalam room berdasarkan `roomId`. Pesan SHALL diurutkan berdasarkan `created_at` ascending (pesan lama di atas, pesan baru di bawah). Sistem SHALL membedakan bubble chat: pesan dari `currentUserId` ditampilkan di KANAN dengan warna hijau/biru, pesan dari pengirim lain di KIRI dengan warna abu-abu/putih.

#### Scenario: Halaman chat dibuka dan pesan lama dimuat
- **WHEN** pembeli membuka `/dashboard/chat/[roomId]`
- **THEN** sistem melakukan fetch seluruh pesan dari `chat_messages` dengan filter `room_id` = `roomId`
- **THEN** pesan ditampilkan urut dari yang paling lama ke paling baru
- **THEN** area pesan otomatis scroll ke pesan paling bawah

#### Scenario: Pesan milik current user ditampilkan di kanan
- **WHEN** pesan di-render dan `sender_id` sama dengan `currentUserId`
- **THEN** bubble chat muncul di sisi kanan layar dengan warna pembeda (hijau/biru)

#### Scenario: Pesan dari lawan bicara ditampilkan di kiri
- **WHEN** pesan di-render dan `sender_id` berbeda dengan `currentUserId`
- **THEN** bubble chat muncul di sisi kiri layar dengan warna abu-abu/putih

#### Scenario: Room kosong (belum ada pesan)
- **WHEN** pembeli membuka room yang baru dibuat dan belum ada pesan
- **THEN** sistem menampilkan state kosong yang informatif (contoh: "Mulai percakapan!")
- **THEN** area input tetap bisa digunakan untuk mengirim pesan pertama

---

### Requirement: Pesan baru muncul secara real-time tanpa refresh halaman
Sistem SHALL berlangganan ke Supabase Realtime channel untuk event `INSERT` pada tabel `chat_messages` dengan filter `room_id=eq.[roomId]`. Saat ada pesan baru yang di-insert (oleh siapapun), pesan MUST ditambahkan ke state `messages` dan ditampilkan di UI tanpa reload halaman. Saat komponen di-unmount, sistem MUST melakukan unsubscribe/removeChannel untuk mencegah memory leak.

#### Scenario: Pesan baru diterima dari lawan bicara secara real-time
- **WHEN** toko/pengirim lain mengirim pesan ke room yang sama
- **THEN** pesan baru muncul di UI pembeli dalam waktu nyata (< 2 detik)
- **THEN** area pesan otomatis scroll ke pesan terbaru

#### Scenario: Cleanup subscription saat meninggalkan halaman chat
- **WHEN** pengguna navigasi keluar dari halaman chat (komponen di-unmount)
- **THEN** `supabase.removeChannel()` dipanggil untuk membersihkan subscription

---

### Requirement: Pembeli dapat mengirim pesan teks
Sistem SHALL menyediakan form input di footer halaman chat dengan kolom teks dan tombol kirim. Saat tombol kirim diklik (atau Enter ditekan), sistem SHALL melakukan insert ke tabel `chat_messages` dengan `room_id`, `sender_id` (currentUserId), dan `message` yang diisi. Setelah berhasil kirim, input MUST dikosongkan. Sistem MUST menangani error pengiriman dengan pesan yang informatif.

#### Scenario: Pesan berhasil dikirim
- **WHEN** pembeli mengetik pesan dan mengklik tombol kirim
- **THEN** sistem melakukan insert ke `chat_messages`
- **THEN** kolom input dikosongkan setelah berhasil
- **THEN** pesan muncul di UI (via Realtime atau langsung append ke state)

#### Scenario: Pesan kosong tidak dikirim
- **WHEN** pembeli mengklik kirim tanpa mengetik apapun (input kosong/whitespace)
- **THEN** sistem tidak melakukan insert
- **THEN** tidak ada feedback error yang membingungkan

#### Scenario: Error saat mengirim pesan
- **WHEN** Supabase mengembalikan error saat insert ke chat_messages
- **THEN** sistem menampilkan pesan error kepada pengguna
- **THEN** input tidak dikosongkan sehingga pesan yang ditulis tidak hilang
