## ADDED Requirements

### Requirement: Unique Item Cart Insertion
The system SHALL accurately distinguish between distinct products regardless of API shape disparities (e.g., `id` vs `product_id`).

#### Scenario: User adds a product missing a standard ID
- **GIVEN** a product payload missing `id` but containing `product_id`
- **WHEN** the item is added to the cart
- **AND** a subsequent distinct product with a missing `id` but valid `product_id` is added
- **THEN** both products are appended to the cart as discrete entries
- **AND** the quantity of the first product is not erroneously incremented.
