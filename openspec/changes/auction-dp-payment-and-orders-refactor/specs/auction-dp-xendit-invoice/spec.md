## ADDED Requirements

### Requirement: Bid acceptance creates an auction order with pending DP status
When a Customer accepts a bid, the system SHALL automatically create a record in the `orders` table with `source='bidding'`, `is_from_auction=true`, `payment_status='menunggu_dp'`, and `total_price` equal to the bid's total cost (bid_price × volume + delivery_fee).

#### Scenario: Successful bid acceptance creates order
- **WHEN** Customer calls `PUT /api/requests/{id}/accept-bid` with a valid `bid_id` and `delivery_address`
- **THEN** the system creates a record in `orders` with `source='bidding'`, `is_from_auction=true`, `payment_status='menunggu_dp'`, `bid_id` referencing the accepted bid, and `status='pending'`

#### Scenario: Rejected bids are notified
- **WHEN** a bid is accepted
- **THEN** all other pending bids on the same RFQ SHALL be updated to `status='rejected'` and their suppliers notified via the notification system

---

### Requirement: Xendit DP invoice is generated automatically on bid acceptance
After creating the auction order, the system SHALL generate a Xendit Invoice for 50% of `total_price` using `XenditService@createInvoice` with split payment to the winning supplier's `xendit_sub_account_id`.

#### Scenario: Invoice created and saved to order
- **WHEN** the Xendit invoice is created successfully
- **THEN** the system SHALL save `xendit_dp_invoice_id` and `xendit_dp_invoice_url` to the corresponding `orders` record

#### Scenario: Supplier missing xendit_sub_account_id
- **WHEN** the winning supplier's store does not have a `xendit_sub_account_id`
- **THEN** the system SHALL return HTTP 503 with error code `XENDIT_SUB_ACCOUNT_MISSING` and NOT create the order

#### Scenario: Invoice generation fails
- **WHEN** the Xendit API call fails or returns an error
- **THEN** the order SHALL still be created (bid accepted, RFQ closed), the Xendit failure SHALL be logged via `Log::warning`, and the response SHALL still return the created order (with null invoice fields)

---

### Requirement: Accept bid endpoint returns created order with Xendit DP URL
The `PUT /api/requests/{id}/accept-bid` endpoint SHALL return the created `order` object in the response, including `xendit_dp_invoice_url` so the frontend can redirect the Customer immediately.

#### Scenario: Response includes order with invoice URL
- **WHEN** bid is accepted and invoice is created
- **THEN** response body SHALL include `{ "order": { ..., "xendit_dp_invoice_url": "<url>" } }` with HTTP 201
