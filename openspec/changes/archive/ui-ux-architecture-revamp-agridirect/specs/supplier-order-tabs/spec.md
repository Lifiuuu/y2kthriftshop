## ADDED Requirements

### Requirement: Supplier orders page uses horizontal tab navigation
The supplier orders page (`/supplier/pesanan`) SHALL display a horizontal tab bar at the top with the following tabs: "Semua", "Belum Bayar", "Dikemas", "Dikirim", "Selesai", "Dibatalkan". Selecting a tab SHALL filter the order list below to show only orders matching that status. The order list MUST be displayed as a compact table or data list (not large vertical cards).

#### Scenario: All tabs are visible and selectable
- **WHEN** a supplier navigates to the orders page
- **THEN** six horizontal tabs are rendered: Semua, Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan

#### Scenario: Default tab is "Semua"
- **WHEN** the orders page first loads
- **THEN** the "Semua" tab is active and all orders are displayed

#### Scenario: Clicking a tab filters the order list
- **WHEN** the supplier clicks the "Dikirim" tab
- **THEN** only orders with status "shipped" (or equivalent) are shown in the list below

#### Scenario: Tab shows order count badge
- **WHEN** a tab is rendered
- **THEN** each tab optionally displays the count of orders in that status as a small numeric badge

#### Scenario: Empty state shown for tabs with no matching orders
- **WHEN** no orders match the selected tab's filter
- **THEN** an empty state message is displayed below the tabs
