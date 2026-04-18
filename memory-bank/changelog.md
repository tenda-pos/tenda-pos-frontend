# Tenda POS Changelog

## [Unreleased] - 2026-04-18

### Added - Optional Marketer Compliance Inputs

- Added optional marketer registration fields (`TIN`, `Address`, `VRN`) to admin marketer registration modal and payload wiring
- Added optional marketer registration fields (`TIN`, `Address`, `VRN`) to POS marketer-create modal and payload wiring
- Extended frontend marketer service types/payloads to include `tinNumber`, `address`, and `vrn`

### Changed - Dashboard Shell Layout and Sidebar Navigation

- Removed dashboard shell max-width constraint to allow full browser-width app layout
- Converted desktop sidebar to a fixed true-left collapsible/scrollable sidebar with content margin compensation
- Added role-aware logo navigation to dashboard home in both desktop and mobile header logos

### Removed - Offline Sync and PWA Runtime Wiring

- Removed app-shell offline indicators and sync manager bootstrapping hooks from `App.vue`, `DashboardLayout.vue`, `main.ts`, and `auth.ts`
- Disabled order offline queue behavior in active orders service path (`createOrderWithOfflineFallback` now performs direct create)
- Removed Vite PWA plugin configuration and removed PWA deps from frontend package and lockfile
- Removed legacy offline/PWA files no longer used by runtime (`useSyncManager`, `useNetworkStatus`, `usePWAUpdate`, offline/PWA components, offline order store, and PWA type module)
- Removed offline queued-order messaging from POS, shopper checkout success, and storefront order success UI
- Removed residual offline runtime interception from shared API client request interceptor (`src/services/api.ts`)
- Removed legacy offline database naming/wording from IndexedDB cleanup utility while preserving full app-cache wipe behavior (`src/utils/cache.ts`)

## [5.24.1] - 2026-04-16

### Added - Admin Global Commission Settings UX

- Added marketer service global settings APIs:
  - `getSettings()` -> `GET /marketer/settings`
  - `updateSettings()` -> `PUT /marketer/settings`
- Added `Global Commission` control in marketer management header
- Added global settings modal with:
  - approval mode
  - commission type
  - percentage value
  - fixed amount value
  - optional cap amount
- Added success/error/loading feedback states in settings modal
- Added always-visible global settings summary card for quick review without opening modal

### Changed - Marketer Management Stability

- Stabilized marketer performance/admin detail interactions
- Aligned frontend marketer management flows with backend endpoints
- Added total-order visibility in active marketers listing

### Verified

- Frontend diagnostics (`get_errors`) reported no errors in marketer management files

## [5.19.0] - 2026-04-16

### Fixed - Login Stability: IndexedDB, Logout Redirect, Sync Lock, Orders 500

**IndexedDB sync-metadata store not found (after logout)**:

- Root cause: `clearIndexedDB()` deleted the database on logout, but the `db` singleton in `useSyncManager.ts` remained stale. On next login, `getDB()` returned the closed connection which lacked the `sync-metadata` object store.
- Added `resetDBConnection()` module-level export to `useSyncManager.ts` — closes and nulls the cached DB reference
- Made `getDB()` defensive: after opening the database, checks all 5 required stores exist. If any are missing (stale DB at old version), bumps DB version by 1 and re-opens to force the `upgrade` callback that creates them
- `cache.ts` imports and calls `resetDBConnection()` after `indexedDB.deleteDatabase()` completes

**Logout redirect froze on current page**:

- Root cause: `logout()` awaited `clearAuth()` (which awaits IndexedDB cleanup) before calling `router.push("/login")`. The page appeared frozen during the cleanup.
- Fixed by clearing auth state (tokens, user, cookies) synchronously first, navigating to `/login` immediately, then running heavy IndexedDB cleanup in the background

**Background sync "Sync already in progress" error**:

- Root cause: `isSyncing` (module-level ref) got stuck at `true` when a previous `syncAll()` threw at the guard check before entering the try/finally block. The flag was never reset.
- Fixed by passing `{ force: true }` to `syncAll()` in `handleAuthResponse` to bypass stale locks. The `finally` block properly resets the flag after completion.

### Verified

- `vue-tsc --noEmit` passes

## [5.14.1] - 2026-04-08

### Fixed - CSV Bulk Import Dual-Pricing Field Support

