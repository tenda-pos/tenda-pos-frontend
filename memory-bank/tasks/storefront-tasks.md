# Storefront Feature - Task List

**Feature**: Public E-commerce Storefront with Marketer System  
**Created**: 2026-02-28  
**Status**: Not Started  
**Priority**: High

---

## Task Breakdown

### PHASE 1: Backend Foundation

#### TASK-058: Environment Configuration ✅ READY
**Priority**: High  
**Estimated Time**: 30 minutes  
**Dependencies**: None

- [ ] Add `CART_EXPIRY_TIME` to `.env.example` (default: 604800000 = 7 days)
- [ ] Add `CART_EXPIRY_TIME` to docker-compose files
- [ ] Update cart cleanup service to use configurable expiry
- [ ] Document in README.md

**Files to Modify**:
- `.env.example`
- `docker-compose.dev.yml`
- `docker-compose.yml`
- `backend/src/cart/cart.service.ts`
- `README.md`

---

#### TASK-059: Public Storefront Endpoints ✅ READY
**Priority**: High  
**Estimated Time**: 3 hours  
**Dependencies**: None

- [ ] Create `backend/src/storefront/` module
- [ ] Create `StorefrontController`
- [ ] `GET /api/v1/storefront/products` - List products (with pagination, search, filters)
- [ ] `GET /api/v1/storefront/products/:id` - Product details
- [ ] `GET /api/v1/storefront/categories` - List categories
- [ ] Add rate limiting to public endpoints
- [ ] Add caching for product catalog
- [ ] Write unit tests

**Files to Create**:
- `backend/src/storefront/storefront.module.ts`
- `backend/src/storefront/storefront.controller.ts`
- `backend/src/storefront/storefront.service.ts`
- `backend/src/storefront/dto/storefront.dto.ts`

**Files to Modify**:
- `backend/src/app.module.ts`

---

#### TASK-060: Guest Checkout Implementation ✅ READY
**Priority**: High  
**Estimated Time**: 4 hours  
**Dependencies**: TASK-059

- [ ] Create `GuestCheckoutDto` with validation
- [ ] `POST /api/v1/storefront/checkout` endpoint
- [ ] Validate delivery type and address requirements
- [ ] Create order with guest details (no user account)
- [ ] Support optional authentication during checkout
- [ ] Generate order confirmation number
- [ ] Write unit tests

**Files to Create**:
- `backend/src/storefront/dto/guest-checkout.dto.ts`

**Files to Modify**:
- `backend/src/storefront/storefront.controller.ts`
- `backend/src/storefront/storefront.service.ts`
- `backend/src/orders/orders.service.ts` (add guest order support)

---

#### TASK-061: Marketer Checkout Enhancement ⚠️ PARTIALLY IMPLEMENTED
**Priority**: High  
**Estimated Time**: 3 hours  
**Dependencies**: TASK-060

**Note**: Marketer system already exists. Need to add checkout flow.

- [ ] Add `shoppedBy` and `shoppedFor` fields to Order model (check if exists)
- [ ] Create `MarketerCheckoutDto`
- [ ] `POST /api/v1/storefront/checkout/marketer` endpoint
- [ ] Validate marketer is approved
- [ ] Support existing customer selection
- [ ] Support new customer creation
- [ ] Auto-assign new customers to marketer
- [ ] Write unit tests

**Files to Create**:
- `backend/src/storefront/dto/marketer-checkout.dto.ts`

**Files to Modify**:
- `backend/prisma/schema.prisma` (add fields if needed)
- `backend/src/storefront/storefront.controller.ts`
- `backend/src/storefront/storefront.service.ts`
- `backend/src/customer-assignment/customer-assignment.service.ts`

---

#### TASK-062: Email Notification System ✅ READY
**Priority**: High  
**Estimated Time**: 4 hours  
**Dependencies**: TASK-060, TASK-061

- [ ] Create `OrderNotificationService`
- [ ] Email template: Order confirmation (shopper)
- [ ] Email template: New order alert (admin)
- [ ] Email template: Fulfillment notification (cashier)
- [ ] Email template: Order notification (customer - marketer orders)
- [ ] Integrate with existing email service
- [ ] Add email queue for reliability
- [ ] Write unit tests

