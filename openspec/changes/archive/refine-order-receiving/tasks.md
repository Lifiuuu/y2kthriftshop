## 1. Sidebar Clean Up

- [x] 1.1 Locate the Sidebar layout component (likely `app/dashboard/layout.tsx`).
- [x] 1.2 Remove the "Scan Terima" menu item entirely from the navigation array/HTML.

## 2. Order Details Scanning Integration

- [x] 2.1 In `app/dashboard/pesanan/[id]/page.tsx`, import `Scan` or `QrCode` from `lucide-react`.
- [x] 2.2 Add local state `isScanning` (boolean).
- [x] 2.3 Implement `handleScanDelivery` to set `isScanning` to true, wait 1500ms, then update `order.status` to `completed` and `order.payment_status` to `paid` if it was COD.
- [x] 2.4 Render the scanner UI block directly below the order status stepper. This block should only render if `order.status === 'shipped'`.
- [x] 2.5 Ensure the scan block disappears when the order reaches `completed` status.
