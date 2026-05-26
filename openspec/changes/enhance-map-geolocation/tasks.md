## 1. UI Clean Up

- [x] 1.1 Remove or hide the raw coordinates display (`Lat: ... Lng: ...`) from the Map section in `app/supplier/toko/page.tsx`.

## 2. Reverse Geocoding Integration

- [x] 2.1 Update the `handleGetCurrentLocation` function.
- [x] 2.2 After fetching `navigator.geolocation`, trigger a `fetch` to `https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}`.
- [x] 2.3 Extract address components (road, village, county, city, state) from the API response and format them into a single string.
- [x] 2.4 Use `setValue('address', formattedAddress, { shouldDirty: true })` to populate the `Alamat Lengkap` field.

## 3. Interactive Location Search Bar

- [x] 3.1 Add state variables to manage search input (`searchQuery`), search results (`searchResults`), and searching status (`isSearching`).
- [x] 3.2 Add a search input field ("Cari Lokasi") with a "Cari" button above the Map.
- [x] 3.3 Implement the forward geocoding search function `handleSearchLocation` using `https://nominatim.openstreetmap.org/search?format=json&q={query}&countrycodes=id`.
- [x] 3.4 Render the search results as a selectable dropdown list.
- [x] 3.5 When a user selects a result, parse the `lat`, `lon`, and `display_name`, then update the map coordinates and auto-fill the `address` field using `setValue`.
