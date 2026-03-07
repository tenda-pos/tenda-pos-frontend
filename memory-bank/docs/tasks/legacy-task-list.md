# Tenda POS Task List

## Current Sprint (Phase 2 - Core Features) ✅ Complete

### High Priority

#### Database Setup
- [x] **TASK-001**: Install and configure PostgreSQL
- [x] **TASK-002**: Create tendapos database
- [x] **TASK-003**: Run Prisma migrations
- [x] **TASK-004**: Seed database with initial data

#### Environment Configuration
- [x] **TASK-005**: Configure backend .env file
- [x] **TASK-006**: Configure frontend .env file

#### Development Servers
- [x] **TASK-007**: Start backend development server
- [x] **TASK-008**: Start frontend development server

### Medium Priority

#### Authentication UI
- [x] **TASK-009**: Create login page component
- [x] **TASK-010**: Implement login form validation
- [x] **TASK-011**: Implement setup flow (create first admin user)
- [x] **TASK-012**: Fix authentication persistence
- [x] **TASK-013**: Add MFA setup interface
  - Status: Completed
  - Implementation: Settings.vue with QR code generation, token verification, backup codes

- [x] **TASK-014**: Create PIN authentication for cashiers
  - Status: Completed
  - Implementation: Settings.vue with PIN setup/change modals

#### Dashboard Layout
- [x] **TASK-015**: Design dashboard layout structure
- [x] **TASK-016**: Create navigation component
- [x] **TASK-017**: Implement role-based dashboard views
  - [x] Admin Dashboard
  - [x] Cashier Dashboard
  - [x] Shopper Dashboard

#### Core Modules (Implemented)
- [x] **TASK-018**: User Management (Admin)
  - Added Users list with pagination, filtering, and role/status toggles
  - Added User creation/edit form
  - Hooked up `users.service.ts` to API
  - **Verified working** - pagination, filtering, CRUD operations tested
- [x] **TASK-019**: Product/Inventory Management
  - Added Products list with search and category filters
  - Added quick stock adjustment modal
  - Added Product creation/edit form (SKU, barcode, tracking)
  - Added Categories management (List & Add/Edit Modal)
  - **Backend Categories API created** with full CRUD and hierarchical support
  - **Verified working** - pagination, categories endpoint tested
- [x] **TASK-020**: POS Interface for Cashiers
  - Implemented dual-pane layout (Products grid vs Cart)
  - Added barcode scanner integration via `useBarcodeScanner` composable
  - Added cart quantity management & Subtotal calculations
  - Added Checkout Modal (Cash/Card, amount tendered, change calculation)
  - Connected to backend Orders API

#### Bug Fixes (Completed)
- [x] **TASK-024**: Fix API response unwrapping for paginated data
  - Root cause: `api.ts` was stripping `meta` object from responses
  - Solution: Return `response.data` directly, preserving structure
- [x] **TASK-025**: Fix navigation icons
  - Root cause: Missing `ti` base class on Tabler Icons
  - Solution: Added `ti` prefix to all icon classes

#### Additional Completed Tasks
- [x] **TASK-021**: Order History & Management View (Admin/Cashier)
  - Orders list with filters (status, date range, search)
  - Pagination and sorting
  - Order detail modal with items breakdown
  - Refund modal with reason input
  - Role-based actions (confirm, complete, cancel, refund)
- [x] **TASK-022**: Shopper Interface (Product browsing)
  - Shop view with product grid, search, category filter
  - Cart management (add, update quantity, remove)
  - Checkout modal with customer info
  - Shopper Dashboard with recent orders and featured products
- [x] **TASK-023**: Connect frontend barcode scanning to real scanner input
  - Created `useBarcodeScanner` composable
  - Detects rapid keyboard input followed by Enter (typical scanner behavior)
  - Integrated into POS view for automatic product lookup

---

## Phase 3: Advanced Features (Planned)

### High Priority
- [x] **TASK-026**: Receipt generation
  - Implemented printable cashier receipt flow from completed order data in POS success modal
- [x] **TASK-027**: IndexedDB setup for offline storage
  - Added `offline-orders.ts` IndexedDB store for queued order persistence
- [x] **TASK-028**: Offline order queue
  - Added offline fallback queue + reconnect sync trigger at app bootstrap/online event
- [x] **TASK-029**: Sales reports dashboard
  - Added `/admin/reports/sales` with date filtering, KPI cards, status breakdown, top products

### Medium Priority
- [x] **TASK-030**: Customer registration
  - Added `/admin/customers` list + shopper registration modal
- [x] **TASK-031**: Low stock alerts
  - Added `/admin/inventory/low-stock` and backend low-stock threshold endpoint usage
- [x] **TASK-032**: Discount creation
  - Added backend discounts module and frontend `/admin/discounts` CRUD UI

