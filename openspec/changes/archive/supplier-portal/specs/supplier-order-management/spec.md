## ADDED Requirements

### Requirement: Supplier Order Listing
The system SHALL display a list of orders that belong exclusively to the authenticated supplier's `store_id`.

#### Scenario: Viewing the order list
- **WHEN** the supplier navigates to the order management page (`/supplier/pesanan`)
- **THEN** the system fetches and displays only orders associated with their store

### Requirement: Order Status Processing
The system SHALL allow the supplier to progress an order's status from pending to shipped.

#### Scenario: Processing an order
- **WHEN** the supplier views a `pending` order
- **AND** clicks the button to confirm the order is packed ("Dikemas")
- **THEN** the system updates the order status directly to `shipped`

### Requirement: Delivery QR Code Generation
The system SHALL automatically generate and display a QR code when an order's status is `shipped`.

#### Scenario: Viewing a shipped order
- **WHEN** the supplier views the details of an order with the `shipped` status
- **THEN** the system renders a QR code
- **AND** the QR code encodes the `delivery_barcode` string from the order payload
