## ADDED Requirements

### Requirement: Consumer Order List
The system SHALL provide a centralized page for consumers to view all their orders, filtered by status.

#### Scenario: User views their orders
- **WHEN** the consumer navigates to `/dashboard/pesanan`
- **THEN** they see horizontal tabs for: Semua, Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan.

#### Scenario: User switches status tabs
- **WHEN** the consumer clicks a tab like "Belum Bayar"
- **THEN** the list of orders is filtered to show only orders where `status === 'pending'` and `payment_status === 'unpaid'`.

### Requirement: Order Tracking Detail
The system SHALL provide a detailed tracking page for individual orders.

#### Scenario: User tracks a shipped order
- **WHEN** the consumer navigates to `/dashboard/pesanan/[id]` for a shipped order
- **THEN** they see an Order Status stepper indicating the current progress
- **THEN** they see a live map (via MapPicker) rendering the delivery location.

#### Scenario: User views an unpaid order
- **WHEN** the consumer navigates to `/dashboard/pesanan/[id]` for an unpaid order
- **THEN** they see a "Bayar Sekarang" button to proceed with payment.
