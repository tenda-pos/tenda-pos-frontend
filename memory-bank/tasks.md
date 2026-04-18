# Tenda POS Frontend - Developer Task List

**Project:** tenda-pos-frontend
**Version:** v5.24.1 (updated 2026-04-16)
**Last Updated:** 2026-04-18
**Team Size:** Cross-functional

---

## Task Status Legend

- 🔴 **Not Started** - Task has not been started
- 🟡 **In Progress** - Task is currently being worked on or pending verification
- ✅ **Completed** - Task is finished and validated

---

## Sprint 26: Marketer/Customer Registration Compliance & Shell Cleanup

| Task ID      | Description                                                                               | Priority | Status       |
| ------------ | ----------------------------------------------------------------------------------------- | -------- | ------------ |
| MKT26-FE-01  | Add optional marketer registration fields (`TIN`, `Address`, `VRN`) in admin/POS flows    | High     | ✅ Completed |
| CORE26-FE-01 | Move app shell to full-width layout with true left collapsible sidebar                    | High     | ✅ Completed |
| CORE26-FE-02 | Remove active offline sync/PWA runtime wiring and stale references                        | High     | ✅ Completed |
| MKT26-FE-02  | Add customer VRN input support in admin customers page and POS/cart customer-create modal | High     | ✅ Completed |

---

## Sprint 1: Storefront & Business Settings Enhancements

| Task ID  | Description                                                             | Priority | Status       |
| -------- | ----------------------------------------------------------------------- | -------- | ------------ |
| TASK-001 | Add configurable default product placeholder image in Business settings | High     | ✅ Completed |

---

## Sprint 2: Update UX Hardening

| Task ID  | Description                                                           | Priority | Status       |
| -------- | --------------------------------------------------------------------- | -------- | ------------ |
| TASK-002 | Replace disruptive forced-update modal with non-blocking update badge | High     | ✅ Completed |

---

## Sprint 3: POS UI Polish

| Task ID  | Description                              | Priority | Status       |
| -------- | ---------------------------------------- | -------- | ------------ |
| TASK-003 | Fix product lightbox image cutoff in POS | High     | ✅ Completed |

---

## Sprint 4: Authentication & POS Enhancements

| Task ID  | Description                                | Priority | Status       |
| -------- | ------------------------------------------ | -------- | ------------ |
| TASK-098 | Add "Edit Price" button to cart items      | High     | ✅ Completed |
| TASK-099 | Price edit modal with validation           | High     | ✅ Completed |
| TASK-100 | Store custom price in cart item            | High     | ✅ Completed |
| TASK-101 | Calculate subtotal using custom prices     | High     | ✅ Completed |
| TASK-102 | Add "Apply Discount" button above subtotal | High     | ✅ Completed |
| TASK-103 | Discount modal - Percentage or Fixed value | High     | ✅ Completed |
| TASK-104 | Apply discount to subtotal calculation     | High     | ✅ Completed |
| TASK-105 | Display discount on receipt                | High     | ✅ Completed |
| TASK-109 | Add logout reason tracking                 | Medium   | ✅ Completed |
| TASK-110 | Create cache clearing utility              | Medium   | ✅ Completed |
| TASK-111 | Clear localStorage on user logout          | Medium   | ✅ Completed |
| TASK-112 | Clear session cookies on user logout       | Medium   | ✅ Completed |
| TASK-113 | Preserve cache on session expiration       | Medium   | ✅ Completed |
| TASK-114 | Add logout reason to auth store            | Medium   | ✅ Completed |

---

## Sprint 5: Critical Fixes & Storefront

| Task ID  | Description                         | Priority | Status       |
| -------- | ----------------------------------- | -------- | ------------ |
| TASK-078 | Create Signup flow                  | High     | ✅ Completed |
| TASK-093 | Create role-specific settings pages | High     | ✅ Completed |
| TASK-097 | Fix dropdown navigation links       | Medium   | ✅ Completed |
| TASK-106 | Fix Bank Transfer icon              | Medium   | ✅ Completed |
| TASK-107 | Fix Cash icon                       | Medium   | ✅ Completed |
| TASK-108 | Verify all payment method icons     | Medium   | ✅ Completed |

---

## Sprint 6: Offline Sync System

| Task ID  | Description                                             | Priority | Status       |
| -------- | ------------------------------------------------------- | -------- | ------------ |
| TASK-115 | Create `useSyncManager` composable                      | High     | ✅ Completed |
| TASK-117 | Pull products/categories/settings on login              | High     | ✅ Completed |
| TASK-119 | Configurable/periodic sync interval                     | High     | ✅ Completed |
| TASK-116 | IndexedDB schema for offline data                       | High     | ✅ Completed |
| TASK-118 | Store data with timestamps in IndexedDB                 | High     | ✅ Completed |
| TASK-120 | Implement timestamp-based conflict resolution           | High     | ✅ Completed |
| TASK-121 | Server data wins if `updatedAt > local.updatedAt`       | High     | ✅ Completed |
| TASK-122 | Local data wins if `local.updatedAt > server.updatedAt` | High     | ✅ Completed |
| TASK-123 | Merge strategy for orders (always push local to server) | High     | ✅ Completed |
| TASK-124 | Background sync worker for periodic sync                | High     | ✅ Completed |
| TASK-125 | Auto-sync on network reconnect                          | High     | ✅ Completed |

