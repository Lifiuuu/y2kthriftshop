## Context

The AgriDirect frontend (`frontend/app/`) currently contains 15 `page.tsx` files where business logic, side effects, API calls, and JSX markup are co-located in a single component. This pattern makes components large (up to 560 lines), hard to unit test, difficult to reason about, and non-reusable. The refactor applies the "Separation of Concerns" (SoC) principle consistently across all client-side pages.

Tech stack: Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Supabase, react-hook-form, Zod.

## Goals / Non-Goals

**Goals:**
- Extract all stateful logic (useState, useEffect, event handlers, API/Supabase calls) from each `page.tsx` into a collocated custom hook file (`useXxx.ts`).
- Extract all long Tailwind class strings into a `const styles = { ... }` object at the top of each `page.tsx` (or in a dedicated file if warranted).
- Leave the main `page.tsx` as a thin, stateless View component that only renders JSX using data and callbacks from the hook and classes from `styles`.
- Preserve 100% of existing behavior — no feature changes.
- Maintain identical file locations and exports so Next.js routing is unaffected.

**Non-Goals:**
- Introducing a global state manager (Redux, Zustand, etc.)
- Moving hooks to a shared `/hooks/` directory (colocation is preferred for page-level hooks)
- Changing any API endpoint, backend logic, or database schema
- Adding unit tests (test authoring is a separate concern)
- Refactoring layout files (`layout.tsx`), static pages (`app/page.tsx`), or dynamic segment pages (`[id]/page.tsx`)

## Decisions

### Decision 1: Collocate hooks with their page

**Choice:** Place `useXxx.ts` in the same directory as its `page.tsx` (e.g., `app/auth/useAuth.ts`).

**Rationale:** Page-level hooks are tightly coupled to a single route. Colocation makes the relationship explicit and avoids a sprawling `/hooks/` directory with ambiguous ownership.

**Alternatives considered:**
- `frontend/hooks/` global directory — rejected because these hooks are route-specific; they'd be misleadingly general.
- Using React context — rejected as overkill for page-level state.

### Decision 2: styles object stays in page.tsx, not a separate file

**Choice:** Define `const styles = { ... }` at the top of each `page.tsx`, not in a separate `styles.ts` file.

**Rationale:** The styles are view-layer concerns and belong next to the JSX they style. A separate file adds indirection without benefit at this scale. If a page's JSX is small (< 30 lines), inline class strings are acceptable and no styles object is needed.

**Alternatives considered:**
- Separate `styles.ts` file — rejected to minimize file proliferation.
- CSS Modules — rejected; project is Tailwind-based.

### Decision 3: Hook naming convention — `useXxx` matching the page name

**Choice:** Name each hook after its page purpose in PascalCase prefixed with `use`:
- `AuthPage` → `useAuth`
- `CheckoutPage` → `useCheckout`
- `SupplierTokoPage` → `useSupplierToko`
- etc.

**Rationale:** Consistent, predictable, self-documenting naming.

### Decision 4: Hook return shape — flat named exports

**Choice:** Each hook returns a flat object of state values and callbacks:
```ts
return { board, store, isLoading, activeRfq, openBidModal, submitBid, ... }
```

**Rationale:** Flat destructuring in the view is readable and avoids nested access patterns. Grouped return objects (e.g., `{ state, actions }`) add indirection without benefit.

## Risks / Trade-offs

| Risk | Mitigation |
|---|---|
| Missing a state or handler during extraction, causing runtime regression | Each hook must be audited against the original component before committing. |
| `useForm` references break if register/handleSubmit are passed between hook and view incorrectly | Return the full `form` object from the hook; the view spreads register calls normally. |
| Pages with complex interdependencies (e.g., `useEffect` depending on handler state) may be tricky to split | Treat these carefully — keep all interacting state in the hook; don't split across hook + view. |
| Hook receives no React context it needs (e.g., `useAuth`, `useCart`) | Hooks can call other context hooks internally; they are still regular React hooks. |

## Migration Plan

1. For each page (highest-complexity first):
   a. Create `useXxx.ts` in the same directory.
   b. Move all state, effects, handlers, and API calls into the hook.
   c. Return necessary values/callbacks.
   d. Update `page.tsx` to call the hook and destructure.
   e. Move long class strings to `const styles` at top of `page.tsx`.
   f. Verify the page renders correctly in the browser.
2. No deployment changes needed — this is a pure source refactor.
3. Rollback: revert any page file pair individually via git.
