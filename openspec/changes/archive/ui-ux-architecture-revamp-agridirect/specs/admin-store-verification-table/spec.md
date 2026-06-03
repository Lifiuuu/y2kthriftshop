## ADDED Requirements

### Requirement: Admin store verification uses data grid with slide-over panel
The admin store verification page (`/admin/verifikasi`) SHALL display pending store registrations in a compact data grid (HTML table) with columns: Store Name, Owner Name, Registration Date, Status badge. Clicking any row SHALL open a slide-over panel from the right side of the screen containing the store's full registration details (address, coordinates, description, documents) and "Setujui" / "Tolak" action buttons.

#### Scenario: Verification table renders pending stores
- **WHEN** the admin navigates to the verification page
- **THEN** a table is displayed with one row per pending store showing store name, owner, date, and status

#### Scenario: Clicking a table row opens the slide-over panel
- **WHEN** the admin clicks a row in the verification table
- **THEN** a slide-over panel animates in from the right showing the full store registration form data

#### Scenario: Approve action verifies the store
- **WHEN** the admin clicks "Setujui" in the slide-over panel
- **THEN** the store is marked as verified, the row disappears from the pending table, and the panel closes

#### Scenario: Reject action dismisses the store
- **WHEN** the admin clicks "Tolak" in the slide-over panel
- **THEN** the store registration is rejected and removed from the pending list

#### Scenario: Slide-over panel is closed via ESC key or close button
- **WHEN** the slide-over panel is open
- **THEN** pressing the ESC key or clicking a close button dismisses the panel without taking any action
