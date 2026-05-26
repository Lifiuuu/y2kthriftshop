## Context

The "Scan Terima" (Scan to Receive) feature allows consumers to scan a delivery barcode to mark an order as completed. Currently, this is exposed as a global navigation link in the sidebar, which creates a disconnected user experience because scanning should logically be an action performed on a specific shipped order.

## Goals / Non-Goals

**Goals:**
- Provide contextual access to the scanning feature within the Order Details page.
- Clean up the global sidebar navigation by removing the obsolete "Scan Terima" link.
- Simulate the backend interaction for order completion after scanning.

**Non-Goals:**
- Implementing actual camera barcode scanning (we will use a simulated button click).
- Creating a new `api.orders.scanBarcode` wrapper in this phase (we will just update local UI state).

## Decisions

- **Sidebar Removal**: The link will be completely removed from the dashboard layout configuration to simplify navigation.
- **Contextual UI Logic**: In `app/dashboard/pesanan/[id]/page.tsx`, we will add a new UI block containing a "Scan Barcode Penerimaan" button. This block will be conditionally rendered: `if (order.status === 'shipped')`.
- **State Simulation**: Since we are focusing on UI/UX, the `handleScanDelivery` function will toggle a local `isScanning` state to show a "Membuka Kamera..." loading effect for 1.5s using `setTimeout`. Afterward, it will update the `order` state object (`setOrder({ ...order, status: 'completed' })`). If the payment was COD, it will also update `payment_status: 'paid'`.

## Risks / Trade-offs

- **Risk**: A user might bypass the actual physical scan and just click the button to complete the order in this mock implementation.
- **Mitigation**: This is an acceptable trade-off for frontend prototyping. The real backend endpoint will require the actual barcode payload to perform the database update later.