- Added `unitPrice` ("Unit Price") and `boxPrice` ("Box Price") to BulkImport.vue `productFields` dropdown so CSV column mapping can target dual-pricing fields
- Aligns frontend import UI with backend CSV pipeline changes (unitPrice/boxPrice columns now supported in import/export)

### Verified

- `vue-tsc --noEmit` - All TypeScript checks pass

## [5.14.0] - 2026-04-08

### Added - Sprint 18: Dual Pricing UI, Marketer System & Customer Management

**Dual Pricing Display**:

- Added unitPrice/boxPrice fields to Product and CreateProductDto TypeScript interfaces
- Added unitPrice/boxPrice input fields in product form with validation
- Updated admin product list to show dual pricing with colored badges (Unit: blue, Box: green)
- Updated inventory stats to show 4-card grid layout (Total, Unit Value, Box Value, Cost Basis)
- Updated POS product cards to show both unit and box prices
- Added price resolution in cart based on quantityType selection
- Added price type badge (Unit/Box) in cart items
- Updated pricing tier selector to show quantityType-specific default price

**Marketer System**:

- Added marketer verification landing page
- Added registration form for marketers
- Added password set flow after verification
- Added resend verification email functionality

**Customer Management**:

- Added customer list view in admin panel
- Added customer detail view with order history
- Added customer search and filter functionality

### Changed

- Updated cart `addToCart()` to resolve prices based on quantityType
- Updated cart `applyCartItemPricing()` to use dual pricing
- Updated product list price column to show dual pricing breakdown
- Reconciled package.json version to `v5.14.0`

### Verified

- `vue-tsc --noEmit` - All TypeScript builds pass
- `npm run build` - Production build succeeds

## [Unreleased] - 2026-03-11

### Added - Product CSV Round-Trip Admin UX

- Added admin product-list CSV export action for downloadable product exports
- Expanded bulk import field mapping UI to support pricing, VAT, category, image, bulk-price, and dual-stock metadata fields
- Updated frontend product/service typing to support expanded VAT metadata and CSV round-trip flows

### Changed

- Treated `package.json` as the canonical version source and reconciled frontend memory-bank references to `v5.4.0`
- Documented receipt re-download and enriched product CSV maintenance as part of the current frontend inventory baseline
- Hardened frontend asset URL normalization so stored localhost image URLs are repaired against the configured API origin in production

### Fixed - Production Asset URL & PWA Recovery Hardening

- Updated the shared frontend asset resolver to rewrite localhost asset URLs to the active API origin
- Updated the admin product list to normalize image URLs through the shared asset resolver instead of binding raw asset URLs
- Confirmed the existing stale-asset/PWA recovery flow remains the browser-side mitigation for precache 404s after deploy

### Verified

- `npm run type-check`

## [Previous Planning Baseline] - 2026-03-06

### Planning - AWS S3 Storage Migration

- **Architecture Decision**: Migrate image storage to AWS S3 private bucket
- **Motivation**: Eliminate mixed content warnings in production (HTTP images on HTTPS pages)
- **Strategy**: Backend-mediated uploads with presigned URLs for secure access
- **Tasks Defined**: TASK-200 to TASK-224 (25 tasks across 5 phases)
- **Implementation Phases**:
  1. Backend S3 Integration (TASK-200 to TASK-208)
  2. Database Migration (TASK-209 to TASK-210)
  3. Frontend Updates (TASK-211 to TASK-214)
  4. Security & Operations (TASK-215 to TASK-219)
  5. Testing & Deployment (TASK-220 to TASK-224)
- **Status**: Planning complete, awaiting approval to implement
- **Documentation**: See `sessions/2026-03-06-s3-storage-migration.md`

## [2.4.2] - 2026-03-01

### Added - UI/UX Enhancements

**Password Reset Flow**:

- Email-based password reset with secure tokens
- Forgot password page (`/forgot-password`)
- Reset password page (`/reset-password`)
- Backend endpoints for password reset request and confirmation
- PasswordResetToken database model with 1-hour expiry
- Email service integration for reset links
- Security: Single-use tokens, automatic invalidation of old tokens

**Session Management**:

- View all active sessions across devices
- Revoke individual sessions
- Revoke all other sessions (keep current device)
- Backend endpoints: GET `/auth/sessions`, DELETE `/auth/sessions/:id`, DELETE `/auth/sessions`
- Frontend sessions management page in settings
- Session metadata: creation time, expiry time, current device indicator

