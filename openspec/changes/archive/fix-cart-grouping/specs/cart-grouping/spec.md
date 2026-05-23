## ADDED Requirements

### Requirement: Robust Store Grouping
The cart system SHALL group items by store reliably, regardless of whether the product originated from standard API definitions or geospatial RPC queries.

#### Scenario: User adds a product from geospatial RPC
- **GIVEN** a product payload containing aliased store identifiers (or missing `store_id` but having `store_name`)
- **WHEN** the item is rendered in the cart page
- **THEN** the system successfully maps the item to its distinct store grouping bucket
- **AND** the UI renders a distinct header for that store rather than grouping it under an "unknown" header.
