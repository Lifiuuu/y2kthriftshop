## ADDED Requirements

### Requirement: Supplier dashboard shows Revenue metric and Sales Chart
The supplier dashboard SHALL display three metric cards: "Pendapatan Bulan Ini" (current month revenue in IDR), "Pesanan Aktif" (count of orders in pending/processing/shipping state), and "Total Produk" (count of active products). The "Status Keamanan Toko" card MUST be removed. Additionally, a 12-month sales chart SHALL be rendered below the metric cards.

#### Scenario: Revenue metric card shows current month earnings
- **WHEN** a verified supplier opens the dashboard
- **THEN** the "Pendapatan Bulan Ini" card displays the total revenue for the current calendar month formatted as Rp (IDR)

#### Scenario: Sales chart renders 12-month bar/line data
- **WHEN** the supplier dashboard loads
- **THEN** a chart component renders with X-axis showing the last 12 months and Y-axis showing sales value or order count, fetched from the backend

#### Scenario: Status Keamanan card is not rendered
- **WHEN** the supplier dashboard page renders
- **THEN** no "Status Keamanan" or "ShieldCheck" card appears in the UI

### Requirement: Supplier Navbar shows notification and profile icons
The supplier portal top navbar (desktop header) SHALL display Notification and Profile icons on the right side. Currently these only appear on the mobile header.

#### Scenario: Notification icon visible in desktop supplier navbar
- **WHEN** a supplier views the dashboard on a desktop viewport (≥768px)
- **THEN** the `<NotificationDropdown>` and a profile avatar/dropdown are visible in the top-right of the page header area
