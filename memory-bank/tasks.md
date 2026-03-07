# Tenda POS Frontend - Developer Task List

**Project:** tenda-pos-frontend
**Version:** v2.4.0
**Last Updated:** 2026-03-07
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
| TASK-104 | Apply discount to subtotal calculation     | High     | 🟡 In Progress |
| TASK-105 | Display discount on receipt                | High     | 🟡 In Progress |
| TASK-109 | Add logout reason tracking                 | Medium   | ✅ Completed   |
| TASK-110 | Create cache clearing utility              | Medium   | ✅ Completed   |
| TASK-111 | Clear localStorage on user logout          | Medium   | ✅ Completed   |
| TASK-112 | Clear session cookies on user logout       | Medium   | ✅ Completed   |
| TASK-113 | Preserve cache on session expiration       | Medium   | 🟡 In Progress |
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
| TASK-108 | Verify all payment method icons     | Medium   | 🟡 In Progress |

---

## Sprint 6: Offline Sync System

| Task ID  | Description                                             | Priority | Status         |
| -------- | ------------------------------------------------------- | -------- | -------------- |
| TASK-115 | Create `useSyncManager` composable                      | High     | ✅ Completed   |
| TASK-117 | Pull products/categories/settings on login              | High     | 🟡 In Progress |
| TASK-119 | Configurable/periodic sync interval                     | High     | 🟡 In Progress |
| TASK-116 | IndexedDB schema for offline data                       | High     | 🔴 Not Started |
| TASK-118 | Store data with timestamps in IndexedDB                 | High     | 🔴 Not Started |
| TASK-120 | Implement timestamp-based conflict resolution           | High     | 🔴 Not Started |
| TASK-121 | Server data wins if `updatedAt > local.updatedAt`       | High     | 🔴 Not Started |
| TASK-122 | Local data wins if `local.updatedAt > server.updatedAt` | High     | 🔴 Not Started |
| TASK-123 | Merge strategy for orders (always push local to server) | High     | 🔴 Not Started |
| TASK-124 | Background sync worker for periodic sync                | High     | 🔴 Not Started |
| TASK-125 | Auto-sync on network reconnect                          | High     | 🔴 Not Started |

---

## Sprint 7: Inventory & Receipt Enhancements

| Task ID  | Description                                           | Priority | Status         |
| -------- | ----------------------------------------------------- | -------- | -------------- |
| TASK-143 | Add `quantityType` field to Product model (UNIT, BOX) | Medium   | 🔴 Not Started |
| TASK-144 | Database migration for `quantityType`                 | Medium   | 🔴 Not Started |
| TASK-145 | Update product form with quantity type selector       | Medium   | 🔴 Not Started |
| TASK-146 | Display quantity type on product list                 | Medium   | 🔴 Not Started |
| TASK-147 | Update POS to show quantity type                      | Medium   | 🔴 Not Started |
| TASK-148 | Update receipts to show quantity type                 | Medium   | 🔴 Not Started |
| TASK-167 | Receipt customer details                              | Medium   | 🟡 In Progress |
| TASK-168 | Receipt fulfiller name                                | Medium   | 🟡 In Progress |
| TASK-170 | Display TIN on receipt if available                   | Medium   | 🟡 In Progress |

---

## Sprint 8: Reports & Mobile Responsiveness