---

## Sprint 7: Inventory & Receipt Enhancements

| Task ID  | Description                                           | Priority | Status       |
| -------- | ----------------------------------------------------- | -------- | ------------ |
| TASK-143 | Add `quantityType` field to Product model (UNIT, BOX) | Medium   | ✅ Completed |
| TASK-144 | Database migration for `quantityType`                 | Medium   | ✅ Completed |
| TASK-145 | Update product form with quantity type selector       | Medium   | ✅ Completed |
| TASK-146 | Display quantity type on product list                 | Medium   | ✅ Completed |
| TASK-147 | Update POS to show quantity type                      | Medium   | ✅ Completed |
| TASK-148 | Update receipts to show quantity type                 | Medium   | ✅ Completed |
| TASK-167 | Receipt customer details                              | Medium   | ✅ Completed |
| TASK-168 | Receipt fulfiller name                                | Medium   | ✅ Completed |
| TASK-170 | Display TIN on receipt if available                   | Medium   | ✅ Completed |

---

## Sprint 8: Reports & Mobile Responsiveness

| Task ID  | Description                                                 | Priority | Status       |
| -------- | ----------------------------------------------------------- | -------- | ------------ |
| TASK-175 | Add user filter to sales report                             | Medium   | ✅ Completed |
| TASK-176 | User search/selector in sales report                        | Medium   | ✅ Completed |
| TASK-177 | Backend endpoint: Sales by user ID                          | Medium   | ✅ Completed |
| TASK-178 | Display user-specific KPIs                                  | Medium   | ✅ Completed |
| TASK-179 | User performance metrics (orders, revenue, avg order value) | Medium   | ✅ Completed |
| TASK-180 | Export user report to CSV/PDF                               | Medium   | ✅ Completed |
| TASK-182 | POS mobile improvements (partial)                           | Medium   | ✅ Completed |
| TASK-181 | Audit all pages for mobile responsiveness                   | Medium   | ✅ Completed |
| TASK-183 | Fix product list for mobile (card view)                     | Medium   | ✅ Completed |
| TASK-184 | Fix dashboard for mobile (single column)                    | Medium   | ✅ Completed |
| TASK-185 | Fix modals for mobile (full screen on small devices)        | Medium   | ✅ Completed |
| TASK-186 | Increase touch targets (min 44px × 44px)                    | Medium   | ✅ Completed |
| TASK-187 | Test on iPhone (375px width)                                | Medium   | ✅ Completed |
| TASK-188 | Test on iPad (768px width)                                  | Medium   | ✅ Completed |
| TASK-189 | Test on Android tablet (1024px width)                       | Medium   | ✅ Completed |
| TASK-190 | Add responsive breakpoints documentation                    | Medium   | ✅ Completed |

---

## Sprint 9: Storefront & Marketer System

| Task ID  | Description                                                                   | Priority | Status       |
| -------- | ----------------------------------------------------------------------------- | -------- | ------------ |
| TASK-080 | Create customer signup page (`/signup`)                                       | High     | ✅ Completed |
| TASK-081 | Implement signup form (username, email, password, firstName, lastName, phone) | High     | ✅ Completed |
| TASK-082 | Backend signup endpoint for SHOPPER role only                                 | High     | ✅ Completed |
| TASK-083 | Add "Become a Marketer" button to shopper profile                             | Medium   | ✅ Completed |
| TASK-084 | Create marketer application modal                                             | Medium   | ✅ Completed |
| TASK-085 | Fix shopper profile page (currently 404)                                      | Medium   | ✅ Completed |
| TASK-086 | Verify profile pages work for all roles                                       | Medium   | ✅ Completed |

---

## Sprint 10: Sales Reports Enhancement (Priority)

| Task ID  | Description                                           | Priority | Status       |
| -------- | ----------------------------------------------------- | -------- | ------------ |
| TASK-200 | Add profit/loss card to sales reports dashboard       | High     | ✅ Completed |
| TASK-201 | Add products sold card with markup and profit details | High     | ✅ Completed |
| TASK-202 | Add granular sales metrics for informed decisions     | High     | ✅ Completed |
| TASK-203 | Implement advanced sales reports with filters         | High     | ✅ Completed |

---

## Sprint 11: Settings & Receipt Customization