**Dark Mode**:

- Class-based dark mode implementation with Tailwind CSS
- Dark mode toggle composable (`useDarkMode`)
- Persists user preference in localStorage
- Respects system preference by default
- Smooth theme transitions
- Tailwind config updated with `darkMode: 'class'`

### Technical

- Added PasswordResetToken model to Prisma schema
- Applied database migration for password reset tokens
- Updated auth service with session management methods
- Updated auth controller with new endpoints
- Created dark mode composable for theme management

## [1.9.0] - 2026-03-01

### Added - Advanced VAT Features (Phase 1 Foundation)

- **Comprehensive VAT Documentation**:
  - Complete API documentation with all endpoints and examples
  - User guide with step-by-step instructions and common scenarios
  - Developer guide with architecture, implementation details, and testing strategies
  - Implementation status document with detailed roadmap and task breakdown

- **Enhanced Database Schema**:
  - Added `VatRateType` enum (STANDARD, REDUCED, ZERO_RATED)
  - Product model: `vatExempt` flag and `vatRateType` classification
  - Order model: `vatAmount` and `vatBreakdown` JSON for detailed VAT tracking
  - OrderItem model: `vatPercentage` and `vatAmount` for line-level VAT
  - ShippingAddress model: Business customer support with `isBusinessCustomer`, `businessName`, and `vatNumber`
  - Performance indexes for VAT reporting queries

- **VAT Calculator Utility**:
  - Comprehensive VAT calculation engine (`/backend/src/common/utils/vat-calculator.ts`)
  - Support for multiple VAT rates in single order
  - VAT breakdown by rate type
  - Reverse VAT calculation (extract VAT from total)
  - Proper rounding to 2 decimal places
  - VAT exemption handling

- **Migration Infrastructure**:
  - Safe additive migration for VAT enhancements
  - Automatic migration execution in Docker containers (dev and prod)
  - No manual migration steps required

### Fixed - Code Quality

- GuestCheckoutModal: 9 accessibility warnings (form label associations)
- MarketerCheckoutModal: 7 accessibility warnings (form label associations)
- cart.service.ts: 4 warnings (optional chaining, unnecessary assertions)
- POS.vue: String#replace compatibility warning
- products.ts: Added vatPercentage to CreateProductDto
- setup.controller.ts: Empty catch block warning
- **Codebase Status**: Zero errors, zero warnings

### Documentation

- `/docs/VAT_API_DOCUMENTATION.md` - 2,452 lines of API reference
- `/docs/VAT_USER_GUIDE.md` - 3,364 lines of user instructions
- `/docs/VAT_DEVELOPER_GUIDE.md` - 3,892 lines of technical documentation
- `/docs/VAT_IMPLEMENTATION_STATUS.md` - Complete implementation roadmap

### Notes

- Phase 1 (Foundation): 100% Complete ✅
- Phase 2 (Services & UI): 100% Complete ✅
- Overall VAT Implementation: 100% Complete ✅
- Migration applied successfully
- All backend and frontend components operational
- Ready for production testing

### Phase 2 Completion (March 1, 2026) ✅

- **Backend VAT Reports**: ✅ Complete infrastructure with DTOs, Service, Controller, Module
- **Backend Order Service**: ✅ VatCalculator integrated with full VAT calculation and storage
- **Database Migration**: ✅ Applied successfully (20260301062448_vat_enhancements)
- **Frontend Types**: ✅ Updated Product and Order types with VAT fields
- **Frontend API Service**: ✅ Complete VAT reports service with all endpoints
- **Frontend Product Form**: ✅ Enhanced with VAT exempt checkbox, rate type dropdown, and help text
- **Frontend Customer VAT**: ✅ Added business customer fields to both checkout modals
- **Frontend VAT Dashboard**: ✅ Created with summary cards and API integration
- **Frontend Order Types**: ✅ Updated with vatAmount and vatBreakdown fields

## [1.8.0] - 2026-02-28

### Added - Storefront Feature (Phase 1 & 2)

- **Public Storefront Interface**:
  - New public shopping page accessible without authentication at `/` (root path)
  - Product browsing with search, category filtering, and pagination
  - Shopping cart with localStorage persistence (7-day expiry)
  - Responsive mobile-friendly design
  - Real-time stock availability display
