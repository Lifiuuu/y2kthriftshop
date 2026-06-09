## ADDED Requirements

### Requirement: Bursa Lelang page is a feed of active open RFQs only
The Bursa Lelang page (`/dashboard/lelang`) SHALL only display the Customer's active RFQs (status='open') and the bid comparison modal. It SHALL NOT display any UI related to payment status tracking, DP status, pelunasan, or scanning for orders that have already been won.

#### Scenario: Won auctions no longer show payment status on Bursa Lelang
- **WHEN** a Customer has an RFQ with an accepted bid (status='closed')
- **THEN** the Bursa Lelang page SHALL display the RFQ card with a "Lelang Ditutup" badge and a link/button directing the Customer to the Pesanan page — NOT a DP payment UI or status tracker

#### Scenario: Active open RFQs are still displayed
- **WHEN** a Customer has open RFQs
- **THEN** these SHALL be displayed with bid count, deadline, budget, and the "Bandingkan Penawaran" action button

---

### Requirement: Bursa Lelang page has commodity filter
The Bursa Lelang feed SHALL display a filter UI allowing Customers to filter their own RFQ list by commodity category.

#### Scenario: Filter by category
- **WHEN** Customer selects a category filter (e.g., "sayur", "buah", "ikan", "daging", "produk peternakan")
- **THEN** only RFQs matching that category SHALL be shown in the list

#### Scenario: Filter by status
- **WHEN** Customer selects a status filter ("Semua", "Aktif", "Ditutup")
- **THEN** only RFQs matching that status SHALL be shown in the list

#### Scenario: No filter resets list
- **WHEN** Customer selects "Semua" or clears the filter
- **THEN** all RFQs SHALL be displayed regardless of category
