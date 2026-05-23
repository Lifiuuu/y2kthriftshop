## Context

The AgriDirect cart page currently renders items linearly without store boundaries, and assumes all items will be processed in a single checkout. We need a modular approach where items are grouped by their `store_id` (since checkout is scoped per store anyway in most e-commerce apps, or at least handled as multi-store payload).

## Goals / Non-Goals

**Goals:**
- Group cart items by store visually.
- Provide interactive checkboxes (Item level, Store level, Select All level) to manage `selectedItemIds`.
- Sticky bottom summary bar.
- Pass selected IDs to checkout.

**Non-Goals:**
- Modifying the underlying `CartContext` global state structure. We will manage `selectedItemIds` purely locally in `page.tsx` to avoid side effects.
- Modifying the checkout page itself in this specific task (beyond planning how data is passed). The actual modification of `checkout/page.tsx` will be handled as a follow-up or task depending on scope, but this change focuses on `keranjang/page.tsx`.

## Decisions

- **State Management**: `selectedItemIds` will be an array of string IDs (`useState<string[]>([])`). 
- **Grouping Logic**: We will iterate through `cartItems` and build a grouped object: `Record<string, { store_name: string, items: CartItem[] }>` to render the sections cleanly.
- **Data Passing**: We will use URL query parameters: `/dashboard/checkout?selected=id1,id2`. This is robust, SSR-friendly, and avoids polluting `CartContext` with ephemeral checkout selections.
- **UI Framework**: Standard Tailwind CSS for the sticky footer (`fixed bottom-0 left-0 right-0 z-50`). We will add padding to the main container (`pb-32`) to prevent the sticky footer from hiding the last items.

## Risks / Trade-offs

- **Risk**: The checkout page does not currently read from `?selected=`. If the user proceeds, it might still checkout everything.
- **Mitigation**: We will need to ensure `checkout/page.tsx` reads `searchParams.get('selected')` and filters the cart items accordingly in the payload.
