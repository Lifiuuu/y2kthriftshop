## ADDED Requirements

### Requirement: Conditional Supplier Dashboard
The system SHALL display the supplier dashboard analytics only if the authenticated supplier has a registered store. Otherwise, it MUST display an onboarding empty state.

#### Scenario: Supplier has no registered store
- **WHEN** a supplier navigates to the dashboard
- **AND** the supplier's profile has no associated store
- **THEN** the system displays a prominent empty state with the text "Daftarkan toko Anda untuk mulai berjualan"
- **AND** provides a button redirecting to `/supplier/toko-saya`

#### Scenario: Supplier has a registered store
- **WHEN** a supplier navigates to the dashboard
- **AND** the supplier's profile has an associated store
- **THEN** the system displays the normal dashboard analytics and metrics

### Requirement: Wallet Balance Removal
The system SHALL NOT display any "Saldo", "Dompet Digital", or internal wallet balance metrics on the supplier dashboard.

#### Scenario: Rendering dashboard metrics
- **WHEN** the dashboard analytics are rendered
- **THEN** wallet-related components MUST be omitted from the UI
