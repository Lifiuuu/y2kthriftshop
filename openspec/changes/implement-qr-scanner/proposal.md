## Why

Currently, clicking the "Scan Terima" button on the Consumer Order Detail page instantly bypasses any actual scanning and completes the order. To ensure security and proof of receipt, we need to integrate a real QR code scanner so consumers must scan the unique `delivery_barcode` provided by the supplier (or courier) to finalize the transaction.

## What Changes

- Add a real QR Code scanner component using a library like `html5-qrcode`.
- Open an inline camera or modal when the user clicks "Scan Terima".
- Handle camera permissions gracefully (showing a fallback message if access is denied).
- Add a "Tutup Kamera" (Cancel) button to safely abort scanning.
- Continuously scan until a QR code is detected, then extract the payload.
- Validate the scanned payload against the order's `delivery_barcode`.
- If invalid, show an error toast and keep scanning.
- If valid, stop the camera, call the `api.orders.scanBarcode` endpoint (which transitions status to `completed`), and show a success toast.
- Refresh the UI to reflect the updated "Selesai" status.

## Capabilities

### New Capabilities
- `qr-receive-order`: Handles the end-to-end QR code scanning workflow for consumers receiving an order.

### Modified Capabilities


## Impact

- **Frontend Code**: `app/dashboard/pesanan/[id]/page.tsx` will be refactored to include scanner state and rendering.
- **Dependencies**: Adding a QR scanning library (e.g., `html5-qrcode`).
- **User Experience**: Consumers will now need to physically scan the supplier's QR code, closing the loop securely.
