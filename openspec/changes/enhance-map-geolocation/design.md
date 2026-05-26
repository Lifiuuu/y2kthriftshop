## Context

The current `app/supplier/toko/page.tsx` relies heavily on the user manually dropping a pin to set `location_lat` and `location_long` and separately typing out their `Alamat Lengkap`. This is prone to error and can be tedious. We want to streamline this by introducing forward geocoding (searching for a location) and reverse geocoding (auto-filling the address based on coordinates).

## Goals / Non-Goals

**Goals:**
- Hide the raw `Lat` and `Lng` texts from the UI.
- Use OpenStreetMap Nominatim API for both forward (search) and reverse (coordinate to address) geocoding. This is a free API with no key required, suitable for our current scope.
- Auto-populate the React Hook Form `address` field when a location is picked or when "Gunakan Lokasi Saat Ini" is clicked.
- Re-center the `MapPicker` when the user searches and selects a new location.

**Non-Goals:**
- Creating a proprietary geocoding backend service. We will rely entirely on external APIs directly from the client.
- Modifying the consumer map features. This is strictly for the supplier store settings.

## Decisions

- **API Choice**: We will use OpenStreetMap Nominatim (`https://nominatim.openstreetmap.org/`) due to its ease of use without an API key. 
  - Forward Geocoding: `GET /search?format=json&q={query}&countrycodes=id` (Restricting to Indonesia).
  - Reverse Geocoding: `GET /reverse?format=json&lat={lat}&lon={lon}`.
- **State Management**: When geocoding results arrive, we will use `react-hook-form`'s `setValue('address', ...)` to update the textarea without losing its editability. The user can still append specific details (like "Blok B").
- **Search UI**: We will add a simple text input and a "Cari" button above the map. When clicked, it will display a dropdown or list of results. Clicking a result updates `lat`, `lng`, and `address`.

## Risks / Trade-offs

- [Risk] Nominatim API has rate limits (1 request per second) and might block excessive requests. → Mitigation: We will only trigger the API on explicit button clicks (Search or Gunakan Lokasi Saat Ini) rather than typing continuously (no auto-complete per keystroke), keeping requests minimal.
