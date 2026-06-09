## ADDED Requirements

### Requirement: Full Payment for Auction Orders
The system SHALL generate a single Xendit invoice covering 100% of the accepted bid amount (plus delivery and platform fees) when a customer accepts a bid.

#### Scenario: Accepting a bid generates a full invoice
- **WHEN** the customer clicks "Terima Tawaran" and submits the delivery address
- **THEN** the system calculates the 100% total price
- **AND** the system creates a Xendit invoice for the full amount via the Supplier's sub-account
- **AND** the order is saved with `payment_status` = `unpaid` (or equivalent standard status)

### Requirement: Removal of DP and Pelunasan Workflows
The system SHALL NOT maintain or enforce any logic related to DP payments, DP verification, or Pelunasan for any orders.

#### Scenario: Scanning delivery barcode for auction orders
- **WHEN** the customer scans the delivery barcode for an auction order
- **THEN** the system sets the order status to `completed` and payment status to `paid`
- **AND** the escrow funds are released to the Supplier's active balance minus platform fees, without generating any pelunasan invoice
