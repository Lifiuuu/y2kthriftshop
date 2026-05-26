## MODIFIED Requirements

### Requirement: Order Tracking Detail
The system SHALL provide a detailed tracking page for individual orders.

#### Scenario: User tracks a shipped order
- **WHEN** the consumer navigates to `/dashboard/pesanan/[id]` for a shipped order
- **THEN** they see an Order Status stepper indicating the current progress
- **THEN** they see a live map (via MapPicker) rendering the delivery location
- **THEN** they see a "Scan Barcode Penerimaan" section to complete the order.

#### Scenario: User receives and scans an order
- **WHEN** the consumer clicks the "Scan Barcode Penerimaan" button
- **THEN** the system simulates a scanning process
- **THEN** the order status is marked as 'completed' (and 'paid' if COD).
- **THEN** the scan section disappears from the view.
