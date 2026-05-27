## Why

The current Supplier Store Settings map relies on raw coordinates (`Lat`, `Lng`) which are not user-friendly. Suppliers often struggle to pinpoint their exact location without context. By integrating a Location Search Bar (Forward Geocoding) and Auto-fill Address functionality (Reverse Geocoding), we provide a seamless, intuitive experience for suppliers to set their exact operational location and have their full address automatically formatted.

## What Changes

- **Hide Raw Coordinates**: Remove the UI elements that display raw latitude and longitude numbers.
- **Reverse Geocoding (Auto-fill Address)**: Automatically trigger an API request (e.g., OpenStreetMap Nominatim) when the "Gunakan Lokasi Saat Ini" button is used. Extract administrative details (Street, Kelurahan, Kecamatan, Kota/Kabupaten, Provinsi) and populate the `Alamat Lengkap` field.
- **Interactive Location Search Bar**: Add a "Cari Lokasi" input field above the map. When a location is searched and selected, update the map pin, re-center the map, and auto-fill the `Alamat Lengkap` field.

## Capabilities

### New Capabilities
- `supplier-map-geolocation`: Map enhancements including location search, reverse geocoding for auto-filling addresses, and hiding raw coordinates.

### Modified Capabilities
None

## Impact

- **UI/UX**: Modifies `app/supplier/toko/page.tsx` and the MapPicker component. Provides a much smoother onboarding experience.
- **External Dependencies**: Introduces calls to an external Geocoding API (e.g., Nominatim OpenStreetMap API) from the frontend client.
