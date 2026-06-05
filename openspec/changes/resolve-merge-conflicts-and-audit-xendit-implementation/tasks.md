## 1. Resolve Conflict — OrderController.php

- [ ] 1.1 Fix delivery fee conflict (lines 68–74): use incoming branch's smarter fallback `$store->delivery_fee_per_km !== null ? 0 : (GeospatialService::MIN_DELIVERY_FEE ?? 5000)`
- [ ] 1.2 Remove the `uploadReceipt` method entirely (lines 184–215)
- [ ] 1.3 Remove conflict markers around HEAD's `/**` docblock and discard `confirmPayment` + `supplierConfirmPayment` from incoming (lines 217–296)
- [ ] 1.4 Fix `scanBarcode` conflict (lines 375–398): keep HEAD escrow release logic AND keep HEAD's detailed notification message; discard incoming's stripped version
- [ ] 1.5 Verify no `<<<`, `===`, `>>>` markers remain in the file

## 2. Resolve Conflict — routes/api.php

- [ ] 2.1 Remove conflict block at lines 69–73: drop incoming's `confirm-payment` and `receipt` routes entirely
- [ ] 2.2 Remove conflict block at lines 113–119: keep HEAD's `balance` route, also ADD incoming's `salesRecap` route alongside it
- [ ] 2.3 Audit: remove `supplierConfirmPayment` route (line 104) that is outside conflict markers — this must be purged
- [ ] 2.4 Verify no `<<<`, `===`, `>>>` markers remain in the file

## 3. Resolve Conflict — frontend/lib/api.ts

- [ ] 3.1 Remove conflict block at lines 156–170: drop incoming's `confirmPayment`, `uploadReceipt`, `supplierConfirmPayment` — keep HEAD (empty block, no those methods)
- [ ] 3.2 Verify `releaseFunds`, `complaint`, `balance`, `disputes` methods are intact
- [ ] 3.3 Verify no `<<<`, `===`, `>>>` markers remain in the file

## 4. Resolve Conflict — pesanan/[id]/page.tsx

- [ ] 4.1 Resolve conflict at lines 46–51: MERGE both — keep HEAD state variables AND add incoming's `cameras` / `selectedCameraId` state
- [ ] 4.2 Resolve conflict at lines 106–131: MERGE — use incoming's improved camera-detection logic (getCameras + deviceId config) with the rest of HEAD's scanner flow
- [ ] 4.3 Update `useEffect` dependency array at line 153 to include `selectedCameraId` (from incoming)
- [ ] 4.4 Verify all Xendit logic (releaseFunds, complaint modal, payment_url button, status badges) remains intact
- [ ] 4.5 Verify no `<<<`, `===`, `>>>` markers remain in the file

## 5. Resolve Conflict — pesanan/[id]/bayar/page.tsx

- [ ] 5.1 Keep HEAD's redirect-only implementation (3 lines); discard the entire 445-line manual payment upload page from incoming
- [ ] 5.2 Verify no `<<<`, `===`, `>>>` markers remain in the file

## 6. Audit — Verify No Manual Payment Artifacts Remain

- [ ] 6.1 Grep entire project for `confirmPayment` — must return 0 results in non-test PHP/TS files
- [ ] 6.2 Grep entire project for `uploadReceipt` / `payment_receipt_url` — must return 0 results in active code
- [ ] 6.3 Grep entire project for `supplierConfirmPayment` — must return 0 results
- [ ] 6.4 Grep `frontend/` for any `bukti` / `transfer` / `receipt` upload UI components
- [ ] 6.5 Confirm `GET /api/supplier/balance` route exists in routes/api.php
- [ ] 6.6 Confirm `POST /api/webhooks/xendit` route exists in routes/api.php
- [ ] 6.7 Confirm `POST /api/orders/{id}/release-funds` route exists in routes/api.php
- [ ] 6.8 Confirm `POST /api/orders/{id}/complaint` route exists in routes/api.php

## 7. Final Verification

- [ ] 7.1 Run `git diff --name-only --diff-filter=U` — must return empty (no more conflicts)
- [ ] 7.2 Verify PHP syntax: `php -l app/Http/Controllers/Api/OrderController.php`
- [ ] 7.3 Verify TypeScript: check frontend compiles without errors related to changed files