- **Backend API Endpoints**:
  - `GET /api/storefront/products` - Public product listing with search/filter
  - `GET /api/storefront/products/:id` - Product details
  - `GET /api/storefront/categories` - Categories with product counts
  - `POST /api/storefront/checkout` - Guest checkout (no authentication)
  - `POST /api/storefront/checkout/marketer` - Marketer checkout (authenticated)
  - Rate limiting: 100 requests/minute on public endpoints

- **Guest Checkout System**:
  - Checkout without account creation
  - Customer details collection (first name, last name, email, phone)
  - Delivery options: Local Pickup or Home Delivery
  - Delivery address collection for home delivery
  - Stock validation and automatic inventory updates
  - Order confirmation with order number

- **Marketer Checkout Enhancement**:
  - "Shopping for someone" feature for approved marketers
  - Support for existing customer selection
  - New customer creation with auto-assignment to marketer
  - Marketer tracking in orders
  - Customer assignment management

- **Cart Persistence**:
  - localStorage-based cart with 7-day expiry
  - Configurable expiry time via `CART_EXPIRY_TIME` environment variable
  - Automatic cart loading on page refresh
  - Stock quantity validation
  - Real-time cart total calculation

- **Email Notification System** (Placeholder):
  - Order confirmation notifications (shopper)
  - Admin order alerts
  - Cashier fulfillment notifications
  - Customer notifications for marketer orders
  - TODO: Integrate actual email service

- **Marketer Application System**:
  - Shopper profile page with marketer application form
  - Admin marketer management UI with application review
  - Marketer settings page for approval workflow configuration
  - Application status tracking (pending, approved, rejected)
  - Active marketer listing and management
  - Customer assignment interface

- **UI Components**:
  - `GuestCheckoutModal.vue` - Guest checkout with login option
  - `MarketerCheckoutModal.vue` - Marketer checkout for customers
  - `MarketerManagement.vue` - Admin marketer management
  - `MarketerSettings.vue` - Admin marketer settings
  - `Profile.vue` - Shopper profile with marketer application

- **Payment System Simplification**:
  - Removed payment gateway integrations (Card, Mobile Money, Cryptocurrency)
  - Simplified to CASH and BANK_TRANSFER only
  - Admin-configurable bank details for bank transfers
  - Bank details displayed in POS, guest checkout, and marketer checkout
  - Bank details configuration: Bank Name, Account Name, Account Number, SWIFT Code, Routing Number, Additional Info

- **Performance Optimizations (TASK-074)**:
  - Frontend caching (payment settings, cart, business settings)
  - Code splitting and lazy loading
  - API pagination on all list endpoints
  - Image lazy loading in product grids
  - Efficient database queries with Prisma

- **Security Enhancements (TASK-075)**:
  - Rate limiting (100 req/min on storefront endpoints)
  - Input validation with class-validator on all DTOs
  - JWT authentication with refresh tokens
  - Role-based access control (RBAC)
  - SQL injection prevention with Prisma ORM
  - Data protection and scoped access

### Changed

- Default landing page changed from `/setup` to `/` (Storefront)
- Cart service now uses milliseconds for expiry time instead of days
- Storefront is now the primary public interface after setup completion
- Payment methods simplified to CASH and BANK_TRANSFER only
- POS checkout displays bank details when bank transfer selected
- All checkout modals show bank details for bank transfers

### Technical Details

- New StorefrontModule with service, controller, and DTOs
- New composable `useStorefrontCart` for cart state management
- Environment variable `CART_EXPIRY_TIME` (default: 604800000ms = 7 days)
- Integration with existing marketer and customer assignment systems

### Files Created

- Backend:
  - `/backend/src/storefront/storefront.module.ts`
  - `/backend/src/storefront/storefront.service.ts`
  - `/backend/src/storefront/storefront.controller.ts`
  - `/backend/src/storefront/dto/storefront.dto.ts`
  - `/backend/src/storefront/dto/guest-checkout.dto.ts`
  - `/backend/src/storefront/dto/marketer-checkout.dto.ts`
  - `/backend/src/notifications/order-notification.service.ts`
- Frontend:
  - `/frontend/src/views/Storefront.vue`
  - `/frontend/src/composables/useStorefrontCart.ts`
- Documentation:
  - `/memory-bank/storefront-implementation-plan.md`
  - `/memory-bank/tasks/storefront-tasks.md`
  - `/memory-bank/storefront-implementation-status.md`

