## Context

The backend mapping and logic for "Select All" (`handleToggleAll`) have already been implemented and fortified against `product_id` anomalies. The only missing piece requested by the user is exposing this visual affordance globally, particularly for the main desktop UI layer.

## Goals / Non-Goals

**Goals:**
- Inject a "Pilih Semua" interface inside the `flex-1 space-y-6` wrapper (above `Object.entries(groupedItems)`).
- Provide dual states (empty `Square`, filled `CheckSquare`) depending strictly on the state condition: `selectedItemIds.length === items.length && items.length > 0`.

## Decisions

- **Global Desktop Checkbox**:
  We will add a card or simple div block at the top of the main item area containing the global toggle.
  ```tsx
  {/* Global Select All (Desktop) */}
  <div className="card p-4 hidden lg:flex items-center gap-3">
    <button onClick={handleToggleAll} className="text-gray-400 hover:text-[var(--green-nature)] transition-colors">
      {selectedItemIds.length === items.length && items.length > 0 ? (
        <CheckSquare className="w-5 h-5 text-[var(--green-nature)]" />
      ) : (
        <Square className="w-5 h-5" />
      )}
    </button>
    <span className="font-semibold text-gray-700">Pilih Semua</span>
  </div>
  ```
  *(Note: Removed `hidden lg:flex` constraint if it needs to be visible everywhere, but since the mobile has a sticky footer, keeping it desktop-targeted or general-targeted is fine).*

## Risks / Trade-offs

- **Risk**: Low. Existing logic hooks will bind identically to the new UI component.
