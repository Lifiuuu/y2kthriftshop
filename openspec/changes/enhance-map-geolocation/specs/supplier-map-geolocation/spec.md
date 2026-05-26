## ADDED Requirements

### Requirement: Hide Raw Coordinates
The system SHALL NOT display raw latitude and longitude numbers to the user on the map configuration UI.

#### Scenario: Viewing the map settings
- **WHEN** the supplier views the "Lokasi Cerdas" section
- **THEN** the raw `Lat:` and `Lng:` text blocks MUST NOT be visible

### Requirement: Reverse Geocoding Auto-fill
The system SHALL automatically fetch and populate the full address when the user uses their current location.

#### Scenario: Using "Gunakan Lokasi Saat Ini"
- **WHEN** the supplier clicks "Gunakan Lokasi Saat Ini"
- **AND** the browser successfully returns the GPS coordinates
- **THEN** the system fetches the address details using a reverse geocoding API
- **AND** auto-populates the `Alamat Lengkap` input with the formatted address

### Requirement: Interactive Location Search Bar
The system SHALL provide a search bar to find locations by text, updating the map and address accordingly.

#### Scenario: Searching for a location
- **WHEN** the supplier types a location name into the "Cari Lokasi" input and searches
- **THEN** a list of matching locations is presented
- **WHEN** the supplier selects a location from the list
- **THEN** the map pin automatically moves to the new coordinates
- **AND** the map re-centers to the new coordinates
- **AND** the `Alamat Lengkap` field is auto-populated with the location's detailed address
