## ADDED Requirements

### Requirement: Each page has a dedicated custom hook
Every client-side page component that contains `useState` or `useEffect` SHALL have a collocated custom hook file (`useXxx.ts`) in the same directory. The hook SHALL encapsulate all state declarations, side effects, event handlers, and API/Supabase calls for that page.

#### Scenario: Hook file exists for each stateful page
- **WHEN** a `page.tsx` under `frontend/app/` contains `useState` or `useEffect`
- **THEN** a corresponding `useXxx.ts` file MUST exist in the same directory

#### Scenario: Hook returns all state and handlers needed by the view
- **WHEN** the page view component renders
- **THEN** it MUST obtain all data and callbacks exclusively by destructuring the hook's return value, without declaring its own state or effects

#### Scenario: Hook encapsulates API calls
- **WHEN** a page needs to fetch or mutate data via `api.*` or `supabase.*`
- **THEN** those calls MUST reside inside the custom hook, not in the view component

#### Scenario: Hook is a valid React hook
- **WHEN** the hook file is imported and called
- **THEN** it MUST follow React hook rules: called at the top level of the component, never inside conditions or loops

### Requirement: View component is stateless
The main `page.tsx` component SHALL be a pure view — it MUST NOT call `useState`, `useEffect`, or any API function directly. Its only concern is rendering JSX.

#### Scenario: View contains no useState
- **WHEN** `page.tsx` is inspected
- **THEN** it MUST NOT import or call `useState` directly (any state lives in the hook)

#### Scenario: View contains no useEffect
- **WHEN** `page.tsx` is inspected
- **THEN** it MUST NOT import or call `useEffect` directly

#### Scenario: View delegates all interaction to hook callbacks
- **WHEN** a user interacts with a UI element (button click, form submit, input change)
- **THEN** the event handler invoked MUST be a function returned by the custom hook
