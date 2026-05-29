## MODIFIED Requirements

### Requirement: Sidebar navigasi dashboard pembeli menampilkan link Chat
Sistem SHALL menampilkan link navigasi "Chat" di sidebar dashboard pembeli. Link SHALL mengarah ke `/dashboard/chat`. Link SHALL aktif (highlighted) ketika pathname dimulai dengan `/dashboard/chat`. Link SHALL menggunakan ikon `MessageCircle` dari `lucide-react` konsisten dengan ikon navigasi lainnya. Link MUST ditambahkan ke array `navLinks` di `frontend/app/dashboard/layout.tsx`.

#### Scenario: Link Chat tampil di sidebar desktop dan mobile
- **WHEN** pengguna membuka halaman manapun dalam `/dashboard`
- **THEN** sidebar (desktop dan mobile) menampilkan menu item "Chat" dengan ikon
- **THEN** klik pada menu item mengarahkan ke `/dashboard/chat`

#### Scenario: Link Chat aktif saat berada di halaman chat
- **WHEN** pathname pengguna dimulai dengan `/dashboard/chat`
- **THEN** link "Chat" di sidebar mendapat style aktif (`bg-[var(--green-mist)] text-[var(--green-deep)]`)