**Files to Create**:
- `backend/src/notifications/order-notification.service.ts`
- `backend/src/notifications/templates/order-confirmation.hbs`
- `backend/src/notifications/templates/order-admin-alert.hbs`
- `backend/src/notifications/templates/order-cashier-notification.hbs`
- `backend/src/notifications/templates/order-customer-notification.hbs`

**Files to Modify**:
- `backend/src/storefront/storefront.service.ts`
- `backend/src/orders/orders.service.ts`

---

### PHASE 2: Frontend Storefront

#### TASK-063: Storefront View (Public Shopping Interface) ✅ READY
**Priority**: High  
**Estimated Time**: 6 hours  
**Dependencies**: TASK-059

- [ ] Create `frontend/src/views/Storefront.vue`
- [ ] Clone POS layout (product grid + cart sidebar)
- [ ] Add "Login" button in top-right corner
- [ ] Product grid with images, names, prices
- [ ] Category filter
- [ ] Search functionality
- [ ] Add to cart functionality
- [ ] Cart sidebar with item list and total
- [ ] Use business settings for branding
- [ ] Responsive design (mobile-friendly)
- [ ] No authentication required

**Files to Create**:
- `frontend/src/views/Storefront.vue`
- `frontend/src/components/storefront/ProductGrid.vue`
- `frontend/src/components/storefront/CartSidebar.vue`
- `frontend/src/components/storefront/StorefrontHeader.vue`

**Files to Modify**:
- `frontend/src/router/index.ts`

---

#### TASK-064: Cart Persistence (LocalStorage + IndexedDB) ✅ READY
**Priority**: High  
**Estimated Time**: 3 hours  
**Dependencies**: TASK-063

- [ ] Create `useStorefrontCart` composable
- [ ] Store cart in localStorage with expiry timestamp
- [ ] Fallback to IndexedDB for larger carts
- [ ] Sync with backend session on checkout
- [ ] Clear expired carts on load
- [ ] Persist across page reloads
- [ ] Handle cart merge on login
- [ ] Add cart item count badge

**Files to Create**:
- `frontend/src/composables/useStorefrontCart.ts`
- `frontend/src/stores/storefrontCart.ts`
- `frontend/src/utils/cartStorage.ts`

---

#### TASK-065: Guest Checkout Flow UI ✅ READY
**Priority**: High  
**Estimated Time**: 5 hours  
**Dependencies**: TASK-063, TASK-064

- [ ] Create `GuestCheckoutModal.vue`
- [ ] Form fields: First Name, Last Name, Email, Phone
- [ ] Delivery Type selector (Radio: Pickup/Delivery)
- [ ] Conditional delivery address field (textarea)
- [ ] Form validation (required fields, email format, phone format)
- [ ] Submit to backend checkout endpoint
- [ ] Success toast notification
- [ ] Order confirmation display
- [ ] Error handling

**Files to Create**:
- `frontend/src/components/storefront/GuestCheckoutModal.vue`
- `frontend/src/components/storefront/OrderConfirmation.vue`

---

#### TASK-066: Login During Checkout ✅ READY
**Priority**: Medium  
**Estimated Time**: 3 hours  
**Dependencies**: TASK-065

- [ ] Add "Already have an account? Login" link in checkout modal
- [ ] Create inline login form component
- [ ] Toast notifications:
  - Error: "Sorry, username and/or password is invalid"
  - Success: "Login successful, redirecting..."
- [ ] Prefill shipping info if user has saved address
- [ ] Merge guest cart with user cart on login
- [ ] Redirect to checkout completion after login

**Files to Create**:
- `frontend/src/components/storefront/InlineLoginForm.vue`

**Files to Modify**:
- `frontend/src/components/storefront/GuestCheckoutModal.vue`
- `frontend/src/stores/auth.ts` (add toast notifications)

---

#### TASK-067: Marketer Checkout Flow UI ⚠️ DEPENDS ON BACKEND
**Priority**: High  
**Estimated Time**: 5 hours  
**Dependencies**: TASK-061, TASK-065

- [ ] Create `MarketerCheckoutModal.vue`
- [ ] "Shopping for someone" checkbox
- [ ] Customer selector dropdown (existing assigned customers)
- [ ] "Add new customer" option
- [ ] New customer form (same fields as guest checkout)
- [ ] Auto-assignment notification toast
- [ ] Submit to marketer checkout endpoint
- [ ] Order confirmation with customer details
- [ ] Show marketer badge in header when logged in as marketer

