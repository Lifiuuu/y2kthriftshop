## ADDED Requirements

### Requirement: Forgot password logic extracted to custom hook
The system SHALL extract all form logic, validation, and Supabase auth calls from `app/auth/forgot-password/page.tsx` into a co-located custom hook `app/auth/forgot-password/useForgotPassword.ts`. The `page.tsx` SHALL only import the hook, destructure, and render form UI.

#### Scenario: Hook provides all form registration and submit handler
- **WHEN** `useForgotPassword` is called in the page component
- **THEN** it SHALL return at minimum `{ register, handleSubmit, errors, isLoading, error, success, onSubmit }` for the form to function

#### Scenario: Page file size reduced
- **WHEN** refactoring is complete
- **THEN** `auth/forgot-password/page.tsx` SHALL contain fewer than 80 lines and have zero `useEffect`, `useState`, or Supabase import calls

#### Scenario: Successful password reset email behavior preserved
- **WHEN** a valid email is submitted
- **THEN** the UI behavior (success state, error messages) SHALL be identical to pre-refactoring behavior