| Task ID  | Description                                                             | Priority | Status       |
| -------- | ----------------------------------------------------------------------- | -------- | ------------ |
| TASK-210 | Add theme customization settings (button color, menu highlight color)   | High     | ✅ Completed |
| TASK-211 | Add light/dark mode selection in settings with persisted preference     | High     | ✅ Completed |
| TASK-212 | Add receipt design selector in settings (3 templates)                   | High     | ✅ Completed |
| TASK-213 | Implement receipt number prefix input in settings                       | High     | ✅ Completed |
| TASK-214 | Update receipt label from "Served by" to "Salesperson" across templates | Medium   | ✅ Completed |
| TASK-215 | Create and wire 3 receipt design templates for printing/display         | High     | ✅ Completed |

---

## Sprint 12: App Update Reliability

| Task ID  | Description                                                          | Priority | Status       |
| -------- | -------------------------------------------------------------------- | -------- | ------------ |
| TASK-216 | Centralize app update reset flow to a shared composable              | High     | ✅ Completed |
| TASK-217 | Suppress repeated update prompts during post-update reload           | High     | ✅ Completed |
| TASK-218 | Harden frontend cache headers for app shell and service worker files | High     | ✅ Completed |

---

## Sprint 13: Product CSV Round-Trip & Inventory Metadata

| Task ID  | Description                                                                               | Priority | Status       |
| -------- | ----------------------------------------------------------------------------------------- | -------- | ------------ |
| TASK-219 | Add admin product-list export action for downloadable CSV with active filters             | High     | ✅ Completed |
| TASK-220 | Expand bulk import mapping UI to support enriched product CSV metadata fields             | High     | ✅ Completed |
| TASK-221 | Align frontend product/service types with dual stock quantities and expanded VAT metadata | High     | ✅ Completed |
| TASK-222 | Verify product CSV frontend wiring against backend contract with passing type-check       | High     | ✅ Completed |

---

## Sprint 14: Production Asset URL & PWA Recovery Hardening

| Task ID  | Description                                                                    | Priority | Status       |
| -------- | ------------------------------------------------------------------------------ | -------- | ------------ |
| TASK-223 | Repair frontend localhost asset URLs through the shared asset resolver         | High     | ✅ Completed |
| TASK-224 | Normalize admin product-list image rendering through the shared asset resolver | High     | ✅ Completed |
| TASK-225 | Verify frontend stale-asset recovery path and asset URL fixes with type-check  | High     | ✅ Completed |

---

## Sprint 15: POS Validation & Sales Report Clarity

| Task ID  | Description                                                                                                          | Priority | Status       |
| -------- | -------------------------------------------------------------------------------------------------------------------- | -------- | ------------ |
| TASK-226 | Add immediate cart validation for zero-stock selected quantity type and block checkout when any cart line is invalid | High     | ✅ Completed |
| TASK-227 | Improve bulk stock adjustment reset-target controls with vertical spacing and subtle visual grouping                 | Medium   | ✅ Completed |
| TASK-228 | Update sales report profitability table/CSV to expose unit/box quantity breakdown for quantity-type-aware analytics  | High     | ✅ Completed |

---

## Sprint 16: Dual-Stock Inventory Enhancements

| Task ID  | Description                                                                                                   | Priority | Status       |
| -------- | ------------------------------------------------------------------------------------------------------------- | -------- | ------------ |
| TASK-229 | Add stock value display to product list view showing total inventory value at top of table                    | High     | ✅ Completed |
| TASK-230 | Update LowStockAlerts.vue to display both unit and box stock types with UNIT/BOX badges                       | High     | ✅ Completed |
| TASK-231 | Consolidate low stock display to show single entry per product with both stock types (e.g., "UNIT: 3 BOX: 0") | High     | ✅ Completed |

---

## Sprint 17: Expense Management Module

| Task ID  | Description                                                                                                   | Priority | Status       |
| -------- | ------------------------------------------------------------------------------------------------------------- | -------- | ------------ |
| TASK-232 | Add admin routes and sidebar navigation for expense management and expense reports                            | High     | ✅ Completed |
| TASK-233 | Build expense list page with filters (date/status/branch/department/category/vendor/payment) and totals cards | High     | ✅ Completed |
| TASK-234 | Build expense create/edit form with VAT inclusive/exclusive handling and payment tracking fields              | High     | ✅ Completed |
| TASK-235 | Build admin approval queue UI with approve/reject actions and clear status badges                             | High     | ✅ Completed |
| TASK-236 | Build receipt attachment UI (upload/preview/remove) integrated with expense form details                      | Medium   | ✅ Completed |
| TASK-237 | Build recurring expense templates UI and reminders view (due/upcoming/overdue)                                | Medium   | ✅ Completed |
| TASK-238 | Build budget management UI with threshold alerts, overrun indicators, and actor audit visibility              | High     | ✅ Completed |
| TASK-239 | Build separate expense reports dashboard and CSV export controls                                              | High     | ✅ Completed |
| TASK-240 | Wire expense frontend services/types for all expense/budget/report APIs                                       | High     | ✅ Completed |
| TASK-241 | Add frontend tests for forms, approval states, budget alerts, and report filtering workflows                  | Medium   | ✅ Completed |
| TASK-242 | Apply UX simplification pass (reduced-click workflows, progressive disclosure, sensible defaults)             | High     | ✅ Completed |
| TASK-243 | Run UI consistency pass against current admin design system patterns and responsive behavior                  | High     | ✅ Completed |