### Product Media (Image Upload)
- [x] **TASK-033**: Product image upload and gallery support
  - Added backend image upload endpoint with file type/size/dimension validation and thumbnail generation
  - Added product image relation support and frontend image types
  - Added admin product form image upload integration (primary + secondary images, max 10)
  - Added reusable product lightbox with zoom and arrow navigation
  - Added admin product list thumbnail display with placeholder fallback
  - Added POS product card image display with dedicated view icon and lightbox launch
  - Fixed CORS error for static image assets by adding application-level CORS middleware for /uploads routes

- [ ] **TASK-034**: Apply and verify product image schema migration in local/staging DBs
  - Run migration in each environment and verify products include `images` relation at runtime
  - Validate create/edit product flows with persisted images from database

### Users, Setup, and Admin Safety
- [x] **TASK-035**: Extend user profiles with firstName/lastName/phone
  - Updated backend and frontend user DTO schemas
  - Updated admin user create/edit form UI and payload mapping
  - Required: `firstName`; Optional: `lastName`, `phone`
- [x] **TASK-036**: Enforce sole-admin self-protection rules
  - Prevent sole active admin from changing own role
  - Prevent sole active admin from deleting self
  - Added frontend guard UX in user edit form
- [x] **TASK-037**: Add sample data admin tooling
  - Added backend admin-tools endpoints for sample data status/clear
  - Wired Settings danger zone controls for status and clear actions

### Import/Export Features
- [x] **TASK-048**: CSV import for products
  - Added CSV import UI with field mapping
  - Added category products endpoint for better queries
  - Fixed bulk pricing sanitization to prevent undefined values

### Customer Lifecycle Management
- [x] **TASK-049**: Customer reactivation functionality
  - Added email activation flow for deactivated customers
  - Admin can reactivate accounts from admin panel

### Security & Session Management
- [x] **TASK-050**: User session timeout handling
  - Added automatic logout on session expiration
  - Improved security with timeout warnings

### DevOps & Deployment
- [x] **TASK-051**: Multi-environment Docker setup
  - Created dev/local/prod Docker variants
  - Added GitHub Actions CI/CD pipeline
  - Simplified dev deployment to single-target build
- [x] **TASK-052**: Cosofo Tanzania deployment workflow
  - Implemented automated SSH deployment to cosofo-server environment
  - Added environment-based secrets management
  - Successfully deployed to https://tzposdev.cosofo.com and https://tzposapidev.cosofo.com
- [x] **TASK-053**: CI/CD deployment optimizations
  - Fixed image tag resolution using github.sha with 7-character truncation
  - Added automated rollback functionality on health check failures
  - Optimized health check timing (20 attempts × 3 seconds = 60 seconds max)
  - Fixed previous image extraction for proper rollback capability

---

## Phase 3.5: Storefront & Marketer System (Planned)

### Database Schema & Backend Foundation
- [ ] **TASK-054**: Database schema for Storefront & Marketer features
  - Add `Cart` model (id, sessionId, userId?, items JSON, expiresAt, createdAt, updatedAt)
  - Add `MarketerApplication` model (id, userId, status, appliedAt, reviewedAt, reviewedBy)
  - Add `marketerStatus` enum field on User model (NONE, PENDING, APPROVED, REJECTED)
  - Add `CustomerAssignment` model (id, marketerId, customerId, assignedBy, assignedAt)
  - Add `ShippingAddress` model (id, userId, firstName, lastName, phone, address, city, isDefault)
  - Add settings: `marketerApprovalMode` (AUTOMATIC/MANUAL), `cartExpiryTime` (default 7 days)
  - Run Prisma migration

- [ ] **TASK-055**: Cart persistence backend service
  - Create CartModule, CartController, CartService
  - CRUD endpoints for cart items (add, update, remove, clear)
  - Session-based cart for guests, user-based for logged-in shoppers
  - Auto-expiry cleanup (cron job or lazy deletion)
  - CART_EXPIRY_TIME environment variable support

- [ ] **TASK-056**: Marketer application backend
  - Create MarketerModule, MarketerController, MarketerService
  - Application submission endpoint
  - Approval/rejection endpoints (admin only)
  - Automatic approval mode logic
  - Marketer status revocation endpoint

- [ ] **TASK-057**: Customer assignment backend
  - Add endpoints for admin to assign/unassign customers to marketers
  - Endpoint to get marketer's assigned customers
  - Support multiple marketers per customer

### Storefront Frontend
- [ ] **TASK-058**: Storefront page layout
  - Create `/storefront` route (publicly accessible)
  - Clone/adapt POS UI design for shopper browsing
  - Login button at top right (navigates to /login)
  - Product grid with search and category filters
  - Responsive design for mobile/tablet

- [ ] **TASK-059**: Storefront cart component
  - Shopping cart sidebar/modal
  - Quantity management (increment, decrement, remove)
  - Cart persistence using backend API + localStorage fallback
  - Cart expiry warning (show remaining time)
  - Cart total calculation

