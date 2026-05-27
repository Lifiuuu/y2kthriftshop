## 1. Setup & Installation

- [x] 1.1 Install the `html5-qrcode` library (`npm install html5-qrcode`).

## 2. Core Implementation

- [x] 2.1 Refactor `app/dashboard/pesanan/[id]/page.tsx` to include state for the scanner (e.g., `isScanning`, `scanError`).
- [x] 2.2 Add a dedicated `<div id="reader">` component to host the camera stream.
- [x] 2.3 Implement `useEffect` or helper functions to initialize and start the `Html5Qrcode` scanner instance when `isScanning` becomes true.
- [x] 2.4 Ensure proper cleanup (`html5QrCode.stop().then(() => html5QrCode.clear())`) when scanning is cancelled or the component unmounts.

## 3. Workflow Validation

- [x] 3.1 Replace the existing instant-submit `handleScanBarcode` function with the success callback from the QR scanner.
- [x] 3.2 Add logic in the success callback to extract the barcode and validate it.
- [x] 3.3 If invalid, show an error toast but allow scanning to continue.
- [x] 3.4 If valid, stop the scanner, call `api.orders.scanBarcode`, refresh data, and show a success toast.

## 4. UI Polish

- [x] 4.1 Update the Action Card UI to hide the "Scan Terima" button and show the camera stream / "Tutup Kamera" button when `isScanning` is true.
- [x] 4.2 Handle camera permission denials gracefully (show fallback text in the UI).