**Files to Create**:
- `frontend/src/components/storefront/MarketerCheckoutModal.vue`
- `frontend/src/components/storefront/CustomerSelector.vue`

---

### PHASE 3: Marketer Application UI

#### TASK-068: Shopper Profile & Marketer Application ⚠️ DEPENDS ON BACKEND
**Priority**: Medium  
**Estimated Time**: 4 hours  
**Dependencies**: None (backend already exists)

- [ ] Create `frontend/src/views/shopper/Profile.vue`
- [ ] Display user information
- [ ] Add "Become a Marketer" button
- [ ] Application form modal (reason for applying)
- [ ] Application status display:
  - Pending: "Your application is under review"
  - Approved: "You are an approved marketer"
  - Rejected: "Your application was rejected"
- [ ] Hide button if already marketer
- [ ] Show assigned customers list (if marketer)

**Files to Create**:
- `frontend/src/views/shopper/Profile.vue`
- `frontend/src/components/shopper/MarketerApplicationModal.vue`
- `frontend/src/components/shopper/AssignedCustomersList.vue`

**Files to Modify**:
- `frontend/src/router/index.ts`

---

#### TASK-069: Admin Marketer Management UI ⚠️ DEPENDS ON BACKEND
**Priority**: Medium  
**Estimated Time**: 5 hours  
**Dependencies**: None (backend already exists)

- [ ] Update `frontend/src/views/admin/Shoppers.vue`
- [ ] Add "Marketer" badge/tag for approved marketers
- [ ] Add filter: "Show only marketers"
- [ ] Add "View Customers" action for marketers
- [ ] Create customer assignment modal
- [ ] Assign customer to marketer UI
- [ ] Unassign customer from marketer UI
- [ ] Revoke marketer status action (with confirmation)
- [ ] Show marketer application status in shopper details

**Files to Modify**:
- `frontend/src/views/admin/Shoppers.vue`

**Files to Create**:
- `frontend/src/components/admin/MarketerBadge.vue`
- `frontend/src/components/admin/CustomerAssignmentModal.vue`
- `frontend/src/components/admin/MarketerCustomersList.vue`

---

#### TASK-070: Admin Marketer Settings ⚠️ DEPENDS ON BACKEND
**Priority**: Low  
**Estimated Time**: 3 hours  
**Dependencies**: None (backend already exists)

- [ ] Create `frontend/src/views/admin/MarketerSettings.vue`
- [ ] Toggle: Automatic vs Manual approval
- [ ] Save settings to backend
- [ ] Pending applications list (if manual mode)
- [ ] Approve/Reject actions
- [ ] Application history table
- [ ] Statistics: Total marketers, pending applications, etc.

**Files to Create**:
- `frontend/src/views/admin/MarketerSettings.vue`
- `frontend/src/components/admin/PendingApplicationsList.vue`

**Files to Modify**:
- `frontend/src/router/index.ts`

---

### PHASE 4: Routing & Integration

#### TASK-071: Update Routing & Navigation ✅ READY
**Priority**: High  
**Estimated Time**: 2 hours  
**Dependencies**: TASK-063

- [ ] Add `/` route → Storefront (public, no auth)
- [ ] Add `/shop` route → Storefront (alias)
- [ ] Update `/login` route → Login page
- [ ] Add `/shopper/profile` route → Shopper profile (auth: SHOPPER)
- [ ] Add `/admin/marketers` route → Marketer management (auth: ADMIN)
- [ ] Add `/admin/marketer-settings` route → Settings (auth: ADMIN)
- [ ] Update setup completion redirect: `/login` → `/`
- [ ] Add navigation guards for role-based access

**Files to Modify**:
- `frontend/src/router/index.ts`
- `frontend/src/views/Setup.vue` (redirect after setup)
- `frontend/src/layouts/DashboardLayout.vue` (add marketer menu items)

---

#### TASK-072: Business Settings Integration ✅ READY
**Priority**: Medium  
**Estimated Time**: 1 hour  
**Dependencies**: TASK-063

- [ ] Use business name in storefront header
- [ ] Use business logo in storefront
- [ ] Use business colors/theme (if configured)
- [ ] Display business contact info in footer
- [ ] Show business address in checkout (for pickup option)

