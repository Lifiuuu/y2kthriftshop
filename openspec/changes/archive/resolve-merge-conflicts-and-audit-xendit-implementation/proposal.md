## Why

Branch `feature/manual-payment` was merged into `lifia`, introducing git merge conflicts in 5 files. The incoming branch attempted to re-introduce manual payment logic (upload bukti transfer, `confirmPayment`, `supplierConfirmPayment`, `uploadReceipt`) that had already been fully replaced by the Xendit Payment Gateway (xenPlatform Escrow + Invoice). Conflicts must be resolved with Xendit as the single source of truth, while preserving any non-payment UI/UX improvements from the incoming branch (e.g., camera selection for QR scanner, `salesRecap` route).

## What Changes

- **Resolve conflicts** in 5 files: `OrderController.php`, `routes/api.php`, `frontend/lib/api.ts`, `pesanan/[id]/page.tsx`, `pesanan/[id]/bayar/page.tsx`
- **Remove (incoming — discard):** `uploadReceipt`, `confirmPayment`, `supplierConfirmPayment` methods and their routes/API calls
- **Remove (incoming — discard):** Manual payment `/bayar` page UI (upload bukti transfer form, VA/QRIS bank display with copy)
- **Keep (HEAD — Xendit):** All escrow logic, `releaseFunds`, `complaint`, `processRefund`, Xendit Invoice URL redirect, `BalanceWidget`
- **Keep (incoming — merge):** Camera device selection improvement in QR scanner (`cameras` state, `selectedCameraId`)
- **Keep (incoming — merge):** `salesRecap` route on supplier side (alongside existing `salesSummary`)
- **Keep (incoming — merge):** Better `deliveryFee` calculation using `delivery_fee_per_km` from store
- **Audit & clean:** Verify no manual payment artifacts remain anywhere in the codebase

## Capabilities

### New Capabilities
- `conflict-resolution`: Resolves all 5 merge conflict files, ensuring clean, marker-free code

### Modified Capabilities
- `xendit-payment`: Confirm Xendit escrow remains intact and all manual-payment remnants are purged

## Impact

- `app/Http/Controllers/Api/OrderController.php` — conflict resolution
- `routes/api.php` — conflict resolution
- `frontend/lib/api.ts` — conflict resolution
- `frontend/app/dashboard/pesanan/[id]/page.tsx` — conflict resolution
- `frontend/app/dashboard/pesanan/[id]/bayar/page.tsx` — conflict resolution (keep redirect, discard upload form)
