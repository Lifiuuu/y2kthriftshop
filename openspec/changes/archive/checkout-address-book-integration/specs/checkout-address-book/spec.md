## ADDED Requirements

### Requirement: Default address auto-loaded on checkout mount
The system SHALL query the `user_addresses` table for the current user's address where `is_default = true` when the checkout page mounts, and store it as `selectedAddress` state.

#### Scenario: User has a default address
- **WHEN** the checkout page mounts and the authenticated user has a row in `user_addresses` with `is_default = true`
- **THEN** the Address Card SHALL display that address's `label` and `full_address` immediately without user interaction

#### Scenario: User has no saved addresses
- **WHEN** the checkout page mounts and no `user_addresses` rows exist for the user
- **THEN** the Address Card SHALL display the text "Belum ada alamat tersimpan." and a prompt to add one

#### Scenario: User has saved addresses but none marked default
- **WHEN** the checkout page mounts and the user has `user_addresses` rows but none with `is_default = true`
- **THEN** `selectedAddress` SHALL be `null` and the Address Card SHALL display the empty state prompt

---

### Requirement: Read-only Address Card replaces textarea
The system SHALL display the selected delivery address in a read-only Card UI component (not an editable textarea).

#### Scenario: Address is selected
- **WHEN** `selectedAddress` is not null
- **THEN** the card SHALL display the `label` in a badge and `full_address` as body text
- **AND** an "Ubah Alamat" button SHALL be visible on the card

#### Scenario: No address selected
- **WHEN** `selectedAddress` is null
- **THEN** the card SHALL display "Belum ada alamat tersimpan." and a prominent "Pilih / Tambah Alamat" button

---

### Requirement: Address selection modal opens on button click
The system SHALL open a modal when the user clicks "Ubah Alamat" or "Pilih / Tambah Alamat".

#### Scenario: Modal opens
- **WHEN** the user clicks the address action button on the Address Card
- **THEN** a modal overlay SHALL appear with two tabs: "Pilih Alamat" and "Tambah Alamat Baru"
- **AND** the modal SHALL default to the "Pilih Alamat" tab

#### Scenario: Modal closes on backdrop click or close button
- **WHEN** the user clicks the modal backdrop or the close (×) button
- **THEN** the modal SHALL close without changing `selectedAddress`

---

### Requirement: Address list tab shows all user addresses
The system SHALL display all addresses owned by the authenticated user in the "Pilih Alamat" tab.

#### Scenario: User selects an existing address
- **WHEN** the user clicks on any address row in the list
- **THEN** `selectedAddress` SHALL be updated to that address
- **AND** the modal SHALL close
- **AND** the Address Card SHALL reflect the newly selected address

#### Scenario: Empty address list
- **WHEN** the user has no saved addresses
- **THEN** the list tab SHALL display "Belum ada alamat. Tambah alamat baru di tab sebelah." with a visual cue

---

### Requirement: New address form with smart map location
The system SHALL provide a "Tambah Alamat Baru" tab containing: a label input, an interactive draggable Leaflet map, and a "Gunakan Lokasi Saat Ini" button.

#### Scenario: Get current location via browser geolocation
- **WHEN** the user clicks "Gunakan Lokasi Saat Ini"
- **THEN** the system SHALL call `navigator.geolocation.getCurrentPosition`
- **AND** center the map on the returned coordinates
- **AND** perform a Nominatim reverse geocode request to `https://nominatim.openstreetmap.org/reverse`
- **AND** populate the `full_address` field with the returned `display_name`

#### Scenario: User drags map marker
- **WHEN** the user drags the marker to a new position on the map
- **THEN** the latitude and longitude state SHALL update to the marker's new position
- **AND** a Nominatim reverse geocode SHALL be triggered to update `full_address`

#### Scenario: Save new address
- **WHEN** the user has entered a `label` and `full_address` is populated and clicks "Simpan Alamat"
- **THEN** the system SHALL insert a new row into `user_addresses` via the Supabase client with `user_id`, `label`, `full_address`, `latitude`, `longitude`, and `is_default: false`
- **AND** `selectedAddress` SHALL be set to the newly inserted row
- **AND** the modal SHALL close

#### Scenario: Save new address with missing label
- **WHEN** the user clicks "Simpan Alamat" but the label input is empty
- **THEN** the system SHALL display an inline validation error "Label alamat wajib diisi" and SHALL NOT submit

---

### Requirement: Checkout blocked without selected address
The system SHALL prevent order creation when `selectedAddress` is null.

#### Scenario: Checkout attempted without address
- **WHEN** the user clicks "Buat Pesanan Sekarang" and `selectedAddress` is null
- **THEN** `handleCheckout` SHALL set an error state "Silakan pilih atau masukkan alamat pengiriman terlebih dahulu."
- **AND** no API call to `api.orders.create` SHALL be made

#### Scenario: Checkout proceeds with valid address
- **WHEN** `selectedAddress` is not null and the user clicks "Buat Pesanan Sekarang"
- **THEN** the order creation payload SHALL include `delivery_address: selectedAddress.full_address`, `consumer_lat: selectedAddress.latitude`, and `consumer_lng: selectedAddress.longitude`
- **AND** the orders SHALL be created via `api.orders.create` for each store group