- [ ] **TASK-060**: Cart store (Pinia)
  - Create `cartStore` for state management
  - Sync with backend API for persistence
  - Handle session/user binding
  - Implement cart expiry logic

### Guest Checkout Flow
- [ ] **TASK-061**: Guest checkout form
  - Checkout modal with guest information form
  - Fields: First Name, Last Name, Email, Phone (all required)
  - Delivery type selection: Local Pickup, Home Delivery
  - Delivery address form (conditional, shown for Home Delivery)
  - Form validation

- [ ] **TASK-062**: Checkout for logged-in shoppers
  - Prefill form with user profile data
  - Load saved shipping addresses
  - Option to add new shipping address
  - Save address as default option

- [ ] **TASK-063**: Login during checkout
  - "Already have an account? Login" link in checkout modal
  - Login modal within checkout flow
  - Preserve cart state during login
  - Redirect back to checkout after login

- [ ] **TASK-064**: Payment integration for storefront
  - Same payment methods as POS (Cash, Card, Mobile Money)
  - Payment method selection UI
  - Order creation endpoint for guest orders
  - Order confirmation page

### Email Notifications
- [ ] **TASK-065**: Order email notifications
  - Order confirmation email to shopper/customer
  - Order notification email to cashier
  - Order notification email to admin
  - Email templates for each notification type
  - Marketer-specific notification routing

### Marketer Application System
- [ ] **TASK-066**: Shopper profile "Become a Marketer" button
  - Add button to shopper profile/settings
  - Application submission modal
  - Status display (pending, approved, rejected)
  - Re-apply option if rejected

- [ ] **TASK-067**: Admin marketer approval settings
  - Add marketer approval mode to Settings (Automatic/Manual)
  - Toggle switch for approval mode
  - Display current mode in UI

- [ ] **TASK-068**: Admin marketer management
  - Marketer applications list view
  - Approve/reject application actions
  - Marketer status badge in shoppers list
  - Revoke marketer status action

### Marketer Checkout Features
- [ ] **TASK-069**: Marketer "Shopping for someone" feature
  - Toggle option in checkout for marketers
  - Customer details input form (when enabled)
  - Customer selection from assigned list
  - Auto-assign new customer to marketer

- [ ] **TASK-070**: Marketer customer list management
  - API endpoint to get marketer's customers
  - Frontend component for customer selection
  - Add new customer during checkout flow

### Customer Assignment Management
- [ ] **TASK-071**: Admin customer assignment UI
  - View marketer's assigned customers (in marketer profile)
  - Assign customer to marketer modal
  - Unassign customer from marketer
  - Customer search for assignment

- [ ] **TASK-072**: Marketer badge in shopper list
  - Visible "Marketer" tag for approved marketers
  - Filter shoppers by marketer status
  - Quick link to marketer's assigned customers

### Toast Notifications & UX Polish
- [ ] **TASK-073**: Login toast notifications
  - Error toast: "Sorry, username and/or password is invalid"
  - Success toast: "Login successful, redirecting..."
  - Implement toast notification component if not exists

- [ ] **TASK-074**: Storefront UX polish
  - Loading states for cart operations
  - Error handling with user-friendly messages
  - Cart empty state
  - Order success confirmation page

### POS Settings Expansion (Planned)
- [ ] **TASK-038**: Setup wizard business identity
  - Add required `businessName` in setup flow
  - Add optional business logo in setup flow (can be updated later)
  - Persist business identity to settings store and receipt source of truth
- [ ] **TASK-039**: Settings information architecture
  - Organize settings into: Business Info, Receipts, Payments, Tax, Inventory, Security, Notifications, Hardware/Devices, Reporting/Shift Close
- [ ] **TASK-040**: Business information settings
  - Business name, logo, address/contact, tax/VAT metadata
- [ ] **TASK-041**: Receipt and checkout settings
  - Receipt branding/footer and delivery options (print/email)
  - Checkout policy toggles (discount/refund/void controls)
- [ ] **TASK-042**: Payment and tax settings
  - Accepted payment methods, tipping/signature options
  - Default tax rates, overrides/exemptions, per-location behavior
- [ ] **TASK-043**: Inventory operations settings
  - Barcode/SKU policies, low-stock thresholds, negative stock/backorder policy
- [ ] **TASK-044**: Security and access settings
  - Session timeout, MFA policy toggles, sensitive action protections
  - Admin-only settings mutation guard enforcement
- [ ] **TASK-045**: Notification settings
  - Low stock, sales summary, security, and device failure alerts
- [ ] **TASK-046**: Hardware/device settings
  - Printer/scanner/cash-drawer mapping and defaults
- [ ] **TASK-047**: Reporting and shift-close settings
  - Shift open/close defaults, reconciliation and report options
