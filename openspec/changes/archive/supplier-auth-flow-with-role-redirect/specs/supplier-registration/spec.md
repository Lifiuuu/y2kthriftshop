## MODIFIED Requirements

### Requirement: Registration handler must perform deterministic role-based redirect
The `onRegister` handler in `auth/page.tsx` SHALL use the profile returned from `refreshProfile()` to determine the redirect destination, rather than relying on the reactive `useEffect` that watches `session` and `profile` state.

#### Scenario: Profile returned from refreshProfile is used for redirect
- **WHEN** `refreshProfile()` resolves after a successful registration
- **THEN** the returned `Profile` object is used to read `role`
- **THEN** `router.push('/supplier/dashboard')` is called if `role === 'supplier'`
- **THEN** `router.push('/dashboard')` is called if `role === 'customer'`

#### Scenario: Profile fetch fails after successful Supabase signUp and Laravel register
- **WHEN** `api.auth.me()` throws an error after the profile was created
- **THEN** the system signs the user out of Supabase (`supabase.auth.signOut()`)
- **THEN** the system shows a user-facing error message instructing the user to log in again

#### Scenario: refreshProfile returns the fetched profile (not void)
- **WHEN** `refreshProfile()` is called from any consumer
- **THEN** it resolves with the fetched `Profile` object
- **THEN** if the fetch fails, it resolves with `null`

## ADDED Requirements

### Requirement: JWT middleware must extract role only from user_metadata
`ValidateSupabaseJWT` SHALL read the app role exclusively from `decoded->user_metadata->role`. It MUST NOT fall back to the top-level `decoded->role` JWT claim (which is always `"authenticated"` in Supabase).

#### Scenario: Valid supplier JWT with user_metadata.role = "supplier"
- **WHEN** a request includes a valid Supabase JWT with `user_metadata.role = "supplier"`
- **THEN** the middleware extracts role as `"supplier"`
- **THEN** a route guarded by `jwt:supplier` allows the request

#### Scenario: Valid JWT with missing user_metadata.role
- **WHEN** a request includes a valid Supabase JWT with no `user_metadata.role` field
- **THEN** the middleware finds no app role in `user_metadata`
- **THEN** the system falls back to the role stored in the `profiles` database table for that user
- **THEN** the role gate uses `$profile->role` (the authoritative source) for enforcement

#### Scenario: Supplier attempts to access customer-only API route
- **WHEN** a supplier JWT is used to call a `jwt:customer` guarded route
- **THEN** the middleware returns HTTP 403 with `{"error": "Akses ditolak. Peran tidak sesuai."}`

#### Scenario: Customer attempts to access supplier-only API route
- **WHEN** a customer JWT is used to call a `jwt:supplier` guarded route
- **THEN** the middleware returns HTTP 403 with `{"error": "Akses ditolak. Peran tidak sesuai."}`
