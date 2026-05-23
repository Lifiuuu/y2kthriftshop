## Context

AgriDirect's frontend uses two data-fetching patterns:
1. A centralized REST API client (`lib/api.ts`) for Laravel backend calls.
2. A shared Supabase client (`lib/supabase.ts`) for direct DB/auth operations.

The Supabase database already has two RPC functions deployed:
- `get_nearby_products(user_lat, user_lng, radius_km, filter_category)` — returns products with `distance_km`.
- `get_nearby_stores(user_lat, user_lng, radius_km)` — returns stores with `distance_km`.

These are called directly via Supabase's `.rpc()` method, bypassing the Laravel REST layer entirely, which is appropriate since geospatial calculations are handled in the DB tier.

Currently there is no TypeScript wrapper around these RPC calls, forcing any consumer to write raw `.rpc()` calls inline with no type safety.

## Goals / Non-Goals

**Goals:**
- Provide a clean, typed service layer for both geospatial RPC functions.
- Define `NearbyProduct` and `NearbyStore` interfaces that extend existing types with a guaranteed `distance_km: number` field.
- Keep the module self-contained and side-effect free (pure functions, no state).
- Match the exact RPC parameter names already defined in Supabase.
- Follow the existing project convention of importing from `lib/supabase` (not creating a new client).

**Non-Goals:**
- Modifying existing `lib/api.ts` — the REST API layer remains separate.
- Caching, pagination, or real-time subscriptions — those are consumer responsibilities.
- Creating new Supabase RPC functions — they are already deployed.
- UI components — this is purely a service/data layer.

## Decisions

### 1. File location: `lib/api/geospatial.ts` (not `lib/geospatial.ts`)
**Rationale**: The project already has `lib/api.ts` as the data-access layer convention. Grouping geospatial under `lib/api/` signals it is an API/data concern. A subdirectory approach keeps the root `lib/` from growing flat. The user's specification explicitly requests this path.

*Alternative considered*: Appending functions directly into `lib/api.ts` — rejected because it would mix Supabase RPC calls with Laravel REST calls in the same file, reducing clarity and making future refactors harder.

### 2. Interface design: Extend existing types with `distance_km`
**Rationale**: `Product` and `Store` are already defined in `lib/api.ts`. Rather than duplicating fields, `NearbyProduct` and `NearbyStore` use `Pick<Product, ...> & { distance_km: number }` (or re-export approach) to add the RPC-specific field. Since `Product` already has `distance_km?: number` (optional), `NearbyProduct` overrides it as required (`distance_km: number`) to guarantee type safety for geospatial consumers.

### 3. Error handling: log and return empty array
**Rationale**: Matches the user's specification and the project's existing REST-layer pattern — errors are logged to console and an empty array is returned rather than throwing, making it safe to use with array-mapping UI without try/catch at every call site.

*Alternative considered*: Throwing errors for consumer handling — rejected to keep consumer code simple, consistent with the existing `api.ts` pattern.

### 4. Import alias: `@/lib/supabase` vs relative `../supabase`
**Rationale**: The `tsconfig.json` configures `@/` as the path alias for the `frontend/` root (standard Next.js convention). Using `@/lib/supabase` is consistent with how other files in the project import shared utilities.

## Risks / Trade-offs

- **RPC parameter name coupling** → If the Supabase function signatures change, this file breaks silently at runtime. Mitigation: parameter names are documented in this change; any RPC update should also update this file.
- **No runtime validation** → The returned `data` is cast to the TypeScript interface but not validated at runtime. Mitigation: acceptable for internal RPC calls where the schema is controlled; add Zod validation in a future iteration if needed.
- **`filter_category` as `null`** → Passing `null` for the optional category is intentional to signal "no filter" to the Postgres function. This must match the RPC's handling of `NULL` input. This is already the correct behavior per the user's specification.