---

## Progress Tracking

| Sprint    | Total Tasks | Completed | In Progress | Not Started |
| --------- | ----------: | --------: | ----------: | ----------: |
| Sprint 1  |           1 |         1 |           0 |           0 |
| Sprint 2  |           1 |         1 |           0 |           0 |
| Sprint 3  |           1 |         1 |           0 |           0 |
| Sprint 4  |          11 |        11 |           0 |           0 |
| Sprint 5  |           6 |         6 |           0 |           0 |
| Sprint 6  |          11 |        11 |           0 |           0 |
| Sprint 7  |           9 |         9 |           0 |           0 |
| Sprint 8  |          14 |        14 |           0 |           0 |
| Sprint 9  |           6 |         6 |           0 |           0 |
| Sprint 10 |           4 |         4 |           0 |           0 |
| Sprint 11 |           6 |         6 |           0 |           0 |
| Sprint 12 |           3 |         3 |           0 |           0 |
| Sprint 13 |           4 |         4 |           0 |           0 |
| Sprint 14 |           3 |         3 |           0 |           0 |
| Sprint 15 |           3 |         3 |           0 |           0 |
| Sprint 16 |           3 |         3 |           0 |           0 |
| Sprint 17 |          12 |        12 |           0 |           0 |

## Sprint 18: Unit/Box Pricing, Marketer System & Customer Management

### Unit/Box Pricing

| Task ID    | Task                                                                                  | Priority | Status       |
| ---------- | ------------------------------------------------------------------------------------- | -------- | ------------ |
| PRICING-05 | Show price per-unit vs per-box label on POS cart items based on selected quantityType | High     | ✅ Completed |
| PRICING-06 | Block checkout if selected quantityType has no price configured (show inline error)   | High     | ✅ Completed |
| PRICING-07 | Update Storefront product cards to show "Unit: X / Box: Y" dual pricing               | High     | ✅ Completed |
| PRICING-08 | Update Storefront cart to resolve price based on selected quantityType                | High     | ✅ Completed |
| PRICING-09 | Update Storefront checkout to send quantityType-resolved unitPrice to backend         | High     | ✅ Completed |
| PRICING-10 | Update CSV import/export field mapping to include unitPrice and boxPrice              | Medium   | ✅ Completed |
| PRICING-11 | Update bulk pricing display: show unit and box prices separately in bulk tier UI      | Medium   | ✅ Completed |

### Marketer Registration & Verification Flow

| Task ID | Task                                                                                                        | Priority | Status       |
| ------- | ----------------------------------------------------------------------------------------------------------- | -------- | ------------ |
| MKT-01  | Create Marketer Register modal/form on admin Marketers page (POST /marketers/register)                      | High     | ✅ Completed |
| MKT-02  | Create MarketerVerify.vue page at `/marketer/verify` for email verification landing                         | High     | ✅ Completed |
| MKT-03  | MarketerVerify.vue: validate token on mount, show "Set Password" form if valid                              | High     | ✅ Completed |
| MKT-04  | MarketerVerify.vue: submit password via POST /marketers/set-password, show success                          | High     | ✅ Completed |
| MKT-05  | MarketerVerify.vue: handle expired/invalid token with "Resend" action (POST /marketers/resend-verification) | High     | ✅ Completed |
| MKT-06  | Add `/marketer/verify` route to router (public, guest)                                                      | High     | ✅ Completed |
| MKT-07  | Update admin Marketers page to show register action alongside existing list                                 | High     | ✅ Completed |
| MKT-08  | Add "Resend Verification" action for unverified marketers in admin list                                     | Medium   | ✅ Completed |

### Storefront Marketer Experience

| Task ID  | Task                                                                            | Priority | Status       |
| -------- | ------------------------------------------------------------------------------- | -------- | ------------ |
| STORE-01 | Allow MARKETER role to login and access storefront (update auth guard/router)   | High     | ✅ Completed |
| STORE-02 | Show "Shopping for a customer" toggle on storefront for logged-in marketers     | High     | ✅ Completed |
| STORE-03 | When toggle active: show customer details form (name, email, phone) in checkout | High     | ✅ Completed |
| STORE-04 | Send marketer-checkout API call when marketer places order                      | High     | ✅ Completed |
| STORE-05 | Add "My Orders" page for marketers showing their placed orders                  | High     | ✅ Completed |
| STORE-06 | Allow marketers to view order detail and payment status from their orders list  | High     | ✅ Completed |
| STORE-07 | Add "My Orders" link to storefront navbar when user is a marketer               | Medium   | ✅ Completed |

