## 1. Auth Page

- [x] 1.1 Create `frontend/app/auth/useAuth.ts` — extract all useState, useEffect (mounted, redirect), onLogin, onGoogleLogin, onRegister, and all show-password toggles from `AuthContent`
- [x] 1.2 Update `frontend/app/auth/page.tsx` — `AuthContent` consumes the hook; add `const styles = { ... }` for long class strings (branding panel, form card, role-selector buttons, Google button, divider)

## 2. Consumer Catalog Page

- [x] 2.1 Create `frontend/app/dashboard/useConsumerCatalog.ts` — extract products state, geolocation effect, fetchProducts, handleAddToCart, search/category/radius state, filteredProducts computation, toast state
- [x] 2.2 Update `frontend/app/dashboard/page.tsx` — view calls hook; add `const styles` for product card, filter bar, category pill, distance badge, image fallback

## 3. Keranjang (Cart) Page

- [x] 3.1 Create `frontend/app/dashboard/keranjang/useKeranjang.ts` — extract selectedItemIds state, groupedItems memo, toggle handlers (item/store/all), selectedItemsDetails memo, price/count calculations, handleCheckout
- [x] 3.2 Update `frontend/app/dashboard/keranjang/page.tsx` — view calls hook; add `const styles` for sticky bottom bar, store header, item row, summary card

## 4. Checkout Page

- [x] 4.1 Create `frontend/app/dashboard/checkout/useCheckout.ts` — extract storeDistances, storesCache, userLoc, address, paymentMethod, isLoading/isSubmitting/error states, groupedItems memo, calculateHaversine, useEffect init, getDeliveryFee, price totals, handleCheckout
- [x] 4.2 Update `frontend/app/dashboard/checkout/page.tsx` — view calls hook; add `const styles` for payment method radio labels, summary store block, total section

## 5. Consumer Lelang (Bidding) Page

- [x] 5.1 Create `frontend/app/dashboard/lelang/useConsumerLelang.ts` — extract requests state, isLoading, evalRequestId/evalBids/isEvalLoading/isAccepting states, loadRequests, openEval, acceptBid
- [x] 5.2 Update `frontend/app/dashboard/lelang/page.tsx` — view calls hook; add `const styles` for request card, bid comparison table, modal

## 6. Consumer Pesanan (Orders) Page

- [x] 6.1 Create `frontend/app/dashboard/pesanan/useOrderList.ts` — extract activeTab, orders, isLoading states, fetchOrders, filteredOrders computation, getStatusBadge helper
- [x] 6.2 Update `frontend/app/dashboard/pesanan/page.tsx` — view calls hook; add `const styles` for tab bar, order card, status badges

## 7. Consumer Scanner Page

- [x] 7.1 Create `frontend/app/dashboard/scan/useScanner.ts` — extract scanState, errorMsg states, scannerRef, useEffect for scanner init/cleanup, handleScanResult
- [x] 7.2 Update `frontend/app/dashboard/scan/page.tsx` — view calls hook; add `const styles` for scan state panels (idle, processing, success, error)

## 8. Admin Dashboard Page

- [x] 8.1 Create `frontend/app/admin/dashboard/useAdminDashboard.ts` — extract data state, isLoading state, useEffect API call
- [x] 8.2 Update `frontend/app/admin/dashboard/page.tsx` — view calls hook; add `const styles` for stat cards, orders status list

## 9. Admin Verifikasi Page

- [x] 9.1 Create `frontend/app/admin/verifikasi/useAdminVerifikasi.ts` — extract stores, isLoading, isProcessing states, loadStores, handleVerify, handleReject
- [x] 9.2 Update `frontend/app/admin/verifikasi/page.tsx` — view calls hook; add `const styles` for store card, action buttons

## 10. Supplier Dashboard Page

- [x] 10.1 Create `frontend/app/supplier/dashboard/useSupplierDashboard.ts` — extract store, isLoading states, useEffect API call
- [x] 10.2 Update `frontend/app/supplier/dashboard/page.tsx` — view calls hook; add `const styles` for stat cards, notification and activity panels

## 11. Supplier Lelang (Bidding Board) Page

- [x] 11.1 Create `frontend/app/supplier/lelang/useSupplierLelang.ts` — extract board, store, isLoading, activeRfq, bidPrice, bidNotes, isSubmitting, bidError states, loadBoard, openBidModal, submitBid
- [x] 11.2 Update `frontend/app/supplier/lelang/page.tsx` — view calls hook; add `const styles` for RFQ card, bid modal form, error display

## 12. Supplier Pesanan Page

- [x] 12.1 Create `frontend/app/supplier/pesanan/useSupplierPesanan.ts` — extract orders, isLoading, error, hasStore states, useEffect (store check + fetchOrders), fetchOrders, getStatusBadge
- [x] 12.2 Update `frontend/app/supplier/pesanan/page.tsx` — view calls hook; add `const styles` for order card, status badges

## 13. Supplier Pengiriman Page

- [x] 13.1 Create `frontend/app/supplier/pengiriman/useSupplierPengiriman.ts` — extract orders, isLoading, activeBarcode states, barcodeRef, loadOrders, markAsShipped, generateBarcode, handlePrint
- [x] 13.2 Update `frontend/app/supplier/pengiriman/page.tsx` — view calls hook; add `const styles` for order card, barcode modal

## 14. Supplier Produk Page

- [x] 14.1 Create `frontend/app/supplier/produk/useSupplierProduk.ts` — extract products, store, isLoading, search, isModalOpen, editingProduct, isSaving, imageFile, imagePreview, toast, deleteConfirmId, isDeleting states; plus loadData, openModal, closeModal, onImageChange, onSubmit, handleDelete; and the react-hook-form instance
- [x] 14.2 Update `frontend/app/supplier/produk/page.tsx` — view calls hook; add `const styles` for product card, image upload zone, delete confirm dialog

## 15. Supplier Toko Page

- [x] 15.1 Create `frontend/app/supplier/toko/useSupplierToko.ts` — extract store, isLoading, isSaving, toast, searchQuery, searchResults, isSearching, proofOfLandImage, qrisImage, bankName, accountNumber, accountOwner, deliveryFeePerKm, deliveryTimeSlots states; plus the react-hook-form instance (register, handleSubmit, setValue, watch, errors, isDirty, reset); plus loadStore, fetchAddressFromCoords, handleGetCurrentLocation, handleSearchLocation, handleSelectSearchResult, handleAddSlot, handleRemoveSlot, handleSlotChange, uploadImageToSupabase, onSubmit, hasChanges
- [x] 15.2 Update `frontend/app/supplier/toko/page.tsx` — view calls hook; add `const styles` for verification banner, upload drop zone, payment section, logistics time slots, sticky save bar
