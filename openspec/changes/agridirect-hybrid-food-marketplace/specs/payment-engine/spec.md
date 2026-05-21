## ADDED Requirements

### Requirement: Payment Method Selection
The system SHALL allow a consumer to select one of two payment methods during checkout: (1) Virtual Account/QRIS (digital, pre-delivery) or (2) Cash on Delivery (COD, pay at delivery). The selected method SHALL be stored in `orders.payment_method` as `'va'` or `'cod'`.

#### Scenario: Consumer selects VA/QRIS
- **WHEN** a consumer selects "Bayar Digital (VA/QRIS)" and confirms the order
- **THEN** the system SHALL set `orders.payment_method = 'va'` and `orders.payment_status = 'unpaid'`, and display a simulated payment instruction page with a mock Virtual Account number and total amount

#### Scenario: Consumer selects COD
- **WHEN** a consumer selects "Bayar di Tempat (COD)" and confirms the order
- **THEN** the system SHALL set `orders.payment_method = 'cod'` and `orders.payment_status = 'unpaid'`, set `orders.status = 'processing'`, and display an order confirmation page with the total to prepare in cash

### Requirement: VA/QRIS Simulated Payment Confirmation
In the MVP, the system SHALL simulate payment gateway confirmation via a "Saya Sudah Bayar" (I've Paid) button visible on the payment instruction page. Clicking it SHALL transition the order to paid/processing state.

#### Scenario: Consumer confirms mock payment
- **WHEN** a consumer clicks "Saya Sudah Bayar" on the VA/QRIS instruction page
- **THEN** the system SHALL update `orders.payment_status = 'paid'` and `orders.status = 'processing'`, and notify the supplier to prepare the order

#### Scenario: Duplicate payment confirmation blocked
- **WHEN** a consumer attempts to click "Saya Sudah Bayar" on an order that already has `payment_status = 'paid'`
- **THEN** the system SHALL display "Pembayaran sudah dikonfirmasi sebelumnya" and SHALL NOT update the order again

### Requirement: Order State Machine
Orders SHALL follow a strict state machine. Valid transitions are:
- `pending` → `processing` (VA: on payment confirmation; COD: on order placement)
- `processing` → `shipped` (supplier marks order as dispatched)
- `shipped` → `completed` (consumer scans Delivery Barcode)
No other transitions SHALL be permitted by the API.

#### Scenario: Invalid state transition rejected
- **WHEN** a supplier attempts to mark an order as `shipped` while its status is `pending`
- **THEN** the API SHALL return HTTP 422 Unprocessable Entity with error "Pesanan belum siap untuk dikirim"

#### Scenario: Supplier marks order as shipped
- **WHEN** a supplier clicks "Tandai Dikirim" on an order with `status = 'processing'`
- **THEN** the system SHALL update `orders.status = 'shipped'` and notify the consumer "Pesanan Anda sedang dalam perjalanan"

### Requirement: Fund Release to Supplier
The system SHALL record fund release in the `orders` table when a Delivery Barcode is successfully scanned. For MVP, actual financial disbursement is simulated (a `wallet_balance` field on the `stores` table is incremented by `orders.total_price`).

#### Scenario: Fund release on barcode scan
- **WHEN** a consumer successfully scans the Delivery Barcode for an order with `status = 'shipped'`
- **THEN** the system SHALL atomically update `orders.status = 'completed'`, `orders.payment_status = 'paid'` (for COD orders), and increment `stores.wallet_balance` by `orders.total_price`