### Admin Navigation Restructure

| Task ID | Task                                                                       | Priority | Status       |
| ------- | -------------------------------------------------------------------------- | -------- | ------------ |
| NAV-01  | Rename "Shoppers" sidebar item to "Marketers" (ti-users-group icon)        | High     | ✅ Completed |
| NAV-02  | Add "Customers" sidebar item (ti-users icon) below "Marketers"             | High     | ✅ Completed |
| NAV-03  | Create `/admin/marketers` route pointing to updated MarketerManagement.vue | High     | ✅ Completed |
| NAV-04  | Create `/admin/customers` route pointing to new CustomerList.vue           | High     | ✅ Completed |
| NAV-05  | Verify both Marketers and Customers items are ADMIN-only in sidebar        | High     | ✅ Completed |

### Customer Management Views

| Task ID | Task                                                                           | Priority | Status       |
| ------- | ------------------------------------------------------------------------------ | -------- | ------------ |
| CUST-01 | Create CustomerList.vue page showing customers aggregated from orders          | High     | ✅ Completed |
| CUST-02 | CustomerList columns: Name, Email, Phone, Order Count, Total Spent, Last Order | High     | ✅ Completed |
| CUST-03 | Create CustomerDetail.vue page showing customer info and full order history    | High     | ✅ Completed |
| CUST-04 | Add `/admin/customers/:id` route for customer detail                           | High     | ✅ Completed |
| CUST-05 | Wire customer API service (GET /customers, GET /customers/:id)                 | High     | ✅ Completed |
| CUST-06 | Add "View Orders" action on customer list linking to filtered order list       | Medium   | ✅ Completed |

### Order-Customer Display

| Task ID  | Task                                                                              | Priority | Status       |
| -------- | --------------------------------------------------------------------------------- | -------- | ------------ |
| ORDER-01 | Update admin order detail view to prominently display customer name, email, phone | High     | ✅ Completed |
| ORDER-02 | Update admin order list to show customer name column                              | Medium   | ✅ Completed |
| ORDER-03 | Ensure POS-created orders with customer info show correctly in admin orders       | High     | ✅ Completed |
| ORDER-04 | Ensure storefront orders with customer info show correctly in admin orders        | High     | ✅ Completed |
| ORDER-05 | Add customer filter/search to admin order list                                    | Medium   | ✅ Completed |

### Sprint 18 Dependencies & Sequencing

1. **PRICING-01** must complete before PRICING-02→11 (types first)
2. **PRICING-04→06** depend on backend PRICING-04 (price resolution API)
3. **MKT-01→08** depend on backend MKT-04→09 (registration endpoints)
4. **STORE-01→07** depend on backend MKT-10→13 (auth and storefront access)
5. **NAV-01→05** and **CUST-01→06** can proceed once backend CUST-01→02 exist
6. **ORDER-01→05** depend on backend CUST-03→05 (order data correctness)

## Progress Tracking

| Sprint    | Total Tasks | Completed | In Progress | Not Started |
| --------- | ----------: | --------: | ----------: | ----------: |
| Sprint 1  |           1 |         1 |           0 |           0 |
| Sprint 2  |           1 |         1 |           0 |           0 |
| Sprint 3  |           1 |         1 |           0 |           0 |
| Sprint 4  |          11 |        11 |           0 |           0 |
| Sprint 5  |           6 |         6 |           0 |           0 |
| Sprint 6  |          11 |        11 |           0 |           0 |
| Sprint 7  |           9 |         9 |           0 |           0 |
| Sprint 8  |          14 |        14 |           0 |           0 |
| Sprint 9  |           6 |         6 |           0 |           0 |
| Sprint 10 |           4 |         4 |           0 |           0 |
| Sprint 11 |           6 |         6 |           0 |           0 |
| Sprint 12 |           3 |         3 |           0 |           0 |
| Sprint 13 |           4 |         4 |           0 |           0 |
| Sprint 14 |           3 |         3 |           0 |           0 |
| Sprint 15 |           3 |         3 |           0 |           0 |
| Sprint 16 |           3 |         3 |           0 |           0 |
| Sprint 17 |          12 |        12 |           0 |           0 |
| Sprint 18 |          42 |        42 |           0 |           0 |
| Sprint 19 |          36 |        36 |           0 |           0 |
| **Total** |     **139** |   **139** |       **0** |       **0** |

---

## Sprint 20: CSV Dual-Pricing Alignment

