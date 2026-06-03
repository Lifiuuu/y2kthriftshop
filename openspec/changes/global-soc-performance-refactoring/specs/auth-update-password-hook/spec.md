## ADDED Requirements

### Requirement: Update password logic extracted to custom hook
The system SHALL extract all form logic, validation, and Supabase auth calls from `app/auth/update-password/page.tsx` into a co-located custom hook `app/auth/update-password/useUpdatePassword.ts`. The `page.tsx` SHALL only import the hook, destructure, and render form UI.

#### Scenario: Hook provides all form registration and submit handler
- **WHEN** `useUpdatePassword` is called in the page component
- **THEN** it SHALL return at minimum `{ register, handleSubmit, errors, isLoading, error, onSubmit }` for the form to function

#### Scenario: Page file size reduced
- **WHEN** refactoring is complete
- **THEN** `auth/update-password/page.tsx` SHALL contain fewer than 80 lines and have zero `useEffect`, `useState`, or Supabase import calls

#### Scenario: Password update behavior and validation preserved
- **WHEN** passwords don't match or are too short
- **THEN** the same validation errors SHALL appear as before refactoring
