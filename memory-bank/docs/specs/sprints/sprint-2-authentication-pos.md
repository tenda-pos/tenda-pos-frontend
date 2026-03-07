# Sprint 2: Authentication & POS Enhancements

**Duration**: Week 2  
**Priority**: High  
**Status**: In Progress  
**Start Date**: TBD  
**End Date**: TBD  
**Completed**: 0/21 tasks

---

## Sprint Goals

1. Enable customer signup functionality
2. Implement marketer application flow
3. Add POS price editing and discount features
4. Implement smart caching and logout strategy

---

## Tasks

### Customer Signup & Marketer Application (Backend)

- [ ] **TASK-082**: Backend signup endpoint for SHOPPER role
  - **Component**: Backend - Auth module
  - **Effort**: 3 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - `POST /api/v1/auth/signup` endpoint
    - Create user with SHOPPER role only
    - Validate username uniqueness
    - Validate email format
    - Hash password with bcrypt
    - Return JWT token
    - Send welcome email

### Customer Signup & Marketer Application (Frontend)

- [ ] **TASK-080**: Create customer signup page
  - **Component**: Frontend - Signup.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-082
  - **Acceptance Criteria**:
    - `/signup` route created
    - Signup form component
    - No auth guard (public page)
    - Redirect to storefront after signup

- [ ] **TASK-081**: Implement signup form
  - **Component**: Frontend - Signup.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-080
  - **Acceptance Criteria**:
    - Fields: username, email, password, confirm password, firstName, lastName, phone
    - Form validation (all fields required except lastName)
    - Password strength indicator
    - Password match validation
    - Email format validation
    - Username availability check
    - Submit button with loading state
    - Success/error toast notifications
    - Link to login page

- [ ] **TASK-083**: Add "Become a Marketer" button to shopper profile
  - **Component**: Frontend - Profile.vue
  - **Effort**: 2 hours
  - **Dependencies**: Sprint 1 - TASK-087
  - **Acceptance Criteria**:
    - Button visible for SHOPPER role only
    - Hidden if already marketer (APPROVED status)
    - Show application status if PENDING
    - Show rejection reason if REJECTED
    - Button opens application modal

- [ ] **TASK-084**: Create marketer application modal
  - **Component**: Frontend - MarketerApplicationModal.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-083
  - **Acceptance Criteria**:
    - Application form (reason for applying, experience, etc.)
    - Submit button
    - Loading state during submission
    - Success message after submission
    - Status changes to PENDING
    - Toast notification on success/error

- [ ] **TASK-085**: Fix shopper profile page
  - **Component**: Frontend - Profile.vue
  - **Effort**: 2 hours
  - **Dependencies**: Sprint 1 - TASK-087
  - **Acceptance Criteria**:
    - Shopper can access `/profile`
    - No 404 error
    - Profile displays correctly for shoppers
    - Edit functionality works

- [ ] **TASK-086**: Verify profile pages work for all roles
  - **Component**: Frontend - Profile.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-085
  - **Acceptance Criteria**:
    - Admin profile works
    - Cashier profile works
    - Shopper profile works
    - Role-specific features display correctly
    - No errors in console

### POS Enhancements (Frontend)

- [ ] **TASK-098**: Add "Edit Price" button to cart items
  - **Component**: Frontend - POS.vue, Cart component
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Edit icon/button on each cart item
    - Button visible on hover (desktop)
    - Button always visible (mobile)
    - Clicking opens price edit modal

- [ ] **TASK-099**: Price edit modal with validation
  - **Component**: Frontend - PriceEditModal.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-098
  - **Acceptance Criteria**:
    - Modal shows product name and current price
    - Input field for new price
    - Validation: must be > 0
    - Warning: "This only affects this checkout"
    - Cancel and Save buttons
    - Loading state on save

- [ ] **TASK-100**: Store custom price in cart item
  - **Component**: Frontend - Cart store
  - **Effort**: 2 hours
  - **Dependencies**: TASK-099
  - **Acceptance Criteria**:
    - Cart item has `customPrice` field
    - Original price preserved in `product.sellingPrice`
    - Custom price used if set
    - Custom price indicator on cart item
    - Reset to original price option

- [ ] **TASK-101**: Calculate subtotal using custom prices
  - **Component**: Frontend - Cart store
  - **Effort**: 2 hours
  - **Dependencies**: TASK-100
  - **Acceptance Criteria**:
    - Subtotal uses custom price if set
    - Falls back to product price if no custom price
    - Total calculation correct
    - Receipt shows custom prices

- [ ] **TASK-102**: Add "Apply Discount" button above subtotal
  - **Component**: Frontend - POS.vue, Cart component
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Button positioned above subtotal
    - Disabled if cart is empty
    - Opens discount modal on click
    - Shows current discount if applied

