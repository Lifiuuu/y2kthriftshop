## ADDED Requirements

### Requirement: MapPicker dynamically imported in all applicable pages
The system SHALL ensure `MapPicker` is imported via `next/dynamic` with `{ ssr: false }` in every page that uses it. Pages confirmed to already comply: `supplier/toko/page.tsx`, `dashboard/checkout/page.tsx`. Pages that SHALL be audited and updated if needed: any page importing `MapPicker` directly without dynamic import.

#### Scenario: MapPicker uses dynamic import with SSR disabled
- **WHEN** any page renders the `MapPicker` component
- **THEN** it SHALL use `next/dynamic(() => import('@/components/MapPicker'), { ssr: false })` to prevent SSR window reference errors

#### Scenario: MapPicker shows loading placeholder
- **WHEN** MapPicker is loading (JS chunk not yet downloaded)
- **THEN** a loading placeholder (animate-pulse skeleton div) SHALL be shown in place of the map

### Requirement: SalesChart dynamically imported in dashboard pages
The system SHALL ensure `SalesChart` (Recharts-based component) is imported via `next/dynamic` with `{ ssr: false }` in all pages that render it, including `supplier/dashboard/page.tsx` and `app/dashboard/page.tsx`.

#### Scenario: SalesChart uses dynamic import with SSR disabled
- **WHEN** a dashboard page renders the SalesChart component
- **THEN** it SHALL use `next/dynamic(() => import('@/components/SalesChart'), { ssr: false })` to avoid Recharts SSR incompatibility

#### Scenario: SalesChart shows loading skeleton while loading
- **WHEN** the chart JS bundle is loading
- **THEN** a skeleton placeholder (e.g., `animate-pulse` div with appropriate height) SHALL be shown

### Requirement: No `"use client"` on pages that can be Server Components
The system SHALL audit all `page.tsx` files and remove `"use client"` from any page that does not directly use browser-only APIs (useState, useEffect, event handlers, browser globals). Pages with hooks MUST retain `"use client"`.

#### Scenario: Pages with custom hooks retain use client
- **WHEN** a page file imports and uses a custom hook (e.g., `useCheckout`)
- **THEN** `"use client"` SHALL remain at the top of the file

#### Scenario: Simple static pages do not have use client
- **WHEN** a page renders only static content with no interactivity (e.g., `app/403/page.tsx`)
- **THEN** `"use client"` SHALL NOT be present in the file
