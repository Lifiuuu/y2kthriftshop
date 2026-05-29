## ADDED Requirements

### Requirement: Conditional routing after checkout completion
The system SHALL redirect the user based on the selected payment method after successfully creating orders.

#### Scenario: Checkout using COD payment
- **WHEN** the user completes checkout and `payment_method` is `'cod'`
- **THEN** the system SHALL redirect the user to `/dashboard/pesanan`

#### Scenario: Checkout using non-COD payment
- **WHEN** the user completes checkout and `payment_method` is `'va'` or `'qris'`
- **THEN** the system SHALL redirect the user to `/dashboard/pesanan/[first_order_id]/bayar` where `first_order_id` is the ID of the first order returned from the creation API.

---

### Requirement: Display dynamic supplier payment details
The payment page SHALL display the correct payment instructions based on the order's payment method and the associated store's data.

#### Scenario: Payment via Virtual Account (Manual Transfer)
- **WHEN** the order's `payment_method` is `'va'`
- **THEN** the page SHALL display the store's `bank_name`, `account_number`, and `account_owner`
- **AND** SHALL NOT display the QRIS image

#### Scenario: Payment via QRIS
- **WHEN** the order's `payment_method` is `'qris'`
- **THEN** the page SHALL display the store's `qris_image`
- **AND** SHALL NOT display the bank account details

---

### Requirement: Payment receipt upload and order update
The system SHALL allow the user to upload a payment receipt, store it in Supabase, and update the order record.

#### Scenario: Successful payment receipt upload
- **WHEN** the user selects an image file and clicks "Konfirmasi Pembayaran"
- **THEN** the system SHALL upload the image to the Supabase `payment-receipts` storage bucket
- **AND** retrieve the public URL of the uploaded image
- **AND** update the `orders` table for this order to set `payment_receipt_url` = the public URL and `status` = `'processing'`
- **AND** show a success toast notification
- **AND** redirect the user to `/dashboard/pesanan`

#### Scenario: Missing file upload attempt
- **WHEN** the user clicks "Konfirmasi Pembayaran" without selecting a file
- **THEN** the system SHALL display an inline error "Silakan pilih file bukti pembayaran terlebih dahulu."
- **AND** SHALL NOT proceed with the update
