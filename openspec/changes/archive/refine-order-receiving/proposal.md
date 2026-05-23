## Why

The current global "Scan Terima" menu in the sidebar is disjointed from the actual order context. To improve the user experience and reduce confusion, the ability to scan a delivery barcode should only be available contextually within the Order Details page of an order that has actually been shipped. 

## What Changes

- **REMOVE**: The "Scan Terima" link/menu item from the global Sidebar navigation component.
- **ADD**: A contextual "Scan Barcode" UI block inside `app/dashboard/pesanan/[id]/page.tsx` that only appears when `status === 'shipped'`.
- **MODIFY**: The order details page logic to simulate a scanning process (loading state) and subsequently update the local order state to `completed` (and `paid` if COD).

## Capabilities

### New Capabilities
- (None)

### Modified Capabilities
- `order-tracking`: The order tracking flow is enhanced to include the delivery receipt scanning directly within the order details view.

## Impact

- `app/dashboard/layout.tsx` (or `components/Sidebar.tsx`): Sidebar navigation structure modified to remove the scan link.
- `app/dashboard/pesanan/[id]/page.tsx`: UI logic enhanced with simulated barcode scanning for order completion.
