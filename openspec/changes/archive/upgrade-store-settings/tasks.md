## 1. State Management Setup

- [x] 1.1 Add React state variables for new inputs: `proofOfLandImage`, `bankName`, `accountNumber`, `accountOwner`, `qrisImage`, `deliveryRate`, and `deliveryTimeSlots` (array).

## 2. Business Verification UI

- [x] 2.1 Add a new section for "Verifikasi Lahan/Usaha" in `app/supplier/toko/page.tsx`.
- [x] 2.2 Create a file upload input bound to the `proofOfLandImage` state.

## 3. Smart Geolocation Feature

- [x] 3.1 Next to the existing coordinate inputs (Latitude/Longitude), add a button with a `MapPin` icon labeled "Gunakan Lokasi Saat Ini".
- [x] 3.2 Implement `navigator.geolocation.getCurrentPosition` logic to fetch coordinates.
- [x] 3.3 Update the coordinate state and gracefully handle permission denials (e.g., via `alert`).

## 4. Payment Setup UI

- [x] 4.1 Add a "Pengaturan Pembayaran" section.
- [x] 4.2 Add text inputs for Bank Name, Account Number, and Account Owner Name.
- [x] 4.3 Add a file upload input for the `qrisImage`.

## 5. Logistics & Delivery Settings

- [x] 5.1 Add a "Pengaturan Pengiriman" section.
- [x] 5.2 Add a numeric input for "Biaya Ongkir per Kilometer" (Delivery rate).
- [x] 5.3 Create a dynamic list UI for "Jam Pengiriman" (Delivery time slots) mapped from the `deliveryTimeSlots` state.
- [x] 5.4 Implement the "Tambah Jam Pengiriman" button to push a new empty string to the array.
- [x] 5.5 Implement the "Remove" (Trash icon) button next to each slot to remove it from the array.

## 6. Payload Preparation

- [x] 6.1 Update the `onSubmit` handler function to compile all fields.
- [x] 6.2 Construct a `FormData` object (or a comprehensive JSON object if base64 encoding is preferred) containing all text fields, the serialized `deliveryTimeSlots` array, and the uploaded `File` objects.
