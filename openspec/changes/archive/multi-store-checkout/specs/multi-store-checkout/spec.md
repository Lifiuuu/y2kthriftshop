## ADDED Requirements

### Requirement: Cross-Store Cart Accumulation
The system SHALL permit a user to add items from disparate stores into the same global shopping cart without generating a conflict or error.

#### Scenario: User adds items from two different stores
- **WHEN** the consumer adds an item from "Toko A"
- **AND** the consumer subsequently adds an item from "Toko B"
- **THEN** both items are successfully stored in the cart without raising a restriction error.

### Requirement: Multi-Store Checkout Submission
The system SHALL support creating multiple discrete orders simultaneously from a unified checkout page interface.

#### Scenario: User checks out items from multiple stores
- **GIVEN** a checkout payload comprising items from "Toko A" and "Toko B"
- **WHEN** the consumer confirms the checkout
- **THEN** the system generates two separate API calls to `api.orders.create`, one for each store
- **AND** upon successful batched creation, the user is navigated to `/dashboard/pesanan` to view their consolidated orders.
