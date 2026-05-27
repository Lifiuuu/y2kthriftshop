## ADDED Requirements

### Requirement: Business Verification Upload
The system SHALL provide a file upload input for the supplier to upload a photo of their farm/business land (`proof_of_land_image`).

#### Scenario: Uploading proof of land
- **WHEN** the supplier selects an image file for business verification
- **THEN** the UI displays the selected file name or a preview

### Requirement: Smart Geolocation
The system SHALL allow the supplier to automatically fetch their current GPS coordinates.

#### Scenario: Fetching current location
- **WHEN** the supplier clicks the "Gunakan Lokasi Saat Ini" button
- **THEN** the system requests location permission
- **AND** updates the latitude and longitude inputs with the fetched coordinates

### Requirement: Payment Setup
The system SHALL collect bank details and a QRIS barcode image.

#### Scenario: Entering payment details
- **WHEN** the supplier fills out the Bank Name, Account Number, Account Owner Name, and uploads a `qris_image`
- **THEN** these values are stored in the local form state

### Requirement: Logistics & Delivery Settings
The system SHALL allow suppliers to set a custom delivery rate per kilometer and configure multiple delivery time slots.

#### Scenario: Adding and removing delivery slots
- **WHEN** the supplier clicks "Tambah Jam Pengiriman"
- **THEN** a new empty time slot input is added to the list
- **WHEN** the supplier clicks the "Remove" (Trash) button next to a slot
- **THEN** that specific slot is removed from the list

### Requirement: Payload Preparation
The system SHALL compile all form fields, dynamic arrays, and files into a single payload upon submission.

#### Scenario: Submitting the store settings form
- **WHEN** the supplier submits the form
- **THEN** the `onSubmit` handler constructs a payload (e.g., `FormData`) containing all the newly added fields alongside the existing ones
