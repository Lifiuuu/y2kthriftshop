## ADDED Requirements

### Requirement: Global Desktop "Select All" Visibility
The shopping cart interface SHALL present a global "Pilih Semua" interface block anchored above the item list. It MUST be responsive and directly hooked into the global toggle payload.

#### Scenario: User checks "Select All" via the new desktop element
- **GIVEN** a cart with multiple unselected items
- **WHEN** the user checks the "Pilih Semua" element inside the primary item container
- **THEN** all item checkboxes transition to a checked state
- **AND** the sidebar order summary recalculates to display all items
- **AND** the element dynamically reverts to an unchecked state if any child item is subsequently unchecked.
