## ADDED Requirements

### Requirement: Checkout address modal state moved to useCheckout hook
The system SHALL move all address modal state and handlers from `app/dashboard/checkout/page.tsx` into the existing `app/dashboard/checkout/useCheckout.ts` hook. This includes: `isAddressModalOpen`, `addressModalTab`, `allAddresses`, `selectedAddress`, address form fields (`newLabel`, `newFullAddress`, `newLat`, `newLng`), and all related handlers.

#### Scenario: Hook exposes complete address modal API
- **WHEN** `useCheckout` is called in the page component
- **THEN** it SHALL additionally return `{ isAddressModalOpen, setIsAddressModalOpen, addressModalTab, setAddressModalTab, allAddresses, selectedAddress, newLabel, setNewLabel, newFullAddress, setNewFullAddress, newLat, newLng, isGeoLoading, isSavingAddress, newAddressError, handleSelectAddress, handleMapChange, handleGetCurrentLocation, handleSaveNewAddress, openModal }`

#### Scenario: Page file size reduced
- **WHEN** refactoring is complete
- **THEN** `dashboard/checkout/page.tsx` SHALL contain fewer than 150 lines and have no inline address modal state declarations

#### Scenario: Address selection functionality preserved
- **WHEN** user selects an existing address from the modal
- **THEN** `updateDeliveryLocation` SHALL be called with the correct coordinates, identical to pre-refactoring behavior

#### Scenario: New address save functionality preserved
- **WHEN** user fills in label and map location and clicks save
- **THEN** the address is saved to Supabase and selected as delivery address, identical to pre-refactoring behavior
