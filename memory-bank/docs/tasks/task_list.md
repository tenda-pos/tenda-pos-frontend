# Task List

## Sprint: Storefront & Business Settings Enhancements

- [x] Add configurable default product placeholder image in Business settings
  - [x] Locate backend settings schema/service and frontend business settings flow
  - [x] Add backend schema/default support for `defaultProductPlaceholderUrl`
  - [x] Replace placeholder URL text field with image upload UX
  - [x] Wire frontend settings types/store to include new field
  - [x] Use configured placeholder URL in product image fallback
  - [x] Validate with frontend and backend builds

## Sprint: Update UX Hardening

- [x] Replace disruptive forced-update modal with non-blocking update badge
  - [x] Keep update detection logic in `useVersionCheck`
  - [x] Show update action in dashboard header and sidebar
  - [x] On click: clear cookies, local/session storage, caches, service workers, logout, hard reload
  - [x] Remove root-level blocking update modal wiring from `App.vue`
  - [x] Validate frontend build

## Sprint: POS UI Polish

- [x] Fix product lightbox image cutoff in POS
  - [x] Replace overflow-based container with centered viewport container
  - [x] Use `object-contain` with bounded dimensions to avoid clipping
  - [x] Validate frontend build

## Sprint: Authentication & POS Enhancements (Alignment - 2026-03-07)

- [x] **TASK-098**: Add "Edit Price" button to cart items
  - Evidence: `src/views/cashier/POS.vue`

- [x] **TASK-099**: Price edit modal with validation
  - Evidence: `src/views/cashier/POS.vue`

- [x] **TASK-100**: Store custom price in cart item
  - Evidence: `src/views/cashier/POS.vue` (`customPrice` on cart items)

- [x] **TASK-101**: Calculate subtotal using custom prices
  - Evidence: `src/views/cashier/POS.vue` (`subtotal` uses `unitPrice`)

- [x] **TASK-102**: Add "Apply Discount" button above subtotal
  - Evidence: `src/views/cashier/POS.vue`

- [x] **TASK-103**: Discount modal - Percentage or Fixed value
  - Evidence: `src/views/cashier/POS.vue`

- [~] **TASK-104**: Apply discount to subtotal calculation
  - Implemented in UI/session state
  - Pending: end-to-end verification against backend order payload expectations

- [~] **TASK-105**: Display discount on receipt
  - Receipt display implemented in POS
  - Pending: persist discount details in saved order record (backend verification)

- [x] **TASK-109**: Add logout reason tracking
  - Evidence: `src/stores/auth.ts` (`lastLogoutReason`, reason-driven logout)

- [x] **TASK-110**: Create cache clearing utility
  - Evidence: `src/stores/auth.ts` uses `clearCache` utility

- [x] **TASK-111**: Clear localStorage on user logout
  - Evidence: `src/stores/auth.ts` (`clearAuth` + cache clear path)

- [x] **TASK-112**: Clear session cookies on user logout
  - Evidence: `src/stores/auth.ts` (`clearSessionCookies`)

- [~] **TASK-113**: Preserve cache on session expiration
  - Logout reason path implemented
  - Pending: behavior confirmation in `clearCache` for SESSION_EXPIRED

- [x] **TASK-114**: Add logout reason to auth store
  - Evidence: `src/stores/auth.ts`

## Sprint: Critical Fixes & Storefront (Alignment - 2026-03-07)

- [x] **TASK-078**: Create Signup flow
  - Evidence: `src/router/index.ts` includes `/signup`

- [x] **TASK-093**: Create role-specific settings pages
  - Evidence: `src/views/Settings.vue` role-aware sections

- [x] **TASK-097**: Fix dropdown navigation links
  - Evidence: `src/layouts/DashboardLayout.vue` links `/profile` and `/settings`

- [x] **TASK-106**: Fix Bank Transfer icon
  - Evidence: `src/services/payment.ts`, `src/views/admin/settings/Payment.vue`, `src/views/cashier/POS.vue`

- [x] **TASK-107**: Fix Cash icon
  - Evidence: `src/services/payment.ts`, `src/views/admin/settings/Payment.vue`, `src/views/cashier/POS.vue`

- [~] **TASK-108**: Verify all payment method icons
  - Icon wiring is implemented
  - Pending: explicit cross-view verification (POS, storefront, admin settings)

## Backend Workstream Tracking (Alignment - 2026-03-07)

- [x] Add sample data seeding script with realistic fixtures
  - Evidence: `tenda-pos-backend/prisma/seed.ts`

