# Tenda POS Frontend - Developer Task List

**Project:** tenda-pos-frontend
**Version:** v5.9.1 (confirmed from `package.json` on 2026-03-20)
**Last Updated:** 2026-03-20
**Team Size:** Cross-functional

---

## Task Status Legend

- 🔴 **Not Started** - Task has not been started
- 🟡 **In Progress** - Task is currently being worked on or pending verification
- ✅ **Completed** - Task is finished and validated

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

| Task ID  | Description                                | Priority | Status         |
| -------- | ------------------------------------------ | -------- | -------------- |
| TASK-098 | Add "Edit Price" button to cart items      | High     | ✅ Completed   |
| TASK-099 | Price edit modal with validation           | High     | ✅ Completed   |
| TASK-100 | Store custom price in cart item            | High     | ✅ Completed   |
| TASK-101 | Calculate subtotal using custom prices     | High     | ✅ Completed   |
| TASK-102 | Add "Apply Discount" button above subtotal | High     | ✅ Completed   |
| TASK-103 | Discount modal - Percentage or Fixed value | High     | ✅ Completed   |
| TASK-104 | Apply discount to subtotal calculation     | High     | ✅ Completed   |
| TASK-105 | Display discount on receipt                | High     | ✅ Completed   |
| TASK-109 | Add logout reason tracking                 | Medium   | ✅ Completed   |
| TASK-110 | Create cache clearing utility              | Medium   | ✅ Completed   |
| TASK-111 | Clear localStorage on user logout          | Medium   | ✅ Completed   |
| TASK-112 | Clear session cookies on user logout       | Medium   | ✅ Completed   |
| TASK-113 | Preserve cache on session expiration       | Medium   | ✅ Completed   |
| TASK-114 | Add logout reason to auth store            | Medium   | ✅ Completed   |

---

## Sprint 5: Critical Fixes & Storefront

| Task ID  | Description                         | Priority | Status        |
| -------- | ----------------------------------- | -------- | ------------- |
| TASK-078 | Create Signup flow                  | High     | ✅ Completed  |
| TASK-093 | Create role-specific settings pages | High     | ✅ Completed  |
| TASK-097 | Fix dropdown navigation links       | Medium   | ✅ Completed  |
| TASK-106 | Fix Bank Transfer icon              | Medium   | ✅ Completed  |
| TASK-107 | Fix Cash icon                       | Medium   | ✅ Completed  |
| TASK-108 | Verify all payment method icons     | Medium   | ✅ Completed  |

---

## Sprint 6: Offline Sync System

| Task ID  | Description                                             | Priority | Status         |
| -------- | ------------------------------------------------------- | -------- | -------------- |
| TASK-115 | Create `useSyncManager` composable                      | High     | ✅ Completed   |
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

| Task ID  | Description                                           | Priority | Status         |
| -------- | ----------------------------------------------------- | -------- | -------------- |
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

| Task ID  | Description                                                 | Priority | Status         |
| -------- | ----------------------------------------------------------- | -------- | -------------- |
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

| Task ID  | Description                                                                   | Priority | Status         |
| -------- | ----------------------------------------------------------------------------- | -------- | -------------- |
| TASK-080 | Create customer signup page (`/signup`)                                       | High     | ✅ Completed   |
| TASK-081 | Implement signup form (username, email, password, firstName, lastName, phone) | High     | ✅ Completed   |
| TASK-082 | Backend signup endpoint for SHOPPER role only                                 | High     | ✅ Completed |
| TASK-083 | Add "Become a Marketer" button to shopper profile                             | Medium   | ✅ Completed |
| TASK-084 | Create marketer application modal                                             | Medium   | ✅ Completed |
| TASK-085 | Fix shopper profile page (currently 404)                                      | Medium   | ✅ Completed   |
| TASK-086 | Verify profile pages work for all roles                                       | Medium   | ✅ Completed |

---

## Sprint 10: Sales Reports Enhancement (Priority)

| Task ID | Description | Priority | Status |
| --- | --- | --- | --- |
| TASK-200 | Add profit/loss card to sales reports dashboard | High | ✅ Completed |
| TASK-201 | Add products sold card with markup and profit details | High | ✅ Completed |
| TASK-202 | Add granular sales metrics for informed decisions | High | ✅ Completed |
| TASK-203 | Implement advanced sales reports with filters | High | ✅ Completed |

---

## Sprint 11: Settings & Receipt Customization

