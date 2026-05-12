# Tenda POS Context

## Current Context

## Active Work

- **Focus**: Sprint 26 marketer registration compliance + app shell simplification (April 18, 2026)
- **Status**: Implemented:
  - Completed Sprint 26 marketer registration form updates in admin and POS (`TIN`, `Address`, `VRN`) with payload/service wiring
  - Completed Sprint 26 app shell updates: full-width layout, true-left fixed/collapsible/scrollable sidebar, and role-aware clickable logos to dashboard
  - Completed full cleanup for offline sync/PWA: removed queued-order UX flows, removed offline/PWA runtime files, and retained direct online order flow only
  - Completed residue cleanup for offline/PWA semantics in shared utilities: removed offline request interception from API client and removed legacy offline wording in cache cleanup utility
  - Added frontend marketer service coverage for global marketer settings (`getSettings`, `updateSettings`)
  - Added admin marketer management controls for global commission settings (modal + form + save flow)
  - Added always-visible global commission summary card on marketer management screen
  - Added admin marketer detail page improvements (tabbed sections and query-tab persistence)
  - Stabilized marketer performance interactions and API path handling
- **Version**: Frontend v5.25.0, Backend v5.26.0 (confirmed from each project's `package.json`; use package.json as the version source of truth)
- **Current Sprint**: Sprint 22 - AWS S3 Private Bucket Migration (not started, tasks defined)
- **Next**: Await approval to begin Sprint 22 S3 migration frontend adaptation

- Phase 1 (Foundation) is complete
- Phase 2 (Core Features) is complete
- Phase 3 (Advanced Features - initial scope) is complete for TASK-026 to TASK-032
- **Dashboard layouts (Admin, Cashier, Shopper) are implemented**
- **User Management (Admin) is implemented and tested**
- **Product & Inventory Management is implemented and tested**
- **POS Interface for Cashiers is implemented with barcode scanner integration**
- **Categories API and management is implemented**
- **Order History & Management View (Admin/Cashier) is implemented**
- **Shopper Interface (Product browsing, cart, checkout) is implemented**
- **MFA Setup Interface is implemented**
- **PIN Authentication for cashiers is implemented**
- Backend API is fully implemented with authentication, users, products, categories, and orders
- Frontend is set up with Vue 3, Vite, Tailwind CSS, and PWA configuration
- Database schema is complete with Prisma (including new Category model)
- All dependencies are installed and configured
- Render deployment configured with separate backend and frontend services
- External Aiven PostgreSQL and Redis configured
- Docker multi-stage build with security hardening implemented
- **TypeScript strict mode enabled across all projects**
- **Shared package removed - types migrated to frontend/backend**
- **ESLint migrated to flat config (ESLint 9+) in backend**
- **Receipt generation is implemented (cashier print receipt flow)**
- **Offline order queue is implemented (IndexedDB + reconnect sync trigger)**
- **Sales Reports dashboard is implemented**
- **Customer registration interface is implemented**
- **Low stock alerts view is implemented**
- **Discount creation/management is implemented**
- **Dashboard layout refactored to responsive sidebar navigation with persistent collapse state and hover-expand UX**
- **Product image upload flow is implemented end-to-end in code (backend upload endpoint + frontend integration)**
- **Admin product list now shows product thumbnails with placeholder fallback**
- **POS product cards now show product images and open lightbox viewer from a dedicated view icon**
- **CORS fix applied for static image assets**
- **User profiles now support firstName (required), lastName (optional), and phone (optional)**
- **Setup flow now captures first admin firstName/lastName/phone and persists them**
- **Sole-admin safety rules now prevent self-role-change and self-delete when no other active admin exists**
- **Sample data admin tools added (status + clear sample data) and wired to Settings danger zone**
- **CI/CD workflow simplified to dev deployment with single-target build**
- **Docker multi-environment setup added (dev/local/prod variants)**
- **Bulk pricing sanitization fix to prevent undefined values in unit price calculations**
- **CSV import for products with field mapping and category products endpoint added**
- **Admin product list now supports product CSV export for offline editing workflows**
- **Bulk import field mapping now supports enriched product CSV metadata (VAT, markup, images, bulk prices, category IDs, dual stock quantities)**
- **Frontend product/service types are aligned with expanded VAT metadata and dual stock quantity support**
- **Receipt reprint/re-download from order history is implemented using shared receipt rendering utilities**
- **Frontend asset URL normalization repairs stored localhost image URLs against the configured API origin in production**
- **Admin product-list image rendering now normalizes asset URLs before binding in the UI**
- **Customer reactivation functionality with email activation added**
- **User session timeout handling added**
- **Cosofo Tanzania deployment workflow implemented with GitHub Actions**
- **Successful deployment to cosofo-server environment via SSH with automated Docker updates**
- **Fixed CI/CD deployment issues: image tag resolution and automated rollback functionality added**
- **Security Enhancement: Complete browser data cleanup on logout/session expiry** ✅ COMPLETED (April 14, 2026)
  - Removed selective cache preservation logic - ALL data is now cleared on logout
  - Enhanced localStorage/sessionStorage clearing with key iteration
  - Comprehensive cookie clearing with all path/domain/SameSite combinations
  - IndexedDB database deletion for offline data (products, orders, sync metadata)
  - Updated auth store for proper async cleanup handling
  - Verified with `npm run type-check`

## Current Focus

- **Production asset URL & PWA recovery hardening** ✅ COMPLETED
  - ✅ Shared frontend asset resolver now repairs localhost asset URLs against the active API origin
  - ✅ Admin product-list image rendering now passes through the shared asset resolver
  - ✅ Existing stale-asset/PWA reset flow remains the browser-side mitigation for precache 404s after deploy
  - ✅ Verified frontend changes with `npm run type-check`

- **Product CSV round-trip & inventory metadata** ✅ COMPLETED
  - ✅ Added admin product-list export action for downloadable CSV exports
  - ✅ Expanded bulk import mapping UI for enriched product metadata fields
  - ✅ Aligned frontend types with expanded VAT metadata and dual stock quantities
  - ✅ Verified frontend wiring with `npm run type-check`

- **AWS S3 Private Bucket Migration** 🔄 TASKS DEFINED
  - 📋 Sprint 22 created with 4 frontend tasks (S3-FE-01 to S3-FE-04) and 27 backend tasks
  - 🎯 Goal: Eliminate mixed content warnings and remove dependency on local/public filesystem image delivery
  - 🔐 Strategy: Private bucket with presigned URLs (1hr expiry); frontend handles URL refresh
  - 📦 Frontend tasks: image display with presigned URLs, URL refresh composable, logo handling, upload flow verification
  - ⏳ Status: Awaiting approval to proceed with implementation

- **Frontend task ledger reconciliation** ✅ COMPLETED
  - ✅ `package.json` version confirmed as `5.4.0`
  - ✅ `tasks.md` confirms currently documented frontend backlog items are completed through Sprint 14
  - ✅ `plan.md` and `context.md` should be treated as summary documents and kept aligned with `tasks.md`
- **Phase 3.5: Storefront & Marketer System** ✅ COMPLETED
  - ✅ Public storefront page (POS UI clone for shoppers)
  - ✅ Guest checkout with delivery options
  - ✅ Cart persistence with configurable expiry (7 days default)
  - ✅ Marketer application and approval system
  - ✅ Customer assignment management
  - ✅ Email notifications for orders (placeholder implemented)
  - ✅ Marketer checkout UI component
  - ✅ Enhanced login during checkout
  - ✅ Payment system simplified (CASH + BANK_TRANSFER only)
  - ✅ Bank details configuration and display
  - ✅ Performance optimizations (TASK-074)
  - ✅ Security audit and fixes (TASK-075)

## Blockers

- None

## Reconciliation Notes

- `package.json` is the canonical source of truth for project versions.
- Backend `package.json` version confirmed as `5.25.0`.
- Frontend `package.json` version confirmed as `5.24.1`.
- `tasks.md` is currently the most reliable source for frontend completion state; `context.md` and `plan.md` were reconciled on 2026-04-16 to mark login stability fixes complete.
- AWS S3 private-bucket image migration remains planned work (Sprint 22) and has not been marked complete in this reconciliation.

## Last Actions

- **Added Global Commission Settings UX in Admin Marketers** (April 16, 2026):
  - Added marketer service methods for global settings: `getSettings()` and `updateSettings()`
  - Added `Global Commission` header action in marketer management
  - Added global settings modal with approval mode, commission type, percentage, fixed amount, and optional cap
  - Added success/error/loading states for settings load/save
  - Added always-visible global settings summary card with live values (approval mode, type, percentage, fixed, cap)
  - Summary card auto-refreshes after settings save
  - Verified with diagnostics (`get_errors`) and no frontend errors

- **Completed Marketer Management Stabilization** (April 16, 2026):
  - Added and stabilized marketer performance view flow
  - Added admin marketer detail route/page integration with tab deep-linking
  - Updated active marketers list to show total orders
  - Improved marketer role flow alignment with backend endpoints

- **Implemented Marketer POS UI and Dashboard** (April 16, 2026):
  - Added `isMarketer` computed property to auth store (role === 'SHOPPER' && marketerStatus === 'APPROVED')
  - Added `dashboardPath` computed to auth store for role-aware redirect after login
  - Updated `getDashboardPathForRole` to accept marketerStatus and redirect approved marketers to `/marketer/dashboard`
  - Created `/marketer` routes: `dashboard`, `pos` (reuses cashier POS.vue), `orders`
  - Created `src/views/marketer/Dashboard.vue` with KPI cards (orders, revenue, customers, commission), quick actions, and recent orders table
  - Updated POS.vue dashboard link to use dynamic `authStore.dashboardPath` instead of hardcoded `/cashier/dashboard`
  - Updated DashboardLayout.vue sidebar navigation for marketers: Dashboard, POS Register, Orders, Shop
  - Updated role badge to show "Marketer" with amber styling for approved marketers
  - Updated "View POS" quick link to show for marketers and point to correct route
  - Verified `vue-tsc --noEmit` passes

- **Fixed Login Stability: IndexedDB, Logout Redirect, Sync Lock, Orders 500** (April 16, 2026):
  - **IndexedDB sync-metadata fix**: The `db` singleton in `useSyncManager.ts` was stale after `clearIndexedDB()` deleted the database on logout. Added `resetDBConnection()` export. Made `getDB()` defensive — checks all required stores exist after opening; if missing, bumps DB version to force `upgrade` callback and create them. `cache.ts` calls `resetDBConnection()` after `deleteDatabase()`.
  - **Logout redirect fix**: `logout()` was awaiting `clearAuth()` (heavy IndexedDB cleanup) before `router.push("/login")`, causing the page to freeze on the old screen. Fixed by clearing auth state synchronously, navigating immediately, then running IndexedDB cleanup in the background.
  - **Background sync lock fix**: `isSyncing.value` (module-level ref) got stuck at `true` when a previous `syncAll()` threw at the guard check (line 292) before entering the try/finally block. Added `{ force: true }` to the `syncAll()` call in `handleAuthResponse` to bypass the stale lock.
  - **Missing Prisma migration**: Sprint 21 added `commissionEarned` column to `Order` model and `MarketerCommission` model to the Prisma schema but no migration file was created. Created migration `20260416000000_add_commission_system` and applied it. Backend now serves `/api/v1/orders` without 500 error.
  - Verified `vue-tsc --noEmit` passes for all frontend changes.

- **Security Enhancement: Complete Browser Data Cleanup on Logout** (April 14, 2026):
  - Modified `src/utils/cache.ts` to remove selective preservation logic - now clears ALL data
  - Updated `clearAllCache()` to iterate through all localStorage/sessionStorage keys for complete removal
  - Added `clearAllCookies()` with comprehensive path/domain/SameSite/Secure/HttpOnly combinations
  - Added `clearIndexedDB()` async function to delete the entire `tendapos-offline` database
  - Updated `src/stores/auth.ts` `clearAuth()` function to be async and await all cleanup operations
  - Updated all call sites (initialize, logout, refreshTokenAction) to properly await `clearAuth()`
  - Added `LogoutReason.TOKEN_INVALID` to initialization failure path for consistency
  - Fixed logout redirect bug: added `await` to `router.push("/login")` to ensure navigation completes
  - Verified `npm run type-check` passes with no errors
  - This ensures no user data remains on shared/public computers after logout or session expiry

- **Fixed Marketer Activation Flow** (April 14, 2026):
  - Created `MarketerVerify.vue` page and `/marketer/verify` route for marketer-specific activation
  - Reverted `ActivateAccount.vue` to simple single-endpoint approach (backend now handles both token types)
  - Added `/users/activate` to auth interceptor's public endpoints list (request header exclusion + response 401 refresh exclusion)
  - Added `/marketer/verify-email`, `/marketer/set-password`, `/marketer/resend-verification` to public endpoints list
  - The auth interceptor no longer adds Authorization headers or triggers 401 logout loop for activation endpoints
  - Frontend type-check ✅

- **Completed Sprint 21: Commission System, Marketer Admin UI & Rename Cleanup** (April 14, 2026):
  - Created `src/services/marketers.ts` with TypeScript types (CommissionType enum, CommissionConfig, MarketerPerformance, MarketerOrder interfaces) and marketerService class
  - Updated MarketerSettings.vue with commission type selector (Percentage / Fixed / Percentage+Fixed), conditional percentage/fixed fields, and cap amount field
  - Added "Register Marketer" button and modal to MarketerManagement.vue with form (username, email, firstName, lastName, phone) and verification URL display
  - Added "Commission" button per marketer row with override modal (type selector, values, cap, reset-to-global)
  - Added "Performance" tab to MarketerManagement.vue with KPI cards (orders, revenue, commission, avg value, customers), commission config card, date range picker, and orders table
  - Added "Performance" and "Commission" action buttons to active marketers table
  - Renamed route `/admin/shoppers` → `/admin/marketers` in router
  - Updated sidebar path in DashboardLayout.vue
  - Updated all "Shoppers" labels to "Marketers" across admin pages (Shoppers.vue, Dashboard.vue, Customers.vue)
  - Verified `vue-tsc --noEmit` passes

- **Completed Sprint 20 (partial): CSV Dual-Pricing Field Alignment** (April 8, 2026):
  - Added `unitPrice` and `boxPrice` entries to BulkImport.vue `productFields` dropdown for CSV field mapping
  - Frontend already had `unitPrice`/`boxPrice` in Product/CreateProductDto types from Sprint 18
  - Verified `vue-tsc --noEmit` passes

- **Completed Sprint 18: Dual Pricing UI, Marketer System & Customer Management** (April 8, 2026):
  - Updated Product types to include unitPrice/boxPrice fields
  - Added dual pricing display in admin product list with colored badges
  - Updated inventory stats to show 4-card grid layout (Total, Unit, Box, Cost Basis)
  - Added unitPrice/boxPrice input fields in product form
  - Updated POS product cards to show both unit and box prices
  - Updated cart to resolve prices based on quantityType selection
  - Added price type badge (Unit/Box) in cart items
  - Created marketer verification landing page
  - Added customer list/detail views in admin panel
  - Verified all TypeScript builds pass

- **Completed Sprint 17: Expense Management Module** (April 8, 2026):
  - Created Budget Management page (`/admin/budgets`) with full CRUD, usage bars, threshold/over-budget indicators, and audit trail modal
  - Created Recurring Expense Templates page (`/admin/recurring-expenses`) with template list, create form, reminder summary, and generate-due action
  - Added pagination controls to expense list with page navigation
  - Added two-step delete confirmation on expense list
  - Added quick date presets (Today, This Week, This Month, Last Month) and Clear All to expense filters
  - Replaced alert() calls in ExpenseReports.vue with inline error messages
  - Wired routes for `/admin/budgets` and `/admin/recurring-expenses`
  - Added Budgets and Recurring sidebar navigation links for admin
  - Set up vitest testing infrastructure (vitest + @vue/test-utils + jsdom)
  - Wrote 18 passing unit tests for the expenses service layer
  - Verified `vue-tsc --noEmit` and `npm run build` pass clean

- **Released v5.9.1 documentation/version reconciliation** (March 20, 2026):
  - Updated frontend/backend package versions to `5.9.1`
  - Reconciled memory-bank task/context metadata to maintain package.json source-of-truth alignment
  - Preserved Sprint 16 completion and pending S3 migration status

- **Completed production stability follow-up for inventory/admin flows** (March 20, 2026):
  - Fixed stock-value fetch to resolve API base URL in production instead of relying on relative `/api` route fallback
  - Added IndexedDB schema version bump (`v3`) to guarantee `sync-metadata` store exists during login sync bootstrap
  - Fixed favicon 404 by switching to existing PNG app icon path
  - Cleaned admin/storefront lint findings (label associations, explicit catch-block handling, alt/globalThis updates)

- **Hardened production asset URL handling and confirmed PWA stale-asset recovery path** (March 11, 2026):
  - Updated the shared frontend asset resolver to repair stored localhost image URLs against the configured API origin
  - Updated the admin product list to normalize image URLs before binding thumbnails
  - Confirmed the existing PWA/app-update reset flow remains the mitigation path for stale precache asset 404s after deploy
  - Verified frontend changes with `npm run type-check`

- **Completed product CSV round-trip admin UX and reconciled versions to 5.4.0** (March 11, 2026):
  - Added product-list CSV export action using the current product filters
  - Expanded bulk import mapping UI to support enriched CSV metadata fields
  - Updated frontend product/service types for expanded VAT metadata and dual stock quantities
  - Verified frontend changes with `npm run type-check`

- **Fixed POS custom-price receipt regression and completed historical price/cost snapshot hardening** (March 10, 2026):
  - POS checkout sends each line item's effective `unitPrice` to the backend during order creation
  - Temporary cashier price overrides persist through checkout and display correctly on the receipt
  - POS cart pricing sync preserves `customPrice` when quantity or bulk-tier recalculation runs
  - Backend now persists immutable `unitCostSnapshot` and `catalogPriceSnapshot` per order item
  - Historical order stats/profitability no longer depend on mutable current product pricing after inventory edits

- **Hardened app update reset flow for non-technical users** (March 10, 2026):
  - Centralized frontend app-update reset handling in a shared composable so update badge and PWA prompt use one code path
  - Forced app updates now log out with `APP_UPDATE`, clear browser cache storage, and redirect to `/login?appUpdated=1`
  - Added short-lived reset markers to suppress repeated update prompts during the first boot after reload
  - Frontend nginx cache policy now serves `index.html`, `manifest.webmanifest`, and service-worker entry files with no-cache while keeping hashed assets immutable

- **Completed Phase 3.5: Storefront & Marketer System** (February 28, 2026):
  - Implemented public storefront page with product browsing, search, and cart
  - Added guest checkout modal with delivery options (pickup/delivery)
  - Implemented cart persistence with localStorage (7-day expiry)
  - Created marketer application system with admin approval workflow
  - Added marketer checkout UI component for shopping on behalf of customers
  - Implemented customer assignment management
  - Added email notification placeholders for order events
  - Created marketer settings page and management UI
  - Integrated business settings into storefront
- **Payment System Overhaul**:
  - Removed payment gateway integrations (Card, Mobile Money, Cryptocurrency)
  - Simplified to CASH and BANK_TRANSFER only
  - Added admin bank details configuration (Bank Name, Account Name, Account Number, SWIFT, Routing, Additional Info)
  - Implemented bank details display in POS checkout modal
  - Added bank details display in guest checkout modal
  - Added bank details display in marketer checkout modal
  - Updated payment service with BankDetails interface and helper methods
- **Performance Optimizations (TASK-074)**:
  - Implemented frontend caching (payment settings, cart, business settings)
  - Added code splitting and lazy loading for routes and components
  - Optimized API with pagination on all list endpoints
  - Added image lazy loading in product grids
  - Improved database queries with Prisma indexing
- **Security Enhancements (TASK-075)**:
  - Implemented rate limiting (100 req/min on storefront endpoints)
  - Added comprehensive input validation with class-validator on all DTOs
  - Enhanced authentication with JWT and refresh tokens
  - Implemented role-based access control (RBAC)
  - Added SQL injection prevention with Prisma ORM
  - Implemented data protection and scoped access
- **Production Fixes**:
  - Installed @headlessui/vue dependency for modal components
  - Created apiService.ts compatibility export
  - Fixed all PaymentMethod.CARD references to BANK_TRANSFER
  - Updated canCompletePayment logic for bank transfers
  - Resolved TypeScript errors in payment system
- **Documentation Updates**:
  - Created comprehensive implementation summary (storefront-final-implementation.md)
  - Updated changelog with v1.8.0 release notes
  - Documented all API endpoints and features
  - Added testing recommendations and deployment checklist
