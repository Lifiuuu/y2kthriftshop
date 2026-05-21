## ADDED Requirements

### Requirement: Supplier Store Profile Creation
The system SHALL allow a registered supplier to create exactly one store profile containing: store name, description, full address, and GPS coordinates (latitude and longitude) set via an interactive drag-and-drop map marker (Leaflet.js + OpenStreetMap). The store SHALL be created with `verified = false` by default.

#### Scenario: Successful store creation
- **WHEN** a supplier submits the store creation form with all required fields and a valid map marker location
- **THEN** the system SHALL insert a new row into the `stores` table with the supplier's `owner_id`, `verified = false`, and the provided `location_lat` / `location_long` values, and redirect the supplier to their dashboard

#### Scenario: Duplicate store creation blocked
- **WHEN** a supplier who already has a store attempts to access the store creation page
- **THEN** the system SHALL redirect them to their existing store profile edit page

#### Scenario: Missing coordinates rejected
- **WHEN** a supplier submits the form without placing a map marker
- **THEN** the system SHALL display an error "Silakan tandai lokasi toko Anda pada peta" and SHALL NOT save the store

### Requirement: Store Coordinate Update
The system SHALL allow an existing supplier to update their store's GPS coordinates by dragging the map marker to a new position and saving.

#### Scenario: Coordinate update saved
- **WHEN** a supplier moves the map marker and clicks "Simpan Perubahan"
- **THEN** the system SHALL update `stores.location_lat` and `stores.location_long` with the new values and display a success toast notification

### Requirement: Admin Supplier Verification
The system SHALL provide an admin interface listing all stores with `verified = false`. An admin SHALL be able to approve or reject a store. On approval, `stores.verified` SHALL be set to `true` and the supplier SHALL receive a notification. On rejection, the supplier SHALL receive a notification with the rejection reason.

#### Scenario: Admin approves supplier
- **WHEN** an admin clicks "Verifikasi" on a pending store in the admin panel
- **THEN** the system SHALL set `stores.verified = true`, create a notification for the supplier with type `verification_approved`, and display the store in the supplier's dashboard as verified

#### Scenario: Admin rejects supplier
- **WHEN** an admin clicks "Tolak" and submits a rejection reason
- **THEN** the system SHALL keep `stores.verified = false`, create a notification for the supplier with type `verification_rejected` and the reason in the message body

### Requirement: Unverified Supplier Product Restriction
The system SHALL prevent a supplier whose store has `verified = false` from publishing products or appearing on consumer listing pages.

#### Scenario: Unverified supplier attempts to add product
- **WHEN** an unverified supplier attempts to submit the "Tambah Produk" form
- **THEN** the system SHALL return an error "Toko Anda belum diverifikasi oleh admin" and SHALL NOT insert any product row