**Files to Modify**:
- `frontend/src/views/Storefront.vue`
- `frontend/src/components/storefront/StorefrontHeader.vue`
- `frontend/src/components/storefront/StorefrontFooter.vue`

---

### PHASE 5: Testing & Polish

#### TASK-073: End-to-End Testing ✅ READY
**Priority**: High  
**Estimated Time**: 6 hours  
**Dependencies**: All above tasks

- [ ] Test guest shopping flow (browse → cart → checkout)
- [ ] Test cart persistence (reload, expiry)
- [ ] Test login during checkout
- [ ] Test authenticated shopper checkout
- [ ] Test marketer application flow
- [ ] Test marketer checkout (existing customer)
- [ ] Test marketer checkout (new customer)
- [ ] Test admin customer assignment
- [ ] Test admin marketer revocation
- [ ] Test email notifications (all types)
- [ ] Test mobile responsiveness
- [ ] Test cross-browser compatibility

**Test Cases to Write**:
- Guest checkout with local pickup
- Guest checkout with home delivery
- Login during checkout
- Marketer shopping for existing customer
- Marketer shopping for new customer
- Auto-approval flow
- Manual approval flow
- Customer assignment/unassignment
- Cart expiry

---

#### TASK-074: Performance Optimization ✅ READY
**Priority**: Medium  
**Estimated Time**: 3 hours  
**Dependencies**: TASK-073

- [ ] Add product catalog caching (Redis)
- [ ] Optimize product images (lazy loading, WebP)
- [ ] Add virtual scrolling for large product lists
- [ ] Debounce cart updates
- [ ] Optimize database queries (add indexes)
- [ ] Add rate limiting to public endpoints
- [ ] Compress API responses
- [ ] Lighthouse audit (target: 90+ score)

---

#### TASK-075: Security Audit ✅ READY
**Priority**: High  
**Estimated Time**: 2 hours  
**Dependencies**: TASK-073

- [ ] Review public endpoint security
- [ ] Test rate limiting effectiveness
- [ ] Validate input sanitization
- [ ] Test session security
- [ ] Review marketer verification logic
- [ ] Test CSRF protection
- [ ] Review email injection prevention
- [ ] Test SQL injection prevention (Prisma)

---

#### TASK-076: Documentation ✅ READY
**Priority**: Medium  
**Estimated Time**: 2 hours  
**Dependencies**: All above tasks

- [ ] Update README with storefront features
- [ ] Document environment variables
- [ ] Document API endpoints (Swagger)
- [ ] Create user guide for shoppers
- [ ] Create user guide for marketers
- [ ] Create admin guide for marketer management
- [ ] Update changelog

**Files to Modify**:
- `README.md`
- `memory-bank/changelog.md`
- `memory-bank/tech-stack.md`

---

## Summary

**Total Tasks**: 19  
**Estimated Total Time**: 60-70 hours  
**Phases**: 5

### Priority Breakdown
- **High Priority**: 12 tasks (Backend foundation, Storefront UI, Routing)
- **Medium Priority**: 5 tasks (Login during checkout, Marketer UI, Settings)
- **Low Priority**: 2 tasks (Admin settings, Documentation)

### Dependency Chain
1. Start with backend (TASK-058 → TASK-062)
2. Build frontend storefront (TASK-063 → TASK-067)
3. Add marketer UI (TASK-068 → TASK-070)
4. Integrate routing (TASK-071 → TASK-072)
5. Test and polish (TASK-073 → TASK-076)

### Quick Wins (Can Start Immediately)
- TASK-058: Environment configuration
- TASK-059: Public storefront endpoints
- TASK-063: Storefront view
- TASK-071: Update routing

### Blockers
- TASK-067, TASK-068, TASK-069, TASK-070 depend on backend marketer endpoints (already exist)
- TASK-061 requires database schema update (check if fields exist)

---

## Next Steps

1. Review this task list with the team
2. Prioritize tasks based on business needs
3. Assign tasks to developers
4. Set up project tracking (GitHub Projects, Jira, etc.)
5. Begin with TASK-058 (Environment configuration)
6. Run daily standups to track progress
7. Schedule code reviews for each completed task
8. Plan demo sessions after each phase
