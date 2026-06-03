## ADDED Requirements

### Requirement: Supplier chat list logic extracted to custom hook
The system SHALL extract all business logic (state, useEffect, Supabase calls, data enrichment) from `app/supplier/chat/page.tsx` into a co-located custom hook `app/supplier/chat/useSupplierChatList.ts`. The `page.tsx` SHALL only import the hook, destructure its return values, and render UI.

#### Scenario: Hook provides all necessary data for UI rendering
- **WHEN** `useSupplierChatList` is called in the page component
- **THEN** it SHALL return `{ storeId, rooms, isLoading, error }` so the page can render without any additional async logic

#### Scenario: Page file size reduced
- **WHEN** refactoring is complete
- **THEN** `supplier/chat/page.tsx` SHALL contain fewer than 100 lines and have zero `useEffect`, `useState`, or Supabase import calls

#### Scenario: Hook handles auth dependency correctly
- **WHEN** the hook is mounted and `session.user.id` is not yet available
- **THEN** the hook SHALL not initiate any Supabase fetch (matching existing behavior)