- [ ] **TASK-103**: Discount modal - Percentage or Fixed value
  - **Component**: Frontend - DiscountModal.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-102
  - **Acceptance Criteria**:
    - Toggle: Percentage or Fixed amount
    - Input field for discount value
    - Percentage: 0-100 validation
    - Fixed: must be < subtotal
    - Preview of final total
    - Cancel and Apply buttons
    - Remove discount option if already applied

- [ ] **TASK-104**: Apply discount to subtotal calculation
  - **Component**: Frontend - Cart store
  - **Effort**: 3 hours
  - **Dependencies**: TASK-103
  - **Acceptance Criteria**:
    - Store discount type and value
    - Calculate discount amount
    - Apply to subtotal
    - Display discount line in cart
    - Final total = subtotal - discount
    - Discount persists during checkout session

- [ ] **TASK-105**: Display discount on receipt
  - **Component**: Frontend - Receipt component
  - **Effort**: 2 hours
  - **Dependencies**: TASK-104
  - **Acceptance Criteria**:
    - Subtotal line
    - Discount line (with type and value)
    - Final total line
    - Discount shown on printed receipt
    - Discount saved in order record

### Caching & Logout Strategy (Frontend)

- [ ] **TASK-109**: Add logout reason tracking
  - **Component**: Frontend - Auth store
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - `logoutReason` field in auth store
    - Enum: USER_INITIATED, SESSION_EXPIRED, FORCED
    - Set reason on logout
    - Pass reason to logout function

- [ ] **TASK-110**: Create cache clearing utility
  - **Component**: Frontend - Utils
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - `clearCache()` function
    - Clears all localStorage keys
    - Clears sessionStorage
    - Clears cookies (if possible)
    - Returns success/failure

- [ ] **TASK-111**: Clear localStorage on user logout
  - **Component**: Frontend - Auth store
  - **Effort**: 1 hour
  - **Dependencies**: TASK-109, TASK-110
  - **Acceptance Criteria**:
    - Call `clearCache()` on USER_INITIATED logout
    - Preserve auth-related keys
    - Clear cart data
    - Clear cached products
    - Toast notification: "Logged out successfully"

- [ ] **TASK-112**: Clear session cookies on user logout
  - **Component**: Frontend - Auth store
  - **Effort**: 2 hours
  - **Dependencies**: TASK-111
  - **Acceptance Criteria**:
    - Remove auth cookies
    - Remove session cookies
    - Preserve essential cookies (preferences)
    - Works across all browsers

- [ ] **TASK-113**: Preserve cache on session expiration
  - **Component**: Frontend - Auth store
  - **Effort**: 1 hour
  - **Dependencies**: TASK-109
  - **Acceptance Criteria**:
    - Do NOT call `clearCache()` on SESSION_EXPIRED
    - Only clear auth tokens
    - Preserve cart data
    - Preserve cached products
    - Toast: "Session expired. Please log in again."

- [ ] **TASK-114**: Add logout reason to auth store
  - **Component**: Frontend - Auth store
  - **Effort**: 1 hour
  - **Dependencies**: TASK-109
  - **Acceptance Criteria**:
    - `lastLogoutReason` state variable
    - Updated on every logout
    - Accessible for debugging
    - Logged to console in dev mode

---

## Sprint Metrics

**Total Tasks**: 21  
**Estimated Effort**: 51 hours  
**Average per Task**: ~2.4 hours

**By Component**:

- Backend: 1 task (3 hours)
- Frontend: 20 tasks (48 hours)

**By Feature Area**:

- Customer Signup: 6 tasks (17 hours)
- POS Enhancements: 8 tasks (20 hours)
- Caching Strategy: 6 tasks (9 hours)

---

## Definition of Done

- [ ] All tasks completed and tested
- [ ] Customers can signup successfully
- [ ] Marketer application flow works
- [ ] POS price editing functional
- [ ] Discount system working
- [ ] Logout clears cache appropriately
- [ ] Session expiration preserves data
- [ ] Code reviewed
- [ ] Unit tests passing
- [ ] E2E tests for signup and POS flows
- [ ] Documentation updated
- [ ] Deployed to staging
- [ ] User acceptance testing completed

---

## Risks & Mitigation

**Risk**: Signup endpoint security vulnerabilities  
**Mitigation**: Implement rate limiting, CAPTCHA, email verification

**Risk**: Custom prices breaking order calculations  
**Mitigation**: Thorough testing of all calculation paths, validation

**Risk**: Cache clearing affecting user experience  
**Mitigation**: Clear communication, preserve essential data

**Risk**: Discount logic complexity  
**Mitigation**: Unit tests for all discount scenarios, edge case handling

---

## Notes

- Signup flow is critical for customer acquisition
- POS enhancements directly impact daily operations
- Caching strategy improves security and UX
- Test discount edge cases (100% discount, discount > subtotal, etc.)
- Consider adding discount authorization for cashiers
