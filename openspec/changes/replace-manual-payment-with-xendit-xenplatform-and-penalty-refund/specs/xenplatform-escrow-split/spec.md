## ADDED Requirements

### Requirement: Sub-Account Xendit dibuat otomatis saat Supplier diverifikasi
Sistem SHALL memanggil Xendit Sub-Account API untuk membuat akun xenPlatform saat Admin menekan "Verify" pada toko Supplier. `xendit_sub_account_id` yang dikembalikan SHALL disimpan di kolom `stores.xendit_sub_account_id`. Jika pembuatan Sub-Account gagal, verifikasi toko SHALL tetap berhasil namun sistem SHALL log error dan menandai `xendit_sub_account_id = null`.

#### Scenario: Sub-Account berhasil dibuat saat verifikasi
- **WHEN** Admin melakukan `PUT /api/admin/stores/{id}/verify`
- **THEN** sistem memanggil Xendit Sub-Account API, menyimpan ID yang diterima ke `stores.xendit_sub_account_id`, dan respons menyertakan `xendit_sub_account_id`

#### Scenario: Sub-Account gagal dibuat (Xendit error)
- **WHEN** Xendit API mengembalikan error saat pembuatan Sub-Account
- **THEN** toko tetap ter-verify (`verified = true`), `xendit_sub_account_id` tetap NULL, dan error dicatat di Laravel log

### Requirement: Platform fee Rp10.000 ditarik otomatis dari setiap invoice non-COD
Setiap Invoice Xendit untuk order non-COD SHALL menyertakan parameter `fees` dengan total Rp10.000 (breakdown: `admin_fee = 8000`, `service_fee = 2000`) yang mengalir ke Master Account Xendit. Dana bersih (total_price - Rp10.000) ditahan di Sub-Account Supplier sebagai escrow.

#### Scenario: Invoice dibuat dengan fee split yang benar
- **WHEN** Invoice Xendit dibuat untuk order dengan total Rp150.000
- **THEN** invoice memiliki `amount = 150000`, `fees = [{type: "PLATFORM", value: 10000}]`; Master Account menerima Rp10.000; Sub-Account Supplier menerima Rp140.000 setelah bayar

#### Scenario: Invoice COD tidak memiliki fee split
- **WHEN** order dibuat dengan `payment_method = 'cod'`
- **THEN** tidak ada invoice Xendit; `admin_fee = 0`; total_price tidak bertambah karena fee