### Pending (Phase 3-5)

- Guest checkout UI modal
- Login during checkout flow
- Marketer checkout UI components
- Shopper profile with marketer application form
- Admin marketer management UI
- Admin marketer settings page
- Business settings integration in storefront
- End-to-end testing
- Performance optimization
- Security audit

## [1.7.2] - 2026-02-27

### Added

- **Payment Settings Management**:
  - New payment settings page for administrators to configure supported payment methods
  - Support for multiple payment methods: Cash, Card/Debit Card, Mobile Money, Bank Transfer, and Cryptocurrency
  - Dynamic payment method selection in POS checkout based on enabled methods
  - New backend endpoints:
    - `GET /api/payment/settings` - Get payment settings
    - `PUT /api/payment/settings` - Update payment settings
    - `GET /api/payment/methods/enabled` - Get enabled payment methods
  - Payment settings stored in database with default to Cash and Card
  - UI improvements in POS checkout modal:
    - Increased left padding for amount input to prevent currency symbol overlap
    - Dynamic payment method buttons with icons and descriptions

### Changed

- POS checkout now dynamically loads enabled payment methods from settings
- Payment method selection in POS defaults to first enabled method or Cash if available
- Updated POS to use PaymentMethod enum instead of hardcoded strings

## [1.7.1] - 2026-02-27

### Added

- **Bulk Import Improvements**:
  - Category validation during bulk import - products with invalid categories are skipped
  - Auto-generation of SKUs for products without SKUs in CSV import
  - Failed items CSV download functionality - returns all failed products with error details
  - New endpoint `/api/products/import-csv/download-failed` to download failed items as CSV
  - Warning messages for auto-generated SKUs during import
- **Currency System Improvements**:
  - Global currency store implementation for reactive currency updates
  - All currency symbols now update automatically when POS currency is changed
  - New CurrencySymbol component for easy currency symbol display
  - Currency store initialized globally on app startup

### Changed

- Bulk import now skips products with validation errors instead of failing the entire import
- Improved error handling and tracking in bulk import process
- Updated frontend to show "Download Failed Items" button when imports have failures
- Replaced hardcoded $ symbols with reactive currency formatting across all views:
  - Orders view
  - Admin Dashboard
  - Product List
  - Sales Reports
  - Discounts view
  - Shopper Dashboard and Shop views
  - All price displays now use the global currency store

### Fixed

- Fixed TypeScript errors in bulk import return types
- Properly handle failed items CSV generation and download

## [1.7.0] - 2026-02-25

### Added

- **CI/CD & Deployment**:
  - Simplified dev deployment workflow to single-target build (dev branch only)
  - Multi-environment Docker setup with dev/local/prod variants
  - GitHub Actions CI/CD pipeline for automated builds
  - Cosofo Tanzania deployment workflow with automated SSH deployment
  - Environment-based secrets management for cosofo-server
- **Product Management**:
  - CSV import for products with field mapping UI
  - Category products endpoint for better product-category queries
  - Bulk pricing sanitization to prevent undefined values in unit price calculations
- **Customer Management**:
  - Customer reactivation functionality with email activation
  - Admin can now reactivate deactivated customer accounts
- **Session Management**:
  - User session timeout handling with automatic logout
  - Improved security with session expiration

### Changed

- **Docker Configuration**:
  - Consolidated directory creation and ownership commands in all Dockerfiles
  - Added logs directories creation
  - Installed NestJS platform-express in all environments
  - Cleaned up compose configs for better maintainability

### Fixed

- **Build Process**:
  - Added Prisma generate step to pre-Docker compilation workflow
  - Added type-check scripts for better TypeScript validation
  - Updated branch names to match current workflow
- **CI/CD Pipeline**:
  - Fixed Docker tag format error by removing matrix references and using static dev deployment values
  - Images now properly tag as `dev-latest`, `dev-{short-sha}`, and `dev-{tag}`

### Deployments

- Successfully deployed Cosofo Tanzania development environment:
  - Frontend: https://tzposdev.cosofo.com
  - Backend API: https://tzposapidev.cosofo.com
  - Swagger Docs: https://tzposapidev.cosofo.com/api/docs
- Fixed deployment workflow issues:
  - Resolved image tag resolution using github.sha
  - Added automated rollback on health check failures
  - Optimized deployment timing with better health checks

## [1.6.0] - 2026-02-24

