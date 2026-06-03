## ADDED Requirements

### Requirement: Admin transaction ledger shows platform-wide financial summary
The system SHALL provide a new admin page at `/admin/ledger` that displays an aggregated view of all platform transactions. The page SHALL support three time granularities (Daily, Weekly, Monthly) selectable via a tab or dropdown. The ledger SHALL display: total transaction count, total transaction value (IDR), and a summary table or chart per period.

#### Scenario: Admin opens the ledger page with Monthly view
- **WHEN** the admin navigates to `/admin/ledger` (default view)
- **THEN** a monthly summary is shown with each month's transaction count and total revenue

#### Scenario: Admin switches to Daily view
- **WHEN** the admin selects "Harian" granularity
- **THEN** the ledger updates to show daily transaction sums for the current month

#### Scenario: Admin switches to Weekly view
- **WHEN** the admin selects "Mingguan" granularity
- **THEN** the ledger updates to show weekly transaction sums for the current quarter

#### Scenario: Total platform revenue is always visible
- **WHEN** the ledger page is loaded
- **THEN** a summary header card shows the total revenue for the selected period prominently at the top
