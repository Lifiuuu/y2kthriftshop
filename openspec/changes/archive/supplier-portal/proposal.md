## Why

The AgriDirect platform currently lacks a cohesive and functional portal for suppliers to manage their store and incoming orders. This change introduces the core Supplier Portal, enabling suppliers to onboard (via store registration) and manage their operations. The change aligns with the recent Consumer-side updates (like "Scan Terima" tracking) by implementing the necessary status workflows and QR code generations on the supplier side, ensuring end-to-end data synchronization.

## What Changes

- **Conditional Supplier Dashboard**: Add logic to check if a supplier has a registered store. If not, hide analytics and display an onboarding empty state.
- **Wallet Removal**: Remove all references to internal "Wallet Balance" (Saldo/Dompet Digital) from the UI, as the platform uses a direct-to-bank settlement model.
- **Supplier Order Management**: Create a dedicated view for suppliers to see orders directed to their `store_id`.
- **Order Status Workflow**: Implement the order processing workflow for suppliers (update from `pending` -> `processing` -> `shipped`).
- **QR Code Generation**: Automatically generate and display a QR code containing the `delivery_barcode` payload when an order reaches the `shipped` status, linking to the consumer's "Scan Terima" capability.

## Capabilities

### New Capabilities
- `supplier-dashboard`: Conditional rendering of supplier analytics and store onboarding empty states.
- `supplier-order-management`: Listing and detailed views for orders specific to the supplier's store, including status progression and QR code generation for shipments.

### Modified Capabilities
None

## Impact

- **UI/UX**: Modifies `app/supplier/dashboard/page.tsx`, adds `app/supplier/pesanan/page.tsx` and `app/supplier/pesanan/[id]/page.tsx`.
- **Data Flow**: Ensures order status transitions map correctly to the existing `Order` interface (`pending` -> `processing` -> `shipped`).
- **Integration**: Generates a QR code on the supplier side that is scannable by the consumer side (`delivery_barcode`).
