## Why

The supplier registration flow currently spans multiple layers (frontend `auth/page.tsx`, Laravel `AuthController`, Supabase Auth, and `ValidateSupabaseJWT` middleware) without a clearly audited, end-to-end path. Several gaps exist: the `user_metadata.role` written to Supabase Auth during `signUp` is not yet propagated back as a Supabase database role update in the `auth.users` table, and the post-registration redirect relies on the `profile.role` fetched from Laravel — which may not yet be available when `refreshProfile()` resolves, causing suppliers to land on the wrong dashboard or receive a blank redirect.

## What Changes

- **Trace and document** the complete supplier registration path from frontend `supabase.auth.signUp()` → Laravel `POST /api/auth/register` → Supabase `profiles` row creation → JWT validation middleware → dashboard redirect.
- **Fix role propagation**: ensure the `role` stored in Supabase `user_metadata` during `signUp` is also updated in the Supabase database `profiles` table (via the Laravel webhook or direct register call) so the JWT decoded by `ValidateSupabaseJWT` contains the correct role claim.
- **Fix post-registration redirect race condition**: `refreshProfile()` is called immediately after the Laravel register API; the redirect `useEffect` depends on both `session` and `profile`, but `profile` may not be populated yet when the session resolves, causing the wrong redirect or no redirect for suppliers.
- **Ensure supplier-specific redirect**: after registration, a supplier must land on `/supplier/dashboard`, not `/dashboard` (customer dashboard).
- **Validate middleware role enforcement**: confirm that `jwt:supplier` middleware correctly blocks non-supplier roles and returns a 403, and that the frontend handles 403 responses gracefully.
- **Remove dev bypass**: the middleware in `frontend/middleware.ts` skips all auth enforcement on localhost (`NODE_ENV === 'development'`), meaning role-based route guards are never tested locally — flag this gap.

## Capabilities

### New Capabilities
- `supplier-role-redirect`: Post-registration redirect logic that reliably routes a supplier to `/supplier/dashboard` using the confirmed `profile.role` from Laravel, with a loading state to prevent flashing the wrong route.

### Modified Capabilities
- `supplier-registration`: The existing registration flow in `auth/page.tsx` requires a fix to the `onRegister` handler — it must wait for the profile to fully hydrate (including `role`) before the redirect `useEffect` triggers, and must explicitly navigate to `/supplier/dashboard` on success instead of relying solely on the `useEffect` watcher.
- `supabase-webhook`: The `SupabaseWebhookController` currently only creates profiles (skips if already existing), but the role written to the Supabase `user_metadata` must be correctly read and stored — verify this path is consistent with the `AuthController.register` path (both currently write `role` correctly, but the webhook skips existing profiles which could leave stale data).

## Impact

- **Frontend**: `frontend/app/auth/page.tsx` — `onRegister` handler, redirect `useEffect`
- **Frontend**: `frontend/contexts/AuthContext.tsx` — `refreshProfile` / `fetchProfile` timing
- **Frontend**: `frontend/middleware.ts` — dev bypass that masks role enforcement bugs
- **Backend**: `app/Http/Controllers/Api/AuthController.php` — `register()` response, confirm `role` is returned
- **Backend**: `app/Http/Middleware/ValidateSupabaseJWT.php` — role extraction from JWT claims (`user_metadata.role` vs `role` claim)
- **Backend**: `app/Http/Controllers/Api/SupabaseWebhookController.php` — consistency check with `AuthController`
- **Database (Supabase)**: `profiles` table — `role` column must be set correctly on first write
