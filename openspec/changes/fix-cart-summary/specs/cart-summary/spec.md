## ADDED Requirements

### Requirement: Reactive Accurate Pricing UI
The Cart Summary UI SHALL immediately update its cumulative arithmetic based explicitly and only on selected checkboxes spanning all active stores.

#### Scenario: User toggles an item originating from geospatial search
- **GIVEN** a cart with multiple unselected items missing standard identifiers
- **WHEN** the user checks the checkbox for one specific item
- **THEN** the `selectedItemsDetails` filter correctly captures that array element using its composite ID mapping
- **AND** the sidebar accurately calculates the quantity multiplying product price
- **AND** a row representing that specific product materializes inside the breakdown container in the UI.
