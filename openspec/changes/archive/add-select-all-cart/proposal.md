## Why

The Cart Page currently has a global "Select All" functionality embedded only in the mobile sticky footer (`handleToggleAll`), making it invisible or inaccessible to desktop users. Introducing a clear, prominent "Pilih Semua" (Select All) toggle at the top of the cart list ensures that all users, regardless of device size, can rapidly select or deselect their entire cart without having to individually click every store or item.

## What Changes

- Insert a "Pilih Semua" global checkbox above the store iteration loops in the Main Cart Items area in `app/dashboard/keranjang/page.tsx`.
- Connect this new element to the existing, defensively-mapped `handleToggleAll` closure.
- Ensure the checkbox renders dynamically as `checked` if `selectedItemIds.length === items.length` and as partially checked / empty otherwise.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `cart-selection`: Enhances the desktop cart layout by lifting the existing mobile-only "Select All" logic into a globally visible UI component.

## Impact

- `app/dashboard/keranjang/page.tsx`: The primary desktop rendering container above the first store loop.
