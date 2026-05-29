## Context

The AgriDirect consumer checkout page (`app/dashboard/checkout/page.tsx`) currently uses a plain `<textarea>` for the delivery address. The Supabase database now has a `user_addresses` table (columns: `id`, `user_id`, `label`, `full_address`, `latitude`, `longitude`, `is_default`). The supplier store setup page already uses `react-leaflet` for map-based location input — the same pattern can be reused here. `react-leaflet` v5 and `leaflet` v1.9 are already installed in the project.

## Goals / Non-Goals

**Goals:**
- Replace the `<textarea>` with a read-only Address Card showing the selected address's `label` and `full_address`.
- Auto-load the user's default address (`is_default = true`) on mount via Supabase client query.
- Provide an "Ubah Alamat" modal with two tabs: address picker (list) and new address form (map + reverse geocode).
- Insert new addresses into `user_addresses` directly via the Supabase JS client.
- Pass `selectedAddress.full_address`, `selectedAddress.latitude`, and `selectedAddress.longitude` into the order creation payload.
- Block checkout with a clear error when no address is selected.

**Non-Goals:**
- Editing or deleting saved addresses (v1 scope only — add/select).
- Backend (Laravel API) changes for address management.
- Address management as a standalone settings page (future enhancement).
- SMS or email address confirmation.

## Decisions

### D1: Data Access — Supabase Client Directly (not Laravel API)

**Decision**: Use `@supabase/supabase-js` client directly to query/insert `user_addresses`.

**Rationale**: The `user_addresses` table is pure Supabase (no Laravel business logic needed). Adding a Laravel proxy endpoint adds latency and a migration round-trip with no benefit. Supabase RLS (`user_id = auth.uid()`) enforces security at the DB level. This mirrors the existing pattern used in `AuthContext`.

**Alternative considered**: Add `api.addresses.*` methods to `lib/api.ts` (Laravel proxy). Rejected — unnecessary round-trip and added complexity.

---

### D2: Map Component — Reuse react-leaflet (already installed)

**Decision**: Use `react-leaflet` `MapContainer`, `TileLayer`, and `Marker` with a draggable marker for the "Tambah Alamat" form. Dynamically import via `next/dynamic` with `ssr: false`.

**Rationale**: `react-leaflet` v5 is already a project dependency (used on the supplier store page). Avoids adding another mapping library. Nominatim (OpenStreetMap) is used for free reverse geocoding (no API key required), consistent with existing supplier setup.

**Alternative considered**: Google Maps JS API. Rejected — requires billing setup and API key; Nominatim is sufficient for MVP.

---

### D3: Modal State — Local Component State (not Context)

**Decision**: Manage modal open/close state, tab selection, and new address form state as local `useState` within `CheckoutPage`.

**Rationale**: This state is ephemeral (relevant only during checkout). Lifting to Context or URL params is unnecessary complexity.

---

### D4: No Standalone AddressBook Component File for v1

**Decision**: Keep all address book UI (card, modal, tabs, map form) as sub-components within `checkout/page.tsx` rather than extracting to separate component files.

**Rationale**: Only one consumer of this UI exists for now. Premature extraction would add indirection. Extraction to a reusable component is deferred until a second page (e.g., settings/profile) needs it.

## Risks / Trade-offs

| Risk | Mitigation |
|---|---|
| Supabase RLS not configured → any user can read all addresses | Document RLS requirement in tasks; add policy check in pre-deploy steps |
| Nominatim rate limiting (1 req/sec) | The reverse geocode fires only on user button click — not on map drag; acceptable for MVP |
| react-leaflet SSR crash (known Next.js issue) | Use `next/dynamic` with `ssr: false` for the map component, identical to supplier store pattern |
| User has no saved addresses (first-time checkout) | Display "Belum ada alamat tersimpan." state with a prompt to add one via the modal |
| Multiple orders per checkout (grouped by store) → which lat/lng to use? | All orders in a single checkout share the same `selectedAddress` — delivery is to one consumer location |

## Migration Plan

1. Ensure `user_addresses` RLS policies are active in Supabase dashboard before deploying.
2. Deploy frontend changes (no backend deploy required).
3. Existing in-flight checkouts: users without a saved address will see the empty state and be prompted to add one — no data loss.
4. Rollback: revert `checkout/page.tsx` to the previous commit — no DB schema changes needed on rollback.

## Open Questions

- *(none — all decisions resolved above)*
