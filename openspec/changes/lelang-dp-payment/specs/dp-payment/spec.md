## ADDED Requirements

### Requirement: Customer dapat membayar DP 50% setelah menerima tawaran
Setelah customer memilih tawaran terbaik, sistem SHALL menampilkan modal pembayaran DP sebelum pesanan diproses. Modal menampilkan ringkasan harga, info rekening, dan form upload bukti transfer.

#### Scenario: Modal DP muncul setelah klik Terima Tawaran
- **WHEN** customer mengklik tombol "Terima Tawaran" pada salah satu baris tawaran
- **THEN** sistem menampilkan Modal Pembayaran DP dengan ringkasan: nama supplier, harga total, dan tagihan DP (50% dari total)

#### Scenario: Customer mengupload bukti transfer
- **WHEN** customer memilih file gambar dan mengklik "Konfirmasi Pembayaran DP"
- **THEN** sistem mengupload file ke Supabase Storage bucket `bukti_pembayaran`
- **THEN** sistem melakukan UPDATE ke tabel `bids`: set `dp_receipt_url`, `dp_amount`, dan `payment_status = 'menunggu_verifikasi_dp'`
- **THEN** modal ditutup dan halaman menampilkan notifikasi berhasil

#### Scenario: Submit tanpa file
- **WHEN** customer mengklik tombol submit tanpa memilih file
- **THEN** sistem menampilkan pesan error "Harap pilih file bukti transfer"

---

### Requirement: Supplier dapat melihat status DP dan memverifikasi pembayaran
Pada tampilan tawaran yang telah diajukan supplier, sistem SHALL menampilkan badge status DP dan tombol verifikasi sesuai `payment_status`.

#### Scenario: Badge kuning ditampilkan saat menunggu DP
- **WHEN** supplier melihat daftar tawaran dan tawaran memiliki `payment_status = 'menunggu_dp'`
- **THEN** sistem menampilkan badge berwarna kuning bertuliskan "Menunggu Customer Transfer DP"

#### Scenario: Badge biru dan tombol Cek Bukti ditampilkan saat DP dikirim
- **WHEN** tawaran memiliki `payment_status = 'menunggu_verifikasi_dp'`
- **THEN** sistem menampilkan badge biru bertuliskan "Bukti DP Diterima"
- **THEN** sistem menampilkan tombol "Cek Bukti DP"

#### Scenario: Supplier melihat bukti transfer
- **WHEN** supplier mengklik tombol "Cek Bukti DP"
- **THEN** sistem membuka modal yang menampilkan gambar bukti transfer dari `dp_receipt_url`
- **THEN** modal menyediakan tombol "Konfirmasi & Proses Pesanan"

#### Scenario: Supplier mengkonfirmasi DP
- **WHEN** supplier mengklik "Konfirmasi & Proses Pesanan"
- **THEN** sistem melakukan UPDATE tabel `bids`: set `payment_status = 'dp_dibayar'`
- **THEN** modal ditutup dan badge diperbarui ke status terbaru
