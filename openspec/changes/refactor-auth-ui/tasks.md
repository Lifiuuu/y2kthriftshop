## 1. Global Setup & Unified Layout Container

- [x] 1.1 In `app/auth/page.tsx`, `app/auth/forgot-password/page.tsx`, and `app/auth/update-password/page.tsx`, refactor the parent grid layout to ensure the left branding panel structure is completely identical across all three files.
- [x] 1.2 Implement the new dynamic left branding panel featuring the dark green gradient (`bg-gradient-to-br from-[#042F1A] via-[#0A4D26] to-[#14532D]`), the organic radial background grid, and the updated typography layout specified in the proposal.
- [x] 1.3 Add the micro-stats badges (100% Transparan, 0% Tengkulak) at the bottom of the left branding panel.

## 2. Refactoring Form Containers

- [x] 2.1 Update the form wrapper classes in all three pages to use a sleeker floating card design (`bg-white/95`, `backdrop-blur`, `shadow-2xl shadow-emerald-950/5`, `rounded-2xl`).
- [x] 2.2 Standardize padding (`p-8 md:p-10`) and border styles (`border border-gray-100`) across all auth forms to ensure visual consistency.

## 3. Input Fields & Interactive Components

- [x] 3.1 In `app/auth/page.tsx`, refactor the "Konsumen" and "Pemasok" role selection tabs from rigid boxes into interactive cards that change border color and scale (`hover:scale-105`) when selected or hovered.
- [x] 3.2 Update all text and password input fields across the three pages to have a unified border and transition effect (`focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500`).
- [x] 3.3 Ensure absolute-positioned input icons (like Email or Password Eye icon) are perfectly centered vertically and use matching gray tones (`text-gray-400`).
- [x] 3.4 Soften action buttons (Masuk, Daftar, Reset Password) with `rounded-xl` or `rounded-full` and add smooth hover scale animations (`hover:scale-105 transition-all duration-300`).
