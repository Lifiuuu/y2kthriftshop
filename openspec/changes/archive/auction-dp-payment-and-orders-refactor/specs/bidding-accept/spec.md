## MODIFIED Requirements

### Requirement: Accept bid creates order with Xendit DP invoice
The system SHALL, upon a Customer accepting a bid via `PUT /api/requests/{id}/accept-bid`:
1. Mark the accepted bid as `status='accepted'` in the `bids` table.
2. Reject all other pending bids on the same RFQ and notify their suppliers.
3. Close the RFQ (`status='closed'`).
4. Create a new record in `orders` with: `source='bidding'`, `is_from_auction=true`, `payment_status='menunggu_dp'`, `bid_id` referencing the accepted bid, `total_price` = (bid_price × volume) + delivery_fee, `status='pending'`.
5. Outside the DB transaction, call `XenditService@createInvoice` for 50% of `total_price` with `external_id='AUCTION-DP-{order_id}'` and split payment to the supplier's `xendit_sub_account_id`.
6. Save the Xendit response into `xendit_dp_invoice_id` and `xendit_dp_invoice_url` on the order.
7. Return HTTP 201 with the created `order` object including `xendit_dp_invoice_url`.

Previously, accept bid created an order with `payment_status='unpaid'` and no Xendit integration. The `payment_method` field is no longer required from the frontend for bid acceptance (defaults to `'va'` as the Xendit hosted page handles method selection).

#### Scenario: Bid accepted and DP invoice created successfully
- **WHEN** Customer sends valid `PUT /api/requests/{id}/accept-bid` with `bid_id` and `delivery_address`
- **THEN** the system creates an order with `payment_status='menunggu_dp'`, generates a Xendit Invoice for `total_price * 0.5`, saves `xendit_dp_invoice_url` on the order, and returns HTTP 201

#### Scenario: Bid accepted but supplier has no xendit_sub_account_id
- **WHEN** the winning supplier's store has no `xendit_sub_account_id`
- **THEN** the system SHALL return HTTP 503 with `{ "error": "...", "code": "XENDIT_SUB_ACCOUNT_MISSING" }` before creating the order

#### Scenario: Xendit invoice fails silently
- **WHEN** `XenditService@createInvoice` returns null or throws
- **THEN** the order is still created and returned, `xendit_dp_invoice_url` will be null, and the failure is logged via `Log::warning`
