## Why

The current order tracking experience is incomplete. The checkout redirects to a simple static placeholder, and there is no centralized place for a consumer to view their past and active orders. We need to completely revamp the "My Orders" flow to mimic industry-standard e-commerce apps (like Shopee) to provide clarity on order statuses, delivery tracking, and payment actions.

## What Changes

- Create a comprehensive Order List page with horizontal scrolling tabs for different order statuses (Semua, Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan).
- Revamp the Order Detail placeholder into a fully functional tracking page.
- Add an Order Status Stepper component to visualize progress.
- Integrate the dynamic `MapPicker` component to show real-time delivery location when the order is shipped.
- Add actionable buttons (e.g., "Bayar Sekarang" for unpaid orders).

## Capabilities

### New Capabilities
- `order-tracking`: Consumer ability to list, filter, and track orders visually on a map with a status stepper.

### Modified Capabilities
- (None)

## Impact

- `app/dashboard/pesanan/page.tsx`: New file for the order list.
- `app/dashboard/pesanan/[id]/page.tsx`: Existing placeholder replaced with full details.
- Frontend UI components: MapPicker integration.
- API integration for fetching order details from Laravel.