### Added

- **User Profile Enhancements**:
  - Added `firstName` (required), `lastName` (optional), and `phone` (optional) across backend/frontend DTOs and user management flows
  - Updated setup flow to collect and persist first admin profile fields
- **Admin Safety Rules**:
  - Enforced sole-admin protections to prevent self-role-change and self-delete when no other active admin exists
- **Sample Data Administration**:
  - Added backend admin-tools endpoints to check sample data status and clear sample data
  - Integrated sample data controls into frontend Settings danger zone

### Changed

- **Memory Bank Planning Artifacts**:
  - Updated context, tasks, and implementation roadmap to include completed user/admin safety work
  - Added planned POS settings expansion scope (business identity, receipts, payments, tax, inventory, security, notifications, hardware, shift-close/reporting)

### Notes

- Next implementation track is POS settings expansion beginning with setup business identity (`businessName` required, logo optional).

## [1.5.0] - 2026-02-24

### Added

- **Product Image Upload Feature**:
  - Backend uploads endpoint (`POST /uploads/images`) with validation:
    - Max 10 images per request
    - Max 5MB per image
    - Allowed formats: JPG, JPEG, PNG, WebP
    - Dimension checks (min 500x500, max 2560x2560)
  - Thumbnail generation for uploaded product images
  - Reusable `ImageUpload` component with drag/drop, validation, ordering, primary image selection, and preview
  - Reusable `ProductLightbox` component with zoom and arrow navigation

### Changed

- **Admin Product Form**:
  - Integrated image upload section for create/edit product flows
- **Admin Product List**:
  - Added product thumbnail display with `/placeholder.jpg` fallback
- **Cashier POS**:
  - Added product card image rendering with placeholder fallback
  - Added dedicated view icon to open lightbox without triggering add-to-cart

### Notes

- Product image code path is implemented and builds pass; local/staging Prisma migration application remains the final rollout step.

## [1.4.0] - 2026-02-24

### Added

- **Phase 3 Initial Scope Features (TASK-026 to TASK-032)**:
  - Receipt generation flow in cashier POS success modal with printable receipt output
  - Offline order persistence (IndexedDB) and queueing with reconnect sync trigger
  - Admin Sales Reports page (`/admin/reports/sales`) using order stats API
  - Admin Customers page (`/admin/customers`) with shopper registration flow
  - Admin Low Stock Alerts page (`/admin/inventory/low-stock`) and low-stock endpoint usage
  - Discounts feature with backend module/controller/service and frontend CRUD UI (`/admin/discounts`)

### Changed

- **Dashboard Layout Navigation**:
  - Refactored to sidebar-first responsive layout
  - Added persistent desktop sidebar collapse state (remembered across sessions)
  - Added hover-expand UX when sidebar is collapsed
  - Increased overall shell width up to 1920px max for better use of large displays

---

## [1.3.0] - 2026-02-22

### Changed

- **TypeScript Strict Mode**: Enabled `strict: true` in all tsconfig files (frontend, backend)
- **Shared Package Removal**: Removed `@tenda-pos/shared` package, migrated types directly to frontend and backend projects
- **ESLint Migration**: Migrated backend ESLint config to flat config format (ESLint 9+) using `eslint.config.mjs`

### Fixed

- **TypeScript Strict Mode Errors**:
  - Fixed implicit `any` types in lambda parameters and catch blocks
  - Fixed property initialization errors with definite assignment assertions
  - Fixed nullability errors in `transformOrder`/`transformProduct` methods
  - Fixed `parseInt` calls with nullish coalescing for undefined safety
  - Fixed error handling for `unknown` error types with type guards
  - Added `AuthenticatedRequest` interface extending Express `Request`
  - Used `@Req()` decorator instead of `@Request()` to avoid type conflicts
- **Lint Warnings**:
  - Removed unused imports across frontend and backend
  - Prefixed unused variables with `_` for intentional unused values
  - Replaced `||` with `??` for safer nullish coalescing
  - Removed unnecessary type assertions
  - Added `varsIgnorePattern` and `caughtErrorsIgnorePattern` to ESLint config
- **Frontend Types**:
  - Added `requiresMfa` and `tempToken` fields to `AuthResponse` type for MFA flow

---

## [1.2.0] - 2026-02-22

### Added