| Task ID | Description | Priority | Status |
| --- | --- | --- | --- |
| TASK-210 | Add theme customization settings (button color, menu highlight color) | High | ✅ Completed |
| TASK-211 | Add light/dark mode selection in settings with persisted preference | High | ✅ Completed |
| TASK-212 | Add receipt design selector in settings (3 templates) | High | ✅ Completed |
| TASK-213 | Implement receipt number prefix input in settings | High | ✅ Completed |
| TASK-214 | Update receipt label from "Served by" to "Salesperson" across templates | Medium | ✅ Completed |
| TASK-215 | Create and wire 3 receipt design templates for printing/display | High | ✅ Completed |

---

## Sprint 12: App Update Reliability

| Task ID | Description | Priority | Status |
| --- | --- | --- | --- |
| TASK-216 | Centralize app update reset flow to a shared composable | High | ✅ Completed |
| TASK-217 | Suppress repeated update prompts during post-update reload | High | ✅ Completed |
| TASK-218 | Harden frontend cache headers for app shell and service worker files | High | ✅ Completed |

---

## Sprint 13: Product CSV Round-Trip & Inventory Metadata

| Task ID | Description | Priority | Status |
| --- | --- | --- | --- |
| TASK-219 | Add admin product-list export action for downloadable CSV with active filters | High | ✅ Completed |
| TASK-220 | Expand bulk import mapping UI to support enriched product CSV metadata fields | High | ✅ Completed |
| TASK-221 | Align frontend product/service types with dual stock quantities and expanded VAT metadata | High | ✅ Completed |
| TASK-222 | Verify product CSV frontend wiring against backend contract with passing type-check | High | ✅ Completed |

---

## Sprint 14: Production Asset URL & PWA Recovery Hardening

| Task ID | Description | Priority | Status |
| --- | --- | --- | --- |
| TASK-223 | Repair frontend localhost asset URLs through the shared asset resolver | High | ✅ Completed |
| TASK-224 | Normalize admin product-list image rendering through the shared asset resolver | High | ✅ Completed |
| TASK-225 | Verify frontend stale-asset recovery path and asset URL fixes with type-check | High | ✅ Completed |

---

## Sprint 15: POS Validation & Sales Report Clarity

| Task ID | Description | Priority | Status |
| --- | --- | --- | --- |
| TASK-226 | Add immediate cart validation for zero-stock selected quantity type and block checkout when any cart line is invalid | High | ✅ Completed |
| TASK-227 | Improve bulk stock adjustment reset-target controls with vertical spacing and subtle visual grouping | Medium | ✅ Completed |
| TASK-228 | Update sales report profitability table/CSV to expose unit/box quantity breakdown for quantity-type-aware analytics | High | ✅ Completed |

---

## Sprint 16: Dual-Stock Inventory Enhancements

| Task ID | Description | Priority | Status |
| --- | --- | --- | --- |
| TASK-229 | Add stock value display to product list view showing total inventory value at top of table | High | ✅ Completed |
| TASK-230 | Update LowStockAlerts.vue to display both unit and box stock types with UNIT/BOX badges | High | ✅ Completed |
| TASK-231 | Consolidate low stock display to show single entry per product with both stock types (e.g., "UNIT: 3 BOX: 0") | High | ✅ Completed |

---

## Sprint 17: Expense Management Module

| Task ID | Description | Priority | Status |
| --- | --- | --- | --- |
| TASK-232 | Add admin routes and sidebar navigation for expense management and expense reports | High | ✅ Completed |
| TASK-233 | Build expense list page with filters (date/status/branch/department/category/vendor/payment) and totals cards | High | 🟡 In Progress |
| TASK-234 | Build expense create/edit form with VAT inclusive/exclusive handling and payment tracking fields | High | 🟡 In Progress |
| TASK-235 | Build admin approval queue UI with approve/reject actions and clear status badges | High | 🟡 In Progress |
| TASK-236 | Build receipt attachment UI (upload/preview/remove) integrated with expense form details | Medium | 🟡 In Progress |
| TASK-237 | Build recurring expense templates UI and reminders view (due/upcoming/overdue) | Medium | 🟡 In Progress |
| TASK-238 | Build budget management UI with threshold alerts, overrun indicators, and actor audit visibility | High | � In Progress |
| TASK-239 | Build separate expense reports dashboard and CSV export controls | High | ✅ Completed |
| TASK-240 | Wire expense frontend services/types for all expense/budget/report APIs | High | ✅ Completed |
| TASK-241 | Add frontend tests for forms, approval states, budget alerts, and report filtering workflows | Medium | 🔴 Not Started |
| TASK-242 | Apply UX simplification pass (reduced-click workflows, progressive disclosure, sensible defaults) | High | 🔴 Not Started |
| TASK-243 | Run UI consistency pass against current admin design system patterns and responsive behavior | High | 🔴 Not Started |

