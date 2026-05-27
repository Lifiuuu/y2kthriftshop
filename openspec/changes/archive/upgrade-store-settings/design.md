## Context

The `app/supplier/toko/page.tsx` needs a significant overhaul to capture essential operational data from suppliers. Currently, it might only capture basic info like name and address. We need to extend this to include proof of land, precise GPS location, bank details, QRIS barcode, and customizable logistics configurations (delivery rates and dynamic delivery time slots).

## Goals / Non-Goals

**Goals:**
- Provide intuitive file upload interfaces for business verification (`proof_of_land_image`) and payment (`qris_image`).
- Implement an automatic geolocation fetcher using `navigator.geolocation` to fill in latitude and longitude instantly.
- Create a dynamic input list for Delivery Time Slots where users can freely add or remove time ranges.
- Assemble a cohesive payload upon form submission that properly handles both text/number data and binary file data (using `FormData`).

**Non-Goals:**
- Modifying the actual backend server (Laravel/Supabase) to process these new fields. This design focuses exclusively on the frontend UI and payload preparation.

## Decisions

- **Payload Format**: Because we are introducing file uploads, the form's `onSubmit` handler will assemble a `FormData` object instead of a standard JSON object. This is standard practice for sending multipart forms.
- **Dynamic Time Slots**: The `delivery_time_slots` will be managed as an array of strings in React state (e.g., `['08:00 - 10:00', '15:00 - 17:00']`). We will provide "Add Slot" and "Remove" (trash icon) buttons to manipulate this array.
- **Geolocation**: We will use the browser's native `navigator.geolocation.getCurrentPosition()`. We will handle errors (e.g., permission denied) by displaying a standard browser alert or an on-page error message.

## Risks / Trade-offs

- [Risk] `api.stores.update` currently expects `JSON.stringify(data)`. → Mitigation: The page component will assemble the `FormData` payload and we will update `api.stores.update` to accept `FormData` if it is passed, or the developer can handle the multipart request structure on the backend later. For the scope of this frontend task, preparing the `FormData` correctly in the `onSubmit` handler fulfills the requirement.