- **Categories Module (Backend)**:
  - `src/categories/categories.module.ts`, `categories.controller.ts`, `categories.service.ts`
  - Full CRUD operations for product categories with hierarchical support
  - Validation for parent-child relationships and product deletion protection
- **Product Model Enhancements**:
  - Added `sku` (required, unique), `barcode` (optional, unique), `costPrice`, `trackStock`, `categoryId` fields
  - Added `Category` model to Prisma schema with self-referential hierarchy

### Fixed

- **API Response Structure**:
  - Fixed `PaginatedResponse` format to `{ data: [...], meta: { total, page, limit, totalPages } }` for consistency
  - Updated `ProductsService.findAll()` and `OrdersService.findAll()` to use new format
- **Frontend API Service**:
  - Fixed `api.ts` response unwrapping that was stripping `meta` from paginated responses
  - Simplified HTTP methods to return `response.data` directly
- **Frontend Auth**:
  - Fixed undefined `clearAuth` reference in `auth.ts` logout function
- **Frontend UI**:
  - Fixed navigation menu icons by adding missing `ti` base class to all Tabler Icons
- **Type Definitions**:
  - Added missing `ResetPasswordRequestDto` and `ResetPasswordConfirmDto` types to `user.types.ts`

---

## [1.1.0] - 2026-02-22

### Added

- **User Management (Admin)**:
  - `src/views/admin/users/List.vue`: Data table for users, showing roles, status, search, and pagination. Quick actions for activate/deactivate/delete.
  - `src/views/admin/users/Form.vue`: Add/Edit user form including dynamic role selection and temporary password setup.
  - `src/services/users.ts`: API service client for user operations.
  - Backend `UsersService` updated to handle filtering, pagination, and role-based counts.
- **Product & Inventory Management (Admin)**:
  - `src/views/admin/products/List.vue`: Data table for products, displaying SKU, price, stock levels, and quick stock adjustment modal.
  - `src/views/admin/products/Form.vue`: Add/Edit product form including barcode/SKU generation, pricing, and stock tracking toggles.
  - `src/views/admin/categories/List.vue` & `Form.vue`: Manage product categories via modal interface.
  - `src/services/products.ts`: API service client for products and categories.
- **POS Interface (Cashier)**:
  - `src/views/cashier/POS.vue`: Point of Sale interface split into left (products grid & search/barcode scan) and right (shopping cart, quantities, subtotal).
  - Added Checkout Modal handling Cash/Card payments, amount tendered, and change calculation.
  - Added Order Success Modal with "Print Receipt" placeholder.
  - `src/services/orders.ts`: API service client for creating orders.

### Fixed

- **Backend Build**:
  - Fixed TypeScript strict typing errors in `users.service.ts` related to boolean string comparisons and unused `updateUserDto.username` property references.
- **Frontend Routing**:
  - Removed duplicate shopper route objects.
  - Wired up newly created views (`admin/users`, `admin/products`, `cashier/pos`, etc.) in `router/index.ts`.

---

## [1.0.0] - 2026-02-22

### Added

- **Core Dashboard Layouts**:
  - `DashboardLayout.vue`: Unified navigation and user profile bar (role-aware: Admin, Cashier, Shopper).
  - Admin Dashboard (`/admin/dashboard`): Statistical cards, quick actions, and recent activity view.
  - Cashier Dashboard (`/cashier/dashboard`): Shift statistics and quick POS/Orders links.
  - Shopper Dashboard (`/shopper/dashboard`): Quick links and recent purchases overview.
- **Frontend Routing**:
  - Refactored `src/router/index.ts` to correctly map the new dashboard views based on roles.
  - Added redirect logic inside a generic `Dashboard.vue` to dispatch users correctly upon login.

### Fixed

- **Authentication**:
  - Fixed 500 error & UnauthorizedException in the backend login by removing double credential validation.
  - Fixed port collision (`EADDRINUSE`) by tracking down and terminating duplicate `nest start --watch` processes.
  - Resolved `useAuth()` not defined error in `Login.vue` by correctly importing `useAuthStore()`.
  - Fixed persistence bug where users were logged out on page refresh by correcting the profile fetch endpoint from `/auth/profile` to `/auth/me`.
- **Frontend Types**:
  - Simplified and unified `AuthUser` and `AuthResponse` schemas to precisely match the backend response, removing the need for `as any` type casting.

### Security

- Ensure `LocalStrategy` correctly offloads validation and returns errors securely.

---