| Task ID | Task                                                                         | Priority | Status       | Assigned To | Notes                                              |
| ------- | ---------------------------------------------------------------------------- | -------- | ------------ | ----------- | -------------------------------------------------- |
| CSV-08  | Add unitPrice and boxPrice to frontend BulkImport.vue productFields dropdown | Medium   | ✅ Completed | Developer 1 | Two new field entries placed after price in picker |

## Sprint 21: Commission System, Marketer Admin UI & Rename Cleanup

### Commission Admin UI

| Task ID    | Task                                                                                                                                               | Priority | Status       | Assigned To | Notes                                                             |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------ | ----------- | ----------------------------------------------------------------- |
| COMM-UI-01 | Update MarketerSettings.vue to support commission type selector (Percentage / Fixed / Percentage + Fixed) and cap amount field for global defaults | High     | ✅ Completed | Developer 1 | Commission type selector, percentage, fixed, and cap fields added |
| COMM-UI-02 | Add per-marketer commission override UI in MarketerManagement.vue: "Set Commission" action on active marketers table with type/amount/cap fields   | High     | ✅ Completed | Developer 1 | Commission modal with type selector and reset to global           |
| COMM-UI-03 | Add "Performance" tab to MarketerManagement.vue showing marketer stats (orders, revenue, commission earned) with date range picker                 | High     | ✅ Completed | Developer 1 | Performance tab with KPI cards and date filter                    |
| COMM-UI-04 | Add "Orders" sub-view under Performance tab showing paginated marketer orders with commission column                                               | Medium   | ✅ Completed | Developer 1 | Orders table with commission column                               |
| COMM-UI-05 | Add commission summary card to marketer detail view showing total earned, pending, and per-order breakdown                                         | Medium   | ✅ Completed | Developer 1 | Commission config card with type/values/cap in Performance tab    |

### Admin Marketer Registration UI

| Task ID  | Task                                                                                                                                                           | Priority | Status       | Assigned To | Notes                                         |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------ | ----------- | --------------------------------------------- |
| ADMIN-01 | Add "Register Marketer" button to MarketerManagement.vue that opens a modal form (username, email, firstName, lastName, phone) calling POST /marketer/register | High     | ✅ Completed | Developer 1 | Register Marketer modal with form             |
| ADMIN-02 | Show verification URL and success message after marketer registration in the modal                                                                             | Medium   | ✅ Completed | Developer 1 | Verification URL displayed after registration |

### Rename Cleanup: Shoppers → Marketers

| Task ID   | Task                                                                                   | Priority | Status       | Assigned To | Notes                                |
| --------- | -------------------------------------------------------------------------------------- | -------- | ------------ | ----------- | ------------------------------------ |
| RENAME-01 | Rename admin route `/admin/shoppers` to `/admin/marketers` in router config            | High     | ✅ Completed | Developer 1 | Route updated in router/index.ts     |
| RENAME-02 | Update page title/description from "Shoppers" to "Marketers"                           | Medium   | ✅ Completed | Developer 1 | Page labels updated in Shoppers.vue  |
| RENAME-03 | Update `DashboardLayout.vue` sidebar path from `/admin/shoppers` to `/admin/marketers` | High     | ✅ Completed | Developer 1 | Sidebar path updated                 |
| RENAME-04 | Search and update all remaining "Shoppers" text references in frontend views           | Low      | ✅ Completed | Developer 1 | Dashboard.vue, Customers.vue updated |

### Commission Frontend Service & Types

| Task ID    | Task                                                                                                                                       | Priority | Status       | Assigned To | Notes                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ------------ | ----------- | -------------------------------------- |
| COMM-FE-01 | Create TypeScript types for commission config (CommissionType enum, MarketerCommission interface, CommissionHistory item)                  | High     | ✅ Completed | Developer 1 | Types defined in services/marketers.ts |
| COMM-FE-02 | Create marketer commission service with methods: getCommission, setCommission, deleteCommission, getCommissions, getPerformance, getOrders | High     | ✅ Completed | Developer 1 | marketerService class created          |

### Performance Dashboard UI

| Task ID    | Task                                                                                                       | Priority | Status       | Assigned To | Notes                                                    |
| ---------- | ---------------------------------------------------------------------------------------------------------- | -------- | ------------ | ----------- | -------------------------------------------------------- |
| PERF-UI-01 | Create MarketerPerformance.vue page showing KPI cards (total orders, revenue, commission, avg order value) | High     | ✅ Completed | Developer 1 | Performance tab in MarketerManagement.vue with KPI cards |
| PERF-UI-02 | Add marketer orders table with columns: Order #, Date, Customer, Total, Commission Earned, Status          | High     | ✅ Completed | Developer 1 | Orders table under Performance tab                       |
| PERF-UI-03 | Add "View Performance" link on each marketer row in MarketerManagement.vue active marketers table          | Medium   | ✅ Completed | Developer 1 | Performance button on each marketer row                  |

