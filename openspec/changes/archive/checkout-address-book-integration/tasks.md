## 1. Supabase Prerequisites

- [x] 1.1 Verify the `user_addresses` table exists in Supabase with columns: `id`, `user_id`, `label`, `full_address`, `latitude`, `longitude`, `is_default`
- [x] 1.2 Confirm Supabase RLS policy exists: authenticated users can SELECT rows where `user_id = auth.uid()`
- [x] 1.3 Confirm Supabase RLS policy exists: authenticated users can INSERT rows where `user_id = auth.uid()`

## 2. TypeScript Type

- [x] 2.1 Add `UserAddress` interface to `frontend/lib/api.ts` with fields: `id: string`, `user_id: string`, `label: string`, `full_address: string`, `latitude: number`, `longitude: number`, `is_default: boolean`

## 3. Address State & Fetch Logic (checkout/page.tsx)

- [x] 3.1 Add `selectedAddress` state (`UserAddress | null`, initial `null`) to `CheckoutPage`
- [x] 3.2 Add `allAddresses` state (`UserAddress[]`, initial `[]`) to hold all user addresses
- [x] 3.3 On mount (inside existing `init()` effect), query Supabase `user_addresses` table with `.eq('user_id', session.user.id).order('is_default', { ascending: false })` — store results in `allAddresses` and set `selectedAddress` to the first result (the default)
- [x] 3.4 Import `useAuth` and extract `session` to obtain the user ID for the query

## 4. Address Card UI

- [x] 4.1 Replace the `<textarea>` block in the "Alamat Pengiriman" card with a read-only card component
- [x] 4.2 When `selectedAddress` is not null: display `label` in a green badge, `full_address` as body text, and an "Ubah Alamat" button (icon: `Pencil`)
- [x] 4.3 When `selectedAddress` is null: display a `MapPin` icon, the text "Belum ada alamat tersimpan.", and a "Pilih / Tambah Alamat" button

## 5. Address Modal Shell

- [x] 5.1 Add `isAddressModalOpen` boolean state (initial `false`)
- [x] 5.2 Add `addressModalTab` state (`'list' | 'add'`, initial `'list'`)
- [x] 5.3 Render a full-screen modal overlay (`fixed inset-0 z-50 bg-black/50`) conditionally on `isAddressModalOpen`
- [x] 5.4 Wire "Ubah Alamat" and "Pilih / Tambah Alamat" buttons to `setIsAddressModalOpen(true)`
- [x] 5.5 Wire modal close button (×) and backdrop click to `setIsAddressModalOpen(false)`
- [x] 5.6 Render two tab buttons inside the modal: "Pilih Alamat" and "Tambah Alamat Baru" that switch `addressModalTab`

## 6. Address List Tab ("Pilih Alamat")

- [x] 6.1 Render all `allAddresses` as clickable rows inside the modal when `addressModalTab === 'list'`
- [x] 6.2 Each row displays `label` (badge) and `full_address`; highlight the currently `selectedAddress` row
- [x] 6.3 On row click: set `selectedAddress` to the clicked address and close the modal
- [x] 6.4 When `allAddresses` is empty, display "Belum ada alamat. Tambah alamat baru di tab sebelah." with a button that switches to the 'add' tab

## 7. New Address Form Tab ("Tambah Alamat Baru")

- [x] 7.1 Add new address form state: `newLabel` (string), `newFullAddress` (string), `newLat` (number), `newLng` (number), `isGeoLoading` (boolean), `newAddressError` (string | null)
- [x] 7.2 Create a `MapPickerComponent` using `react-leaflet` `MapContainer`, `TileLayer`, and a draggable `Marker` — dynamically imported via `next/dynamic({ ssr: false })`
- [x] 7.3 Implement "Gunakan Lokasi Saat Ini" button: calls `navigator.geolocation.getCurrentPosition`, updates `newLat`/`newLng`, then calls Nominatim reverse geocode to set `newFullAddress`
- [x] 7.4 On marker drag-end event, update `newLat`/`newLng` and call Nominatim reverse geocode to update `newFullAddress`
- [x] 7.5 Render a label input (`<input>`) bound to `newLabel`
- [x] 7.6 Render a read-only `<textarea>` or `<input>` showing `newFullAddress` (auto-populated, but editable as fallback)
- [x] 7.7 Implement `handleSaveNewAddress`: validate `newLabel` is non-empty → insert into `user_addresses` via `supabase.from('user_addresses').insert(...)` → on success, update `allAddresses`, set `selectedAddress` to new record, close modal
- [x] 7.8 Display inline error `newAddressError` below the save button

## 8. Checkout Validation & Payload Update

- [x] 8.1 In `handleCheckout`, replace `if (!address.trim())` check with `if (!selectedAddress)` and set error to "Silakan pilih atau masukkan alamat pengiriman terlebih dahulu."
- [x] 8.2 In the order creation payload, replace `delivery_address: address` with `delivery_address: selectedAddress.full_address`
- [x] 8.3 Replace `consumer_lat: userLoc?.lat` with `consumer_lat: selectedAddress.latitude`
- [x] 8.4 Replace `consumer_lng: userLoc?.lng` with `consumer_lng: selectedAddress.longitude`
- [x] 8.5 Remove unused `address` state and `setAddress` setter
- [x] 8.6 The `userLoc` state and geolocation logic in `init()` MAY be removed if no longer needed for delivery fee distance calculation — OR retain it for delivery fee estimation only (keep if store distance calc still uses it)

## 9. Cleanup & Polish

- [x] 9.1 Remove the unused `address` state variable and its `onChange` handler
- [x] 9.2 Ensure the map container has an explicit height (e.g., `h-64`) to prevent Leaflet rendering as zero-height
- [x] 9.3 Add `import 'leaflet/dist/leaflet.css'` inside the dynamic map component to prevent missing tile styles
- [x] 9.4 Fix Leaflet default marker icon (known Next.js/webpack issue): set `L.Icon.Default.mergeOptions({ iconUrl, shadowUrl })` inside the map component
- [x] 9.5 Test the full checkout flow: no address → modal → add new → modal closes → card shows address → checkout succeeds
- [x] 9.6 Test with existing saved addresses: modal list tab shows all, selecting one updates the card
