## ADDED Requirements

### Requirement: Delivery Barcode Generation
The system SHALL automatically generate a unique Delivery Barcode for every order at the time of order creation. The barcode value SHALL be a UUID v4 stored in `orders.delivery_barcode`. The barcode SHALL be rendered as a Code 128 barcode using JsBarcode on the supplier/courier's "Pengiriman & Generator Barcode" page. The barcode SHALL also be renderable as a QR Code as a fallback for scanning environments.

#### Scenario: Barcode generated on order creation
- **WHEN** an order is created (via spot market or accepted bid)
- **THEN** the system SHALL populate `orders.delivery_barcode` with a UUID v4 that is unique across all orders

#### Scenario: Supplier views delivery barcode for a shipped order
- **WHEN** a supplier navigates to the "Generator Barcode" page and clicks "Generate Barcode" for an order with `status = 'processing'` or `status = 'shipped'`
- **THEN** the system SHALL render a large Code 128 barcode (minimum 200px height) and a QR Code below it encoding the `delivery_barcode` UUID, along with order details (consumer name, address, total, items)

#### Scenario: Barcode printable
- **WHEN** a supplier or courier clicks "Cetak Barcode"
- **THEN** the browser SHALL trigger a print dialog showing only the barcode and order summary in a printer-friendly layout

### Requirement: Consumer Delivery Barcode Scanning
The system SHALL provide a barcode scanner page for consumers that uses the device camera (via html5-qrcode or ZXing.js) to scan the Delivery Barcode presented by the courier. The scanner SHALL detect Code 128 and QR Code formats.

#### Scenario: Consumer scans valid barcode
- **WHEN** a consumer opens the "Scanner Tanda Terima" page, grants camera permission, and scans the courier's Delivery Barcode for their pending `shipped` order
- **THEN** the system SHALL decode the UUID, call the validation API, receive a success response, display a full-screen success animation and message "Barang Diterima! Terima kasih", and update the order status to `completed`

#### Scenario: Consumer denies camera permission
- **WHEN** a consumer denies camera access on the scanner page
- **THEN** the system SHALL display "Izin kamera diperlukan untuk memindai Barcode kurir. Aktifkan di pengaturan browser Anda."

#### Scenario: Scan of invalid / unknown UUID
- **WHEN** the scanner reads a UUID that does not exist in the `orders` table
- **THEN** the API SHALL return HTTP 404 and the scanner page SHALL display "Barcode tidak dikenali. Pastikan kurir menunjukkan Barcode yang benar."

#### Scenario: Scan of already-used barcode
- **WHEN** the scanner reads a UUID for an order with `status = 'completed'`
- **THEN** the API SHALL return HTTP 409 and the scanner page SHALL display "Barcode ini sudah digunakan sebelumnya."

#### Scenario: Scan of barcode belonging to a different consumer
- **WHEN** the scanner reads a valid UUID but `orders.customer_id ≠ authenticated user's ID`
- **THEN** the API SHALL return HTTP 403 and the scanner page SHALL display "Barcode ini bukan milik pesanan Anda."

#### Scenario: Scan of barcode for order not yet shipped
- **WHEN** the scanner reads a UUID for an order with `status ≠ 'shipped'`
- **THEN** the API SHALL return HTTP 422 and the scanner page SHALL display "Pesanan belum dalam status pengiriman."

### Requirement: One-Time Barcode Use Enforcement
The system SHALL ensure that each Delivery Barcode can be successfully scanned only once. After a successful scan, any subsequent scan attempt of the same UUID SHALL be rejected.

#### Scenario: Second scan attempt rejected
- **WHEN** the Delivery Barcode scan API endpoint is called with a UUID for an order already in `status = 'completed'`
- **THEN** the API SHALL return HTTP 409 with error code `BARCODE_ALREADY_USED`
