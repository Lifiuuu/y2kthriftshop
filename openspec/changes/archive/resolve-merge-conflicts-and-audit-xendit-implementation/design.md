## Context

Branch `lifia` contains the full Xendit Payment Gateway implementation (escrow via xenPlatform, Invoice URL, releaseFunds, complaint/refund with penalty). A `git merge feature/manual-payment` introduced conflicts in 5 files. The incoming branch re-introduces an older manual payment flow (upload-receipt, bank account display, `confirmPayment`). These must be discarded while preserving Xendit logic and any non-payment UX improvements.

## Goals / Non-Goals

**Goals:**
- Resolve all 5 merge conflicts cleanly — no conflict markers remain
- Xendit flow is the sole payment mechanism (Invoice → webhook → escrow → release/refund)
- Preserve QR scanner camera-selection UX improvement from incoming branch
- Preserve `salesRecap` route addition from incoming branch
- Preserve improved `deliveryFee` calculation from incoming branch
- Perform a full audit to ensure no manual-payment artifacts survive anywhere

**Non-Goals:**
- Adding new features beyond resolving conflicts
- Modifying the Xendit logic itself
- Touching non-conflicting files unless the audit reveals a leftover

## Decisions

### Decision 1: Conflict Resolution Strategy per File

| File | Strategy |
|------|----------|
| `OrderController.php` | Keep HEAD delivery fee fix from incoming (uses `delivery_fee_per_km`), discard `uploadReceipt` / `confirmPayment` / `supplierConfirmPayment` blocks |
| `routes/api.php` | Keep HEAD (drop confirm-payment/receipt routes), add `salesRecap` from incoming |
| `frontend/lib/api.ts` | Keep HEAD (drop `confirmPayment`, `uploadReceipt`, `supplierConfirmPayment`), no changes needed |
| `pesanan/[id]/page.tsx` | Keep HEAD Xendit page, merge camera-selection state from incoming |
| `pesanan/[id]/bayar/page.tsx` | Keep HEAD redirect-only page, discard entire upload-receipt page from incoming |

### Decision 2: DeliveryFee Calculation
The incoming branch improved the initial `deliveryFee` to use `delivery_fee_per_km` from the store when location data is unavailable. This is a non-payment improvement and should be merged:
```php
// HEAD (discard)
$deliveryFee = GeospatialService::MIN_DELIVERY_FEE ?? 5000;
// Incoming (keep — better fallback logic)
$deliveryFee = $store->delivery_fee_per_km !== null ? 0 : (GeospatialService::MIN_DELIVERY_FEE ?? 5000);
```

### Decision 3: QR Camera Selection (page.tsx)
The incoming branch adds `cameras` state and `selectedCameraId` to allow users to select a specific camera device. This improves UX on multi-camera devices and has no payment implications — merge it into HEAD.

### Decision 4: scanBarcode escrow release
In `scanBarcode`, HEAD increments escrow→active balance; incoming branch removes this. Keep HEAD version as barcode-scan is an alternative path to `releaseFunds` for COD orders.

## Risks / Trade-offs

- **Risk**: `supplierConfirmPayment` route (`PUT /supplier/orders/{id}/confirm-payment`) exists in `routes/api.php` line 104 outside the conflict block — must be purged in the audit. → **Mitigation**: Explicit audit step targeting this route.
- **Risk**: `payment_receipt_url` field references may survive in the Order model's `$fillable`. → **Mitigation**: Grep the entire codebase for `payment_receipt_url` and `confirmPayment` after resolution.