---

## Sprint 18: Expense Management System

| Task ID  | Description                                    | Priority | Status       |
| -------- | ---------------------------------------------- | -------- | ------------ |
| TASK-103 | Implement Payment Update Modal                 | High     | ✅ Completed |
| TASK-104 | Add payment date validation (no future dates)  | High     | ✅ Completed |
| TASK-105 | Create payment history audit trail             | High     | ✅ Completed |
| TASK-106 | Build expense detail page                      | High     | ✅ Completed |
| TASK-107 | Add payment status calculation                 | High     | ✅ Completed |
| TASK-108 | Display amount paid in expense table            | High     | ✅ Completed |
| TASK-109 | Implement Branch and Department management     | High     | ✅ Completed |
| TASK-110 | Complete expense editing (all fields)          | High     | ✅ Completed |

---

## Sprint 19: Budget Management System

| Task ID  | Description                                    | Priority | Status       |
| -------- | ---------------------------------------------- | -------- | ------------ |
| TASK-111 | Create Budget Management page component        | High     | 🔴 Not Started |
| TASK-112 | Add budget management route                    | High     | 🔴 Not Started |
| TASK-113 | Implement budget list with usage indicators    | High     | 🔴 Not Started |
| TASK-114 | Add budget creation modal with validation      | High     | 🔴 Not Started |
| TASK-115 | Implement budget edit and delete functionality | High     | 🔴 Not Started |
| TASK-116 | Add budget activation/deactivation controls   | High     | 🔴 Not Started |
| TASK-117 | Build budget creation form with period selection | Medium  | 🔴 Not Started |
| TASK-118 | Add budget scope selection (Global/Branch/Dept/Category) | Medium | 🔴 Not Started |
| TASK-119 | Create budget amount and threshold configuration | Medium  | 🔴 Not Started |
| TASK-120 | Integrate budget checking into expense creation | Medium  | 🔴 Not Started |
| TASK-121 | Add budget usage indicators in expense forms  | Medium  | 🔴 Not Started |
| TASK-122 | Implement budget warning system               | Medium  | 🔴 Not Started |
| TASK-123 | Create budget status badges and color coding  | Medium  | 🔴 Not Started |
| TASK-124 | Add budget alerts and notifications           | Low      | 🔴 Not Started |
| TASK-125 | Create budget utilization dashboard           | Low      | 🔴 Not Started |
| TASK-126 | Build budget vs actual spending reports       | Low      | 🔴 Not Started |

---

## Sprint Statistics

| Sprint   | Total Tasks | Completed | In Progress | Not Started |
| -------- | ----------- | ---------- | ----------- | ------------ |
| Sprint 1 |           1 |          1 |           0 |           0 |
| Sprint 2 |           1 |          1 |           0 |           0 |
| Sprint 3 |           1 |          1 |           0 |           0 |
| Sprint 4 |           5 |          5 |           0 |           0 |
| Sprint 5 |           7 |          7 |           0 |           0 |
| Sprint 6 |          11 |         11 |           0 |           0 |
| Sprint 7 |           9 |          9 |           0 |           0 |
| Sprint 8 |          14 |         14 |           0 |           0 |
| Sprint 9 |           6 |          6 |           0 |           0 |
| Sprint 10 |           4 |          4 |           0 |           0 |
| Sprint 11 |           6 |          6 |           0 |           0 |
| Sprint 12 |           3 |          3 |           0 |           0 |
| Sprint 13 |           4 |          4 |           0 |           0 |
| Sprint 14 |           3 |          3 |           0 |           0 |
| Sprint 15 |           3 |          3 |           0 |           0 |
| Sprint 16 |           3 |          3 |           0 |           0 |
| Sprint 17 |          12 |          3 |           6 |           3 |
| Sprint 18 |           8 |          8 |           0 |           0 |
| Sprint 19 |          16 |          0 |           0 |          16 |
| **Total** |     **141** |    **96** |       **6** |      **39** |

---

## Canonical Sources

- Detailed sprint-aligned backlog: `docs/tasks/task_list.md`
- Legacy historical task inventory: `docs/tasks/legacy-task-list.md`
- Sprint specs: `docs/specs/sprints/`
