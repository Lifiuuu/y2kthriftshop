## Context

The AgriDirect platform facilitates spot market transactions. To complete a transaction (often COD or physical pickup), the consumer must scan a QR code presented by the supplier/courier to prove receipt of goods and release funds. Currently, the consumer "Scan Terima" button bypasses scanning entirely, immediately hitting the `api.orders.scanBarcode` endpoint with hardcoded logic (or no real payload). This design outlines the technical approach to integrate a real QR code scanner into the `app/dashboard/pesanan/[id]/page.tsx` component.

## Goals / Non-Goals

**Goals:**
- Provide an inline or modal-based QR code scanner for the Consumer Order Detail page.
- Safely handle camera permissions.
- Validate scanned data against the order's backend delivery barcode securely.
- Refresh the UI cleanly upon success.

**Non-Goals:**
- Implementing the supplier-side QR generation (already exists).
- Offline scanning support (requires connectivity to hit the API).

## Decisions

- **Library Choice**: We will use `html5-qrcode`. It's robust, supports multiple camera environments, and works well within React when wrapped in a custom component or `useEffect`.
- **UI UX**: We will render the scanner inline where the Action Card is. When "Scan Terima" is clicked, it swaps the button with the camera stream. A "Batal" (Cancel) button will stop the stream.
- **Validation**: The backend API (`api.orders.scanBarcode`) expects `{ barcode: string }`. We will pass the exact scanned string. The backend will validate if the barcode matches the order and transition the status.

## Risks / Trade-offs

- **Risk: Camera Permission Denied** → Mitigation: Show a friendly fallback UI asking the user to grant camera permissions.
- **Risk: Poor lighting / unreadable QR** → Mitigation: Show the string-based Delivery Code below the QR on the supplier side, but the consumer *must* scan it (or we could add a manual text input fallback if absolutely necessary, but we'll stick to scanning for now per requirements).
- **Risk: Component unmount leaking video stream** → Mitigation: We must ensure the `html5-qrcode` instance is properly cleared (`html5QrCode.stop()`) when the component unmounts or the user cancels.
