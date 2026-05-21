## ADDED Requirements

### Requirement: Consumer RFQ (Request for Quotation) Posting
The system SHALL allow an authenticated consumer to post a procurement request (RFQ) specifying: commodity name, category, required volume in kg (integer, ≥ 1), maximum budget per kg (numeric, > 0), fulfillment deadline (date, ≥ tomorrow), and optional additional notes. The posted RFQ SHALL have `status = 'open'` and SHALL store the consumer's current GPS coordinates.

#### Scenario: Successful RFQ posting
- **WHEN** a consumer submits the RFQ form with all required fields and a valid date in the future
- **THEN** the system SHALL insert a new row into the `requests` table with the consumer's `customer_id` and GPS coordinates, set `status = 'open'`, and dispatch a notification to all suppliers within the consumer's radius who carry the relevant category

#### Scenario: Deadline in the past rejected
- **WHEN** a consumer submits an RFQ with a deadline date before today
- **THEN** the system SHALL display a validation error "Tenggat waktu harus di masa mendatang" and SHALL NOT insert the RFQ

#### Scenario: Consumer views their active RFQs
- **WHEN** a consumer navigates to "Kelola Lelang" 
- **THEN** the system SHALL display all their `requests` rows sorted by `created_at` descending, with a status badge (Terbuka / Tertutup) and a count of bids received per RFQ

### Requirement: Supplier Bid Submission
The system SHALL allow a verified supplier to view the RFQ board showing open requests within their store's radius, and submit a bid for any open RFQ. A bid SHALL include a price per kg (numeric, > 0, ≤ RFQ `budget_limit`) and optional notes. A supplier SHALL be allowed to submit only one bid per RFQ; subsequent bid attempts on the same RFQ SHALL update the existing bid (upsert).

#### Scenario: Supplier views nearby RFQ board
- **WHEN** a verified supplier navigates to "Papan Lelang"
- **THEN** the system SHALL display all open `requests` within the supplier's store radius, sorted by proximity to the store and then by `deadline` ascending, showing commodity name, volume needed, budget cap, deadline, and bid count

#### Scenario: Supplier submits a bid
- **WHEN** a supplier enters a bid price and clicks "Ajukan Penawaran" on an RFQ card
- **THEN** the system SHALL insert or update a row in the `bids` table with `status = 'pending'` and notify the consumer that a new bid has been received

#### Scenario: Bid price exceeds budget cap rejected
- **WHEN** a supplier enters a bid price greater than the RFQ's `budget_limit`
- **THEN** the system SHALL display an inline error "Harga penawaran melebihi batas anggaran konsumen" and SHALL NOT save the bid

#### Scenario: Supplier cannot bid on their own consumer RFQ
- **WHEN** a supplier (logged in also as a customer on a different account) attempts to bid on an RFQ posted by themselves
- **THEN** the system SHALL return HTTP 403 and display "Anda tidak dapat menawar permintaan Anda sendiri"

### Requirement: Consumer Bid Comparison and Acceptance
The system SHALL allow a consumer to view all `pending` bids received for each of their open RFQs in a side-by-side comparison table showing: supplier store name, distance, bid price per kg, total estimated cost (price × volume), and supplier rating. The consumer SHALL be able to accept exactly one bid, which triggers order creation.

#### Scenario: Consumer accepts a bid
- **WHEN** a consumer clicks "Terima Penawaran" on a bid row
- **THEN** the system SHALL:
  1. Set `bids.status = 'accepted'` for the chosen bid
  2. Set `bids.status = 'rejected'` for all other bids on the same RFQ
  3. Set `requests.status = 'closed'`
  4. Create an `orders` row with `source = 'bidding'`, linking to the accepted bid's store, with `status = 'pending'` and a new UUID v4 `delivery_barcode`
  5. Redirect the consumer to the checkout page to select payment method

#### Scenario: Accepted RFQ no longer visible on supplier board
- **WHEN** a request transitions to `status = 'closed'`
- **THEN** the system SHALL remove it from the supplier's RFQ board

### Requirement: RFQ Expiry
The system SHALL automatically set `requests.status = 'closed'` for any open RFQ whose `deadline` has passed without an accepted bid. This SHALL be handled by a scheduled Laravel Artisan command (`php artisan requests:expire`) or a Supabase cron edge function.

#### Scenario: Expired RFQ auto-closed
- **WHEN** the expiry job runs and finds an open RFQ with `deadline < now()`
- **THEN** the system SHALL set `requests.status = 'closed'` and notify the consumer "Permintaan lelang Anda telah kadaluarsa karena tidak ada penawaran yang diterima dalam tenggat waktu"
