## ADDED Requirements

### Requirement: Long Tailwind class strings are extracted to a styles object
Every `page.tsx` that contains Tailwind class strings longer than a single utility (e.g., more than 3 space-separated classes) SHOULD extract those strings into a `const styles = { ... }` object declared outside the component function.

#### Scenario: Styles object is defined outside the component
- **WHEN** a `page.tsx` has a `const styles` object
- **THEN** it MUST be declared at module scope (outside any component function), making it a static constant

#### Scenario: JSX references styles object keys
- **WHEN** JSX in the view component applies CSS classes
- **THEN** multi-utility class strings MUST be referenced as `className={styles.someKey}` rather than inline string literals

#### Scenario: Styles object groups semantically related classes
- **WHEN** the `styles` object is defined
- **THEN** keys MUST be named after the element or role they style (e.g., `styles.card`, `styles.header`, `styles.submitButton`), not generic positional names

#### Scenario: Dynamic class strings handled with template literals
- **WHEN** a class string must vary based on component state (e.g., active tab, error state)
- **THEN** the dynamic portion MAY use a template literal referencing a `styles` base key combined with a conditional, or use a helper like `clsx` if already in the project. The static base classes MUST still be in the styles object.

### Requirement: Page JSX is readable without long inline class strings
After the refactor, JSX in each `page.tsx` SHALL NOT contain inline Tailwind class strings exceeding 80 characters on a single `className` attribute.

#### Scenario: JSX className attributes are short
- **WHEN** reviewing the `page.tsx` JSX
- **THEN** no `className` attribute SHALL contain a string literal longer than 80 characters; longer strings MUST be in the styles object

#### Scenario: Simple single-utility classNames are exempt
- **WHEN** a className has only 1-3 utilities (e.g., `className="mt-4"` or `className="flex gap-2"`)
- **THEN** it MAY remain as an inline string and does NOT need to be in the styles object
