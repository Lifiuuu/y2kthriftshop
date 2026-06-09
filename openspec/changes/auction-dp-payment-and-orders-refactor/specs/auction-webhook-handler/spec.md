## ADDED Requirements

### Requirement: Xendit webhook handles auction DP invoice payment
The `XenditWebhookController@handleInvoicePaid` SHALL detect auction DP invoices by their `external_id` prefix (`AUCTION-DP-{order_id}`) and update the corresponding order's `payment_status` to `'dp_dibayar'`.

#### Scenario: Auction DP invoice paid webhook received
- **WHEN** Xendit sends `invoice.paid` with `external_id` starting with `AUCTION-DP-`
- **THEN** the system SHALL find the order by extracting the `order_id` from the `external_id`, update `payment_status='dp_dibayar'`, update `status='processing'`, and increment the supplier's `escrow_balance` by 50% of `total_price`

#### Scenario: Idempotency for already processed DP
- **WHEN** the same `AUCTION-DP-` webhook is received more than once
- **THEN** if `payment_status` is already `'dp_dibayar'`, the system SHALL skip processing and return `{ "status": "already_processed" }` with HTTP 200

---

### Requirement: Xendit webhook handles auction pelunasan invoice payment
The `XenditWebhookController@handleInvoicePaid` SHALL detect auction pelunasan invoices by their `external_id` prefix (`AUCTION-PELUNASAN-{order_id}`) and update the corresponding order's `payment_status` to `'paid'`.

#### Scenario: Auction pelunasan invoice paid webhook received
- **WHEN** Xendit sends `invoice.paid` with `external_id` starting with `AUCTION-PELUNASAN-`
- **THEN** the system SHALL find the order, update `payment_status='paid'`, update `status='completed'`, and increment the supplier's `escrow_balance` by the remaining 50% of `total_price`

#### Scenario: Order not found for auction webhook
- **WHEN** no order is found for the extracted `order_id`
- **THEN** the system SHALL log a warning and return `{ "status": "order_not_found" }` with HTTP 200 (to prevent Xendit retries for unknown IDs)
