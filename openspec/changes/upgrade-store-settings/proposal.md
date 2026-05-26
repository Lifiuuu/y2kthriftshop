## Why

The AgriDirect project requires comprehensive data from suppliers to ensure trust, accurate logistics, and seamless payments. The current Store Settings page (`app/supplier/toko/page.tsx`) lacks fields for critical business verification (proof of land), geolocation (current GPS coordinates), payment details (bank info and QRIS barcode), and flexible logistics settings (custom delivery rates and dynamic delivery time slots). Upgrading this page ensures all necessary operational data is captured during store onboarding or profile updates.

## What Changes

- **Business Verification**: Add a file upload UI for `proof_of_land_image`.
- **Smart Geolocation**: Introduce a "Gunakan Lokasi Saat Ini" button that utilizes `navigator.geolocation.getCurrentPosition` to automatically fetch coordinates and update the map pin.
- **Payment Setup**: Add text inputs for Bank Name, Account Number, and Account Owner Name. Add a file upload UI for `qris_image`.
- **Logistics & Delivery Settings**: 
  - Add a numeric input for "Biaya Ongkir per Kilometer".
  - Add a dynamic input list for "Jam Pengiriman" (Delivery time slots), allowing suppliers to add multiple ranges (e.g., "08:00 - 10:00") or remove them.
- **Payload Preparation**: Update the `onSubmit` handler to collect all these new fields (including uploaded files and the array of time slots) into a consolidated payload for the backend.

## Capabilities

### New Capabilities
- `supplier-store-settings`: Capturing extended business, logistics, and payment data for supplier stores.

### Modified Capabilities
None

## Impact

- **UI/UX**: Heavily modifies `app/supplier/toko/page.tsx` to include new forms, dynamic inputs, and geolocation fetching.
- **Data Flow**: The frontend payload sent to the backend store update/creation API will now include additional fields (`proof_of_land_image`, `qris_image`, bank details, delivery rate, delivery time slots).