## Sprint 22: AWS S3 Private Bucket Migration

### Frontend Adaptation

| Task ID  | Task                                                                                              | Priority | Status         | Assigned To | Notes                                                             |
| -------- | ------------------------------------------------------------------------------------------------- | -------- | -------------- | ----------- | ----------------------------------------------------------------- |
| S3-FE-01 | Update frontend image display components to handle presigned URLs (long URLs, CORS headers)       | High     | 🔴 Not Started | Developer 1 | Product images, storefront gallery, POS cards, lightbox           |
| S3-FE-02 | Add presigned URL refresh logic: detect 403/expired image responses, call refresh endpoint, retry | Medium   | 🔴 Not Started | Developer 1 | Composable `usePresignedUrl` with 55min auto-refresh              |
| S3-FE-03 | Update logo display in layouts to handle presigned URL or fallback                                | Low      | 🔴 Not Started | Developer 1 | DashboardLayout, StorefrontLayout                                 |
| S3-FE-04 | Verify upload flows work with S3 presigned PUT URLs or continue using server-side upload proxy    | Medium   | 🔴 Not Started | Developer 1 | Current flow: POST multipart → server uploads to S3 → returns key |

## Progress Tracking

| Sprint    | Total Tasks | Completed | In Progress | Not Started |
| --------- | ----------: | --------: | ----------: | ----------: |
| Sprint 1  |           1 |         1 |           0 |           0 |
| Sprint 2  |           1 |         1 |           0 |           0 |
| Sprint 3  |           1 |         1 |           0 |           0 |
| Sprint 4  |          11 |        11 |           0 |           0 |
| Sprint 5  |           6 |         6 |           0 |           0 |
| Sprint 6  |          11 |        11 |           0 |           0 |
| Sprint 7  |           9 |         9 |           0 |           0 |
| Sprint 8  |          14 |        14 |           0 |           0 |
| Sprint 9  |           6 |         6 |           0 |           0 |
| Sprint 10 |           4 |         4 |           0 |           0 |
| Sprint 11 |           6 |         6 |           0 |           0 |
| Sprint 12 |           3 |         3 |           0 |           0 |
| Sprint 13 |           4 |         4 |           0 |           0 |
| Sprint 14 |           3 |         3 |           0 |           0 |
| Sprint 15 |           3 |         3 |           0 |           0 |
| Sprint 16 |           3 |         3 |           0 |           0 |
| Sprint 17 |          12 |        12 |           0 |           0 |
| Sprint 18 |          42 |        42 |           0 |           0 |
| Sprint 19 |          36 |        36 |           0 |           0 |
| Sprint 20 |           1 |         1 |           0 |           0 |
| Sprint 21 |          16 |        16 |           0 |           0 |
| Sprint 22 |           4 |         0 |           0 |           4 |
| Sprint 23 |           8 |         8 |           0 |           0 |
| Sprint 24 |           6 |         6 |           0 |           0 |
| Sprint 25 |           5 |         5 |           0 |           0 |
| **Total** |     **177** |   **173** |       **0** |       **4** |

## Sprint 24: Marketer Admin Commission UX Completion

### Global Commission Controls

| Task ID    | Task                                                                  | Priority | Status       | Assigned To | Notes                                             |
| ---------- | --------------------------------------------------------------------- | -------- | ------------ | ----------- | ------------------------------------------------- |
| MKT-ADM-01 | Add global marketer settings API methods in frontend marketer service | High     | ✅ Completed | Developer 1 | Added `getSettings()` and `updateSettings()`      |
| MKT-ADM-02 | Add global commission settings modal to marketer management           | High     | ✅ Completed | Developer 1 | Includes approval mode + commission config fields |
| MKT-ADM-03 | Add header action for global commission settings                      | Medium   | ✅ Completed | Developer 1 | `Global Commission` action button                 |

### Visibility & Stability

| Task ID    | Task                                                                | Priority | Status       | Assigned To | Notes                                           |
| ---------- | ------------------------------------------------------------------- | -------- | ------------ | ----------- | ----------------------------------------------- |
| MKT-ADM-04 | Add read-only global commission summary card on marketer management | High     | ✅ Completed | Developer 1 | Shows approval mode/type/percentage/fixed/cap   |
| MKT-ADM-05 | Keep summary card synchronized after settings save                  | Medium   | ✅ Completed | Developer 1 | Uses update response to refresh in-page summary |
| MKT-ADM-06 | Run diagnostics for marketer management/service files               | Medium   | ✅ Completed | Developer 1 | `get_errors` reported no errors                 |

## Sprint 25: Cashier/Admin Checkout Marketer Assignment

### POS Checkout Flow

