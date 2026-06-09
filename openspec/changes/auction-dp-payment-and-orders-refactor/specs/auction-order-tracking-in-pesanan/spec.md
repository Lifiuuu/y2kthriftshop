## ADDED Requirements

### Requirement: Orders page has two source-based category tabs
The Customer's Pesanan page (`/dashboard/pesanan`) SHALL display two primary category tabs: "Pesanan Reguler" (for `source='catalog'` orders) and "Pesanan Lelang" (for `source='bidding'` orders).

#### Scenario: Reguler tab shows only catalog orders
- **WHEN** Customer selects the "Pesanan Reguler" tab
- **THEN** only orders with `source='catalog'` SHALL be displayed, with sub-tabs for status filtering (Semua, Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan)

#### Scenario: Lelang tab shows only bidding orders
- **WHEN** Customer selects the "Pesanan Lelang" tab
- **THEN** only orders with `source='bidding'` SHALL be displayed with auction-specific status UI

---

### Requirement: Auction order card shows Bayar DP button when payment pending
On the "Pesanan Lelang" tab, if an order's `payment_status` is `'menunggu_dp'` and `xendit_dp_invoice_url` is not null, the system SHALL display a "Bayar DP 50%" action button.

#### Scenario: Customer clicks Bayar DP button
- **WHEN** Customer clicks the "Bayar DP 50%" button on an auction order card
- **THEN** the system SHALL open `xendit_dp_invoice_url` in a new browser tab (`window.open`)

#### Scenario: Order already paid DP shows status badge instead
- **WHEN** an auction order has `payment_status='dp_dibayar'`
- **THEN** the card SHALL display a "DP Dibayar ✓" status badge with no payment action button

---

### Requirement: Auction order card shows item description from bid context
Since auction orders have no `order_items`, the auction order card SHALL display the RFQ item name and total price from the order's `total_price` field instead of iterating `items`.

#### Scenario: Auction order card renders without items
- **WHEN** an auction order (source='bidding') is displayed
- **THEN** the card SHALL show the store name, total_price, payment_status badge, and (if applicable) the Bayar DP button — without attempting to render `order.items`
