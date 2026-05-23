## ADDED Requirements

### Requirement: Selective Cart Checkout
The system SHALL allow users to select specific items from their cart to proceed to checkout, rather than forcing a full cart checkout.

#### Scenario: User selects individual items
- **WHEN** the consumer checks the box next to a specific product
- **THEN** the product is added to the selection pool
- **THEN** the Subtotal and Total Items recount only the selected products.

#### Scenario: User selects all items in a store
- **WHEN** the consumer checks the box in the store header
- **THEN** all products belonging to that store are automatically selected/deselected.

#### Scenario: User proceeds to checkout
- **WHEN** the consumer clicks "Checkout" with selected items
- **THEN** the system navigates to the checkout page, passing only the selected item IDs.

#### Scenario: Checkout button disabled state
- **WHEN** the consumer has 0 items selected
- **THEN** the "Checkout" button is visually disabled and cannot be clicked.
