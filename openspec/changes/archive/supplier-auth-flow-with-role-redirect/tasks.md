## 1. Backend — JWT Middleware Fix

- [ ] 1.1 In `ValidateSupabaseJWT.php`, update the role extraction to read exclusively from `$decoded->user_metadata->role` and remove the fallback to the top-level `$decoded->role` claim
- [ ] 1.2 Confirm that the role gate uses `$profile->role` (from the database) as the authoritative check — not the JWT claim — since the profile is already fetched two lines earlier
- [ ] 1.3 Manually test `jwt:supplier` with a supplier token → expect 200; with a customer token → expect 403
- [ ] 1.4 Manually test `jwt:customer` with a customer token → expect 200; with a supplier token → expect 403

## 2. Backend — Auth Register Response

- [ ] 2.1 Verify `AuthController@register` returns the created `profile` with the `role` field in the 201 response (already done, confirm no regression)
- [ ] 2.2 Ensure `POST /api/auth/register` with duplicate `id` (updateOrCreate) still returns the correct `role` in the response body

## 3. Frontend — AuthContext: Return Profile from refreshProfile

- [ ] 3.1 In `AuthContext.tsx`, update `fetchProfile()` to return the fetched `Profile` object (currently returns `void`)
- [ ] 3.2 Update `refreshProfile()` to return `Profile | null` by returning the result of `fetchProfile()`
- [ ] 3.3 Update the `AuthContextType` interface: change `refreshProfile: () => Promise<void>` to `refreshProfile: () => Promise<Profile | null>`
- [ ] 3.4 Verify no other callers break due to the updated return type (callers that ignore return value are safe)

## 4. Frontend — Registration Page: Fix Race Condition and Redirect

- [ ] 4.1 In `auth/page.tsx`, update `onRegister` to capture the return value of `await refreshProfile()` as `fetchedProfile`
- [ ] 4.2 Replace the reactive redirect `useEffect` dependency on `profile` with an imperative `router.push()` call inside `onRegister` using `fetchedProfile?.role`
- [ ] 4.3 Add a guard: if `fetchedProfile` is `null` (profile fetch failed after successful registration), call `supabase.auth.signOut()` and show an error message instructing the user to log in
- [ ] 4.4 Verify the existing `useEffect` redirect still works for the login flow (session + profile → redirect) — do not remove it, only fix registration to not depend on it
- [ ] 4.5 Test: register as supplier → confirm navigation to `/supplier/dashboard`
- [ ] 4.6 Test: register as customer → confirm navigation to `/dashboard`

## 5. Frontend — Middleware Documentation

- [ ] 5.1 Add a comment block in `frontend/middleware.ts` above the dev bypass section explaining why it exists and how to test role enforcement locally (e.g., set `NODE_ENV=production` in `.env.local`)
- [ ] 5.2 Optionally: add a `NEXT_PUBLIC_FORCE_AUTH_MIDDLEWARE` env var check so the bypass can be disabled without changing `NODE_ENV`

## 6. Verification

- [ ] 6.1 End-to-end test: new supplier signup → Supabase user created with `user_metadata.role = "supplier"` → Laravel profile created with `role = "supplier"` → redirect to `/supplier/dashboard`
- [ ] 6.2 End-to-end test: new customer signup → Supabase user created with `user_metadata.role = "customer"` → Laravel profile created with `role = "customer"` → redirect to `/dashboard`
- [ ] 6.3 Regression test: existing supplier logs in → redirects to `/supplier/dashboard` (via `useEffect` + `profile.role`)
- [ ] 6.4 Regression test: existing customer logs in → redirects to `/dashboard`
- [ ] 6.5 API test: call `GET /api/supplier/store` with supplier JWT → 200; with customer JWT → 403