- [x] Add centralized app configuration module
  - Evidence: `tenda-pos-backend/src/config/configuration.ts`

- [x] Extend products service for SKU reactivation and bulk import safeguards
  - Evidence: `tenda-pos-backend/src/products/products.service.ts`

- [x] Add storefront public endpoints and checkout services
  - Evidence: `tenda-pos-backend/src/storefront/storefront.controller.ts`, `.../storefront.service.ts`

- [x] Add business settings endpoints and logo/placeholder uploads
  - Evidence: `tenda-pos-backend/src/settings/settings.controller.ts`, `.../settings.service.ts`

## Cross-Sprint Alignment Updates (Checked against `memory-bank/docs/specs/sprints`)

### Sprint 3: Offline Sync System

- [x] **TASK-115**: Create `useSyncManager` composable
  - Evidence: `src/composables/useSyncManager` usage in `src/App.vue`, `src/stores/auth.ts`

- [~] **TASK-117**: Pull products/categories/settings on login
  - Partial evidence: sync trigger exists in auth flow (`syncAll()`)
  - Remaining: verify full dataset pull + IndexedDB write path coverage

- [~] **TASK-119**: Configurable/periodic sync interval
  - Partial evidence: periodic sync start/stop wiring in `src/App.vue`
  - Remaining: verify env-driven interval behavior end-to-end

- [ ] **Remaining Sprint 3 focus**: TASK-116, TASK-118, TASK-120..TASK-142

### Sprint 4: Inventory & Receipt Enhancements

- [~] **TASK-167**: Receipt customer details
  - Evidence: customer section rendered in POS receipt flow
  - Remaining: verify all expected fields and backend population consistency

- [~] **TASK-168**: Receipt fulfiller name
  - Evidence: "Served by" rendering path present in POS receipt template
  - Remaining: verify backend always supplies fulfiller metadata

- [~] **TASK-170**: Display TIN on receipt if available
  - Evidence: TIN line included in receipt customer section
  - Remaining: verify persisted TIN source across all order types

- [ ] **Remaining Sprint 4 focus**: TASK-143..TASK-166, TASK-169, TASK-171

### Sprint 5: Reports & Mobile Responsiveness

- [~] **TASK-182**: POS mobile improvements (partial)
  - Evidence: mobile-friendly controls and floating cart CTA in `src/views/cashier/POS.vue`
  - Remaining: full stacked/drawer cart behavior and device-level validation

- [ ] **Remaining Sprint 5 focus**: TASK-175..TASK-181, TASK-183..TASK-190

## Prioritized Remaining Work (Next Execution Queue)

- [ ] Finalize pending verification tasks: TASK-104, TASK-105, TASK-108, TASK-113
- [ ] Complete Sprint 2 signup/marketer flow gaps: TASK-080..TASK-086, TASK-082
- [ ] Close Sprint 3 foundational data layer: TASK-116, TASK-118, TASK-120..TASK-125
- [ ] Execute Sprint 4 schema-backed inventory/receipt tasks: TASK-143..TASK-171
- [ ] Complete Sprint 5 reporting + mobile hardening: TASK-175..TASK-190

## Git Commit Alignment (Frontend) - 2026-03-07

- [x] Placeholder image business setting and upload UX completed
  - Commits: `892609c`, `6fc5ce0`, `7c95063`
  - Tracks: Storefront & Business Settings Enhancements

- [x] Version/update UX hardening completed (non-blocking update action)
  - Commits: `abed007`, `0252c6b`
  - Tracks: Update UX Hardening

- [x] POS lightbox and product listing visibility polish completed
  - Commits: `161f98b`, `ba40139`
  - Tracks: POS UI Polish

- [x] Storefront payment options isolation completed (guest-safe payment config fetch)
  - Commit: `b7150a4`
  - Tracks: Sprint 1/2 payment/public-checkout reliability workstream

- [~] Network/sync foundation partially in place
  - Commit: `a1e969c`
  - Tracks: Sprint 3 (TASK-115, TASK-117, TASK-119 partial)
  - Remaining: full IndexedDB + conflict/retry verification tasks

- [~] Reports/mobile work partially in place
  - Commit: `5a7355e` (inventory reports route/view)
  - Tracks: Sprint 5 readiness (TASK-182 partial, reports expansion pending)

- [ ] Validate release-only commits should not affect task completion metrics
  - Commits: release/chore commits (`bd9d819`, `761794d`, `4c8812a`, etc.)
  - Action: keep excluded from feature completion counts
