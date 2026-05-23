## ADDED Requirements

### Requirement: Flawless Batch Checkbox Identifiers
The cart batch toggles (Global Select All and Store Select All) SHALL map and mutate state exclusively using the robust fallback identifier (`product_id || id`) to guarantee compatibility with geospatial variants.

#### Scenario: User toggles a store containing geospatial items
- **GIVEN** a cart populated with products missing standard string IDs
- **WHEN** the user clicks a Store Header Checkbox or the "Select All" global checkbox
- **THEN** the state mutation correctly injects the defensive `product_id` into the `selectedItemIds` array
- **AND** the Order Summary recalculates successfully.
