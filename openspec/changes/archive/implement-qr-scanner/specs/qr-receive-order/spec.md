## ADDED Requirements

### Requirement: Consumer Scans Delivery QR Code
The system SHALL require the consumer to use their device camera to scan the unique `delivery_barcode` provided by the supplier (or courier) to confirm receipt of the order. The system SHALL display an inline camera scanner when the "Scan Terima" button is clicked.

#### Scenario: Successful QR Scan matches order
- **WHEN** the consumer scans a QR code that perfectly matches the `delivery_barcode` for the current order
- **THEN** the system SHALL stop the camera stream, automatically invoke the `scanBarcode` API endpoint, transition the order status to `completed`, and show a success toast.

#### Scenario: QR Scan mismatch
- **WHEN** the consumer scans a QR code that does not match the order's `delivery_barcode`
- **THEN** the system SHALL display an error toast stating the barcode is invalid or does not match, and keep the camera active for a retry.

#### Scenario: User denies camera permissions
- **WHEN** the browser prompts for camera permissions and the user denies them
- **THEN** the system SHALL display a fallback UI explaining that camera access is required to receive the order, along with a "Batal" (Cancel) button.

#### Scenario: User cancels scanning
- **WHEN** the user clicks the "Tutup Kamera" (Cancel) button during the scanning process
- **THEN** the system SHALL immediately stop the camera stream, clean up the scanner instance, and revert to the default Action Card view without updating the order status.
