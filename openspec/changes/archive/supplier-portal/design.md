## Context

The AgriDirect platform requires a dedicated portal for suppliers. Currently, the consumer side has been built (shopping cart, multi-store checkout, order tracking via "Scan Terima"), but the supplier side is incomplete. The supplier needs to manage their store onboarding, view relevant analytics (without internal wallet concepts since we use direct-to-bank settlement), and process incoming orders. 

## Goals / Non-Goals

**Goals:**
- Provide a conditional dashboard that forces store onboarding if the supplier hasn't registered a store.
- Hide any wallet-related UI to avoid confusion about fund settlements.
- Build an order listing and detail page scoped strictly to the supplier's `store_id`.
- Implement a status transition workflow (`pending` -> `processing` -> `shipped`) that triggers the generation of a QR code containing the `delivery_barcode`.

**Non-Goals:**
- Implementing the actual payment gateway or direct-to-bank transfer logic (this is handled externally or out of scope for the portal UI).
- Building the Consumer UI (already built).

## Decisions

- **Store Verification Logic**: We will check the `store` object associated with the supplier's profile or via the `api.stores.my()` endpoint. If no valid store exists, the dashboard will render an empty state with a call-to-action to `/supplier/toko-saya`.
- **Order Scope Security**: The frontend will rely on the backend `api.orders.supplierList()` endpoint to return only the orders belonging to the authenticated supplier's store.
- **QR Code Generation**: To avoid adding heavy dependencies just for QR codes, we can use a reliable external QR generation API (e.g., `api.qrserver.com`) or a lightweight library if one exists in the project. The QR code will encode the `delivery_barcode` from the order payload.

## Risks / Trade-offs

- [Risk] Suppliers might try to access `/supplier/pesanan` without a store. → Mitigation: We can add the same store-check logic or middleware to redirect them to onboarding if they attempt to access order management directly.