| Task ID  | Description                                                 | Priority | Status         |
| -------- | ----------------------------------------------------------- | -------- | -------------- |
| TASK-175 | Add user filter to sales report                             | Medium   | 🔴 Not Started |
| TASK-176 | User search/selector in sales report                        | Medium   | 🔴 Not Started |
| TASK-177 | Backend endpoint: Sales by user ID                          | Medium   | 🔴 Not Started |
| TASK-178 | Display user-specific KPIs                                  | Medium   | 🔴 Not Started |
| TASK-179 | User performance metrics (orders, revenue, avg order value) | Medium   | 🔴 Not Started |
| TASK-180 | Export user report to CSV/PDF                               | Medium   | 🔴 Not Started |
| TASK-182 | POS mobile improvements (partial)                           | Medium   | 🟡 In Progress |
| TASK-181 | Audit all pages for mobile responsiveness                   | Medium   | 🔴 Not Started |
| TASK-183 | Fix product list for mobile (card view)                     | Medium   | 🔴 Not Started |
| TASK-184 | Fix dashboard for mobile (single column)                    | Medium   | 🔴 Not Started |
| TASK-185 | Fix modals for mobile (full screen on small devices)        | Medium   | 🔴 Not Started |
| TASK-186 | Increase touch targets (min 44px × 44px)                    | Medium   | 🔴 Not Started |
| TASK-187 | Test on iPhone (375px width)                                | Medium   | 🔴 Not Started |
| TASK-188 | Test on iPad (768px width)                                  | Medium   | 🔴 Not Started |
| TASK-189 | Test on Android tablet (1024px width)                       | Medium   | 🔴 Not Started |
| TASK-190 | Add responsive breakpoints documentation                    | Medium   | 🔴 Not Started |

---

## Sprint 9: Storefront & Marketer System

| Task ID  | Description                                                                   | Priority | Status         |
| -------- | ----------------------------------------------------------------------------- | -------- | -------------- |
| TASK-080 | Create customer signup page (`/signup`)                                       | High     | ✅ Completed   |
| TASK-081 | Implement signup form (username, email, password, firstName, lastName, phone) | High     | ✅ Completed   |
| TASK-082 | Backend signup endpoint for SHOPPER role only                                 | High     | 🔴 Not Started |
| TASK-083 | Add "Become a Marketer" button to shopper profile                             | Medium   | 🔴 Not Started |
| TASK-084 | Create marketer application modal                                             | Medium   | 🔴 Not Started |
| TASK-085 | Fix shopper profile page (currently 404)                                      | Medium   | ✅ Completed   |
| TASK-086 | Verify profile pages work for all roles                                       | Medium   | 🔴 Not Started |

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
| TASK-210 | Add theme customization settings (button color, menu highlight color) | High | 🔴 Not Started |
| TASK-211 | Add light/dark mode selection in settings with persisted preference | High | 🔴 Not Started |
| TASK-212 | Add receipt design selector in settings (3 templates) | High | 🔴 Not Started |
| TASK-213 | Implement receipt number prefix input in settings | High | 🔴 Not Started |
| TASK-214 | Update receipt label from "Served by" to "Salesperson" across templates | Medium | 🔴 Not Started |
| TASK-215 | Create and wire 3 receipt design templates for printing/display | High | 🔴 Not Started |

---

## Progress Tracking

| Sprint    | Total Tasks | Completed | In Progress | Not Started |
| --------- | ----------: | --------: | ----------: | ----------: |
| Sprint 1  |           1 |         1 |           0 |           0 |
| Sprint 2  |           1 |         1 |           0 |           0 |
| Sprint 3  |           1 |         1 |           0 |           0 |
| Sprint 4  |          11 |         8 |           3 |           0 |
| Sprint 5  |           6 |         5 |           1 |           0 |
| Sprint 6  |          11 |         3 |           2 |           6 |
| Sprint 7  |           9 |         0 |           3 |           6 |
| Sprint 8  |          14 |         0 |           1 |          13 |
| Sprint 9  |           6 |         3 |           0 |           3 |
| Sprint 10 |           4 |         4 |           0 |           0 |
| Sprint 11 |           6 |         0 |           0 |           6 |
| **Total** |      **69** |    **26** |      **10** |      **33** |

---

## Canonical Sources

- Detailed sprint-aligned backlog: `docs/tasks/task_list.md`
- Legacy historical task inventory: `docs/tasks/legacy-task-list.md`
- Sprint specs: `docs/specs/sprints/`
