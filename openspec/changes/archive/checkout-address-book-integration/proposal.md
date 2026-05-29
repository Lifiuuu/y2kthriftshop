## Why

The current checkout flow uses a bare `<textarea>` for delivery address input, which is error-prone, non-reusable, and lacks geolocation precision. The `user_addresses` table has been created in Supabase to power a persistent, GPS-accurate address book — the checkout page must now integrate with it so customers can select, reuse, and add saved addresses, improving order accuracy and reducing checkout friction.

## What Changes

- Replace the `<textarea>` in `app/dashboard/checkout/page.tsx` with a read-only **Address Card** that displays the selected address (`label` + `full_address`).
- Add an **"Ubah Alamat"** button on the card that opens a Modal.
- The Modal contains two tabs:
  - **Pilih Alamat**: Lists all saved `user_addresses` for the logged-in user; clicking one sets it as `selectedAddress`.
  - **Tambah Alamat Baru**: A Smart Location form with an interactive Leaflet map, a "Gunakan Lokasi Saat Ini" button (reverse geocoding via Nominatim), a label input, and a Save button that inserts a new row into `user_addresses` via Supabase client.
- On page load, fetch the user's address where `is_default = true` and pre-populate `selectedAddress`.
- `handleCheckout` validates that `selectedAddress` is set before submitting; the payload uses `selectedAddress.full_address` as `delivery_address` and `selectedAddress.latitude` / `selectedAddress.longitude` as `consumer_lat` / `consumer_lng`.

## Capabilities

### New Capabilities

- `checkout-address-book`: Address Book UI on the Consumer Checkout page — fetches, displays, selects, and creates `user_addresses` records integrated into the order creation payload.

### Modified Capabilities

- *(none — no existing spec-level requirement changes)*

## Impact

- **Modified file**: `frontend/app/dashboard/checkout/page.tsx` — significant rewrite of the Delivery Address section; `handleCheckout` payload updated.
- **Supabase**: Direct client calls to `user_addresses` table (select + insert). Requires RLS policy allowing authenticated users to read/write their own rows (`user_id = auth.uid()`).
- **New dependency**: `leaflet` + `react-leaflet` (already used on supplier store setup page — reuse existing installation).
- **API layer** (`lib/api.ts`): No changes needed; address operations go directly through Supabase client.
- **No backend (Laravel) changes** required for this feature.