| Task ID    | Task                                                                          | Priority | Status       | Assigned To | Notes                                                                  |
| ---------- | ----------------------------------------------------------------------------- | -------- | ------------ | ----------- | ---------------------------------------------------------------------- |
| POS-MKT-01 | Add marketer selector to POS checkout for admin/cashier users                 | High     | ✅ Completed | Developer 1 | Added checkout marketer picker modal using users search endpoint       |
| POS-MKT-02 | Include selected marketer in checkout payload and reset state per new order   | High     | ✅ Completed | Developer 1 | POS payload now sends marketerId; selection cleared on Start New Order |
| POS-MKT-03 | Show assigned marketer on receipt while preserving fulfilled-by information   | High     | ✅ Completed | Developer 1 | Receipt renderer now includes assigned marketer metadata               |
| POS-MKT-04 | Show audit note in marketer detail orders for cashier/admin-originated orders | High     | ✅ Completed | Developer 1 | Admin marketer orders tab now displays placement audit note per order  |
| POS-MKT-05 | Allow cashier to create marketer directly in POS checkout marketer flow       | High     | ✅ Completed | Developer 1 | Added create marketer modal and auto-select after successful register  |

## Sprint 23: Security - Complete Browser Data Cleanup on Logout

### Logout Data Sanitization

| Task ID | Task                                                                      | Priority | Status       | Assigned To | Notes                                                       |
| ------- | ------------------------------------------------------------------------- | -------- | ------------ | ----------- | ----------------------------------------------------------- |
| SEC-001 | Remove selective cache preservation logic from cache.ts                   | High     | ✅ Completed | Developer 1 | No more preserving cart/preferences on session expiry       |
| SEC-002 | Enhance localStorage/sessionStorage clearing to iterate all keys          | High     | ✅ Completed | Developer 1 | Ensures complete removal even with dynamic keys             |
| SEC-003 | Implement comprehensive cookie clearing with all path/domain combinations | High     | ✅ Completed | Developer 1 | Clears cookies with SameSite, Secure, HttpOnly flags        |
| SEC-004 | Add IndexedDB database deletion for tendapos-offline                      | High     | ✅ Completed | Developer 1 | Deletes entire DB to remove products, orders, sync metadata |
| SEC-005 | Update auth store clearAuth function to be async and await all cleanup    | High     | ✅ Completed | Developer 1 | Ensures proper async handling of IndexedDB cleanup          |
| SEC-006 | Update all clearAuth call sites to await properly                         | High     | ✅ Completed | Developer 1 | initialize, logout, refreshTokenAction updated              |
| SEC-007 | Run TypeScript type-check to verify no compilation errors                 | Medium   | ✅ Completed | Developer 1 | `vue-tsc --noEmit` passes                                   |
| SEC-008 | Fix logout redirect to login page for all user roles                      | High     | ✅ Completed | Developer 1 | Added `await` to `router.push("/login")` in logout          |

---

## Canonical Sources

- Detailed sprint-aligned backlog: `docs/tasks/task_list.md`
- Legacy historical task inventory: `docs/tasks/legacy-task-list.md`
- Sprint specs: `docs/specs/sprints/`

---

## Sprint 26: Marketer Registration Compliance & App Shell Simplification

| Task ID      | Task                                                                                                     | Priority | Status       | Assigned To | Notes                                                                                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------------------- | -------- | ------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MKT26-FE-01  | Add optional marketer registration form fields (`TIN`, `Address`, `VRN`) in admin marketer modal         | High     | ✅ Completed | Developer 1 | Added optional form fields and payload wiring in `MarketerManagement.vue`                                                                               |
| MKT26-FE-02  | Add optional marketer registration form fields (`TIN`, `Address`, `VRN`) in POS marketer-create modal    | High     | ✅ Completed | Developer 1 | Added optional form fields and payload wiring in `POS.vue`                                                                                              |
| LYT26-FE-01  | Make dashboard shell full-browser width and enforce a true left, scrollable, collapsible desktop sidebar | High     | ✅ Completed | Developer 1 | Removed max-width; desktop sidebar is fixed-left, scrollable, and collapsible                                                                           |
| LYT26-FE-02  | Make sidebar logo navigate to role dashboard (`admin`, `cashier`, `marketer`, `shopper`)                 | Medium   | ✅ Completed | Developer 1 | Added role-aware logo routing in desktop header, mobile header, and mobile sidebar                                                                      |
| CORE26-FE-01 | Remove offline sync bootstrapping and offline UI indicators from active app shell                        | High     | ✅ Completed | Developer 1 | Removed offline queue UX/state in POS/shopper/storefront, switched to direct order create flow, and removed offline interception from shared API client |
| CORE26-FE-02 | Remove PWA update prompt wiring and Vite PWA plugin configuration/dependency                             | High     | ✅ Completed | Developer 1 | Removed PWA plugin/deps plus deleted legacy offline/PWA components/composables/types and residual offline wording in cache cleanup utility              |
