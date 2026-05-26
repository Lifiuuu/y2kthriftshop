## Context

AgriDirect is a Laravel + Next.js application where authentication is handled by Supabase Auth. After a user signs up, the frontend calls Supabase's `signUp()` with `user_metadata.role`, then calls Laravel's `POST /api/auth/register` to create a `profiles` row. The `ValidateSupabaseJWT` middleware decodes the Supabase JWT and reads the role from `user_metadata` in the token, then cross-checks against the `profiles` table.

Current gaps in the supplier path:
1. `onRegister` in `auth/page.tsx` calls `refreshProfile()` then relies on a `useEffect` that watches `session + profile` to redirect — but `refreshProfile()` is async and there is no guarantee `profile` is populated before the effect runs.
2. The `useEffect` redirect uses `profile.role === 'supplier' ? '/supplier/dashboard' : '/dashboard'` — correct in theory, but the race means suppliers sometimes land on `/dashboard`.
3. `ValidateSupabaseJWT` extracts role from both `user_metadata.role` and the top-level `role` claim. The top-level `role` in a Supabase JWT is always `"authenticated"`, not the user's app role — the middleware fallback `?? decoded.role` may return `"authenticated"` when `user_metadata` is missing, causing false role mismatches.
4. `frontend/middleware.ts` bypasses all auth enforcement in `development` mode and on `localhost`, meaning role-based route protection is never exercised locally.

## Goals / Non-Goals

**Goals:**
- Ensure a supplier who completes registration always lands on `/supplier/dashboard`
- Eliminate the profile hydration race condition in the `onRegister` handler
- Fix the JWT role extraction in `ValidateSupabaseJWT` to only use `user_metadata.role` (never the top-level `role` claim which is always `"authenticated"`)
- Make the redirect logic explicit (imperative `router.push`) instead of relying on a reactive `useEffect` watching async state
- Flag the `middleware.ts` dev bypass and optionally provide a way to test role enforcement locally

**Non-Goals:**
- Changing the Supabase Auth provider or introducing a new auth library
- Modifying the database schema or adding new tables
- Building supplier onboarding steps beyond the redirect (e.g., store setup wizard)
- Implementing email confirmation flows (already handled separately)
- Adding social auth (Google/GitHub)

## Decisions

### D1: Explicit redirect in `onRegister` instead of `useEffect`

**Decision**: After `refreshProfile()` resolves in `onRegister`, read the role directly from the returned profile data and call `router.push()` imperatively.

**Rationale**: The `useEffect` approach is reactive and depends on React state settling after two async operations (Supabase `signUp` + Laravel `register` + `api.auth.me()`). React batches state updates and there is no reliable ordering guarantee between `setSession` (triggered by `onAuthStateChange`) and `setProfile` (triggered by `fetchProfile`). An imperative push after `await refreshProfile()` is deterministic.

**Alternative considered**: Adding a `loading` gate in the `useEffect` — rejected because it adds complexity without fixing the root cause.

---

### D2: Return `profile` from `refreshProfile` / `fetchProfile`

**Decision**: Modify `refreshProfile()` in `AuthContext` to return the fetched `Profile` object, so callers can read the role synchronously without relying on the React state update cycle.

**Rationale**: Currently `fetchProfile` sets state via `setProfile(data.profile)` but returns `void`. State updates are asynchronous in React — the caller cannot read `profile` immediately after `await refreshProfile()`. Returning the profile data from the function is the minimal change that unblocks deterministic role reading.

**Alternative considered**: Using a `useRef` to always hold the latest profile — rejected as more invasive.

---

### D3: Fix JWT role extraction — use only `user_metadata.role`

**Decision**: Change `ValidateSupabaseJWT` to extract role exclusively from `decoded->user_metadata->role`. Remove the fallback `?? ($decoded->role ?? null)` that can return `"authenticated"`.

**Rationale**: In a Supabase JWT, the top-level `role` claim is always `"authenticated"` for logged-in users (it's an Auth-level claim, not an app-level claim). Using it as a fallback means a supplier whose `user_metadata` is somehow empty would be assigned role `"authenticated"`, which is not in the allowed roles list and would cause a 401. Worse, if the middleware comparison ever changes, it could grant unintended access. The single source of truth for app role is `user_metadata.role`, and the profile in the database is the authoritative fallback (already fetched two lines below).

**Alternative considered**: Reading role exclusively from the `profiles` table (already fetched) — this is actually the safest approach and is already done: `$profile->role` is what the middleware uses for the role gate check. The JWT claim is redundant. We keep the `user_metadata` read for logging/debugging but enforce solely on `$profile->role`.

---

### D4: Document (not remove) the `middleware.ts` dev bypass

**Decision**: Add a comment block in `middleware.ts` explaining the bypass and how to test role enforcement locally (e.g., use `NODE_ENV=production` in `.env.local`).

**Rationale**: Removing the bypass could break local development flows where cookies are not set correctly. Documenting it is the safer option for now.

## Risks / Trade-offs

- **Race condition residual**: If `api.auth.me()` fails after a successful Supabase `signUp` + Laravel `register`, the user is signed in to Supabase but has no profile in the frontend context. The current error handler in `onRegister` shows an error message but doesn't sign the user out of Supabase. This leaves the user in a half-authenticated state. **Mitigation**: After catching the profile fetch error, call `supabase.auth.signOut()` or guide the user to log in (profile will be fetched again on next login via `onAuthStateChange`).

- **`refreshProfile` return value is a breaking change**: Any caller that currently ignores the return value of `refreshProfile()` will continue to work (return value is ignored). But if other parts of the codebase depend on the exact `void` signature via TypeScript, a type error may surface. **Mitigation**: Update the `AuthContextType` interface to `refreshProfile: () => Promise<Profile | null>`.

- **Middleware dev bypass masking bugs**: Role-based routing bugs will not be caught in local development. **Mitigation**: Document explicitly; consider a future env var `NEXT_PUBLIC_FORCE_AUTH_MIDDLEWARE=true` to opt-in to enforcement locally.

## Migration Plan

1. Update `ValidateSupabaseJWT.php` — role extraction fix (backend, no migration needed)
2. Update `AuthContext.tsx` — `refreshProfile` returns `Profile | null`
3. Update `auth/page.tsx` — `onRegister` reads role from returned profile and calls `router.push()` imperatively
4. Add comment to `middleware.ts` documenting the dev bypass
5. Manual test: register as supplier → confirm landing on `/supplier/dashboard`
6. Manual test: register as customer → confirm landing on `/dashboard`
7. Manual test: JWT middleware — call a supplier route with a customer token → confirm 403

## Open Questions

- Should the `SupabaseWebhookController` be removed or kept? It creates profiles via the Supabase webhook, but `AuthController.register` does the same via frontend call — there is potential for duplicate creation race. Currently the webhook skips if profile exists, which is safe but may silently discard updates. No action needed for this change, but flagged for future cleanup.
- Should role enforcement be testable locally? A future env var approach (`NEXT_PUBLIC_FORCE_AUTH_MIDDLEWARE`) is noted but not in scope.
