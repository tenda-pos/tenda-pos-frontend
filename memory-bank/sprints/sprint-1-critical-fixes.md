# Sprint 1: Critical Fixes & Storefront

**Duration**: Week 1  
**Priority**: Critical  
**Status**: Ready to Start  
**Start Date**: TBD  
**End Date**: TBD  
**Completed**: 0/22 tasks  
**Progress**: 0%

---

## Sprint Goals

1. Make storefront visible as default landing page
2. Fix all 404 errors (Profile, Settings, Customer Registration)
3. Fix payment method icons
4. Establish user account page structure

---

## Tasks

### Storefront Visibility (Backend)

- [ ] **TASK-075**: Update router to make `/` route point to Storefront
  - **Component**: Backend - Routes
  - **Effort**: 1 hour
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - `/` route serves storefront page
    - Storefront accessible without authentication
    - Business settings loaded for branding

- [ ] **TASK-076**: Add onboarding completion check
  - **Component**: Backend - Middleware
  - **Effort**: 2 hours
  - **Dependencies**: TASK-075
  - **Acceptance Criteria**:
    - Check if setup is complete
    - Redirect to `/setup` if not complete
    - Allow storefront access after setup

### Storefront Visibility (Frontend)

- [ ] **TASK-077**: Add Login & Signup buttons to Storefront header
  - **Component**: Frontend - Storefront.vue
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Login button in top-right corner
    - Signup button next to Login
    - Both buttons styled consistently
    - Responsive on mobile

- [ ] **TASK-078**: Create Signup flow
  - **Component**: Frontend - Router
  - **Effort**: 1 hour
  - **Dependencies**: TASK-077
  - **Acceptance Criteria**:
    - Signup button redirects to `/signup`
    - Login button redirects to `/login`
    - Preserve return URL for post-auth redirect

- [ ] **TASK-079**: Update setup completion redirect
  - **Component**: Frontend - Setup.vue
  - **Effort**: 30 minutes
  - **Dependencies**: TASK-075
  - **Acceptance Criteria**:
    - Setup completion redirects to `/` instead of `/login`
    - Success message displayed
    - Storefront loads correctly

### User Account Pages (Frontend)

- [ ] **TASK-087**: Create `/profile` route and page component
  - **Component**: Frontend - Router, Profile.vue
  - **Effort**: 3 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Route registered in router
    - Profile.vue component created
    - Auth guard applied
    - Accessible from dropdown menu

- [ ] **TASK-088**: Profile page - Display user info
  - **Component**: Frontend - Profile.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-087
  - **Acceptance Criteria**:
    - Display name, email, phone, role
    - Display username
    - Display account creation date
    - Responsive layout

- [ ] **TASK-089**: Profile page - Edit profile form
  - **Component**: Frontend - Profile.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-088
  - **Acceptance Criteria**:
    - Edit firstName, lastName, phone
    - Email display only (not editable)
    - Form validation
    - Save button with loading state
    - Success/error toast notifications

- [ ] **TASK-090**: Profile page - Change password functionality
  - **Component**: Frontend - Profile.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-087
  - **Acceptance Criteria**:
    - Current password field
    - New password field
    - Confirm password field
    - Password strength indicator
    - Validation (min 8 chars, etc.)
    - Success/error notifications

- [ ] **TASK-091**: Profile page - MFA setup
  - **Component**: Frontend - Profile.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-087
  - **Acceptance Criteria**:
    - Show MFA status (enabled/disabled)
    - "Enable MFA" button if not enabled
    - Link to Settings for MFA management
    - Display backup codes if MFA enabled

- [ ] **TASK-092**: Profile page - PIN setup for cashiers
  - **Component**: Frontend - Profile.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-087
  - **Acceptance Criteria**:
    - Show PIN status for cashiers only
    - "Set PIN" or "Change PIN" button
    - PIN setup modal
    - 4-6 digit PIN validation

- [ ] **TASK-093**: Create role-specific settings pages
  - **Component**: Frontend - Settings routes
  - **Effort**: 4 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - `/settings` route created
    - Role-based content rendering
    - Auth guard applied
    - Accessible from dropdown menu

- [ ] **TASK-094**: Settings - Admin full access
  - **Component**: Frontend - Settings.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-093
  - **Acceptance Criteria**:
    - Admin sees all settings sections
    - Business settings
    - User management settings
    - System settings
    - Existing Settings.vue content preserved

- [ ] **TASK-095**: Settings - Cashier limited settings
  - **Component**: Frontend - Settings.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-093
  - **Acceptance Criteria**:
    - Cashier sees PIN settings
    - Cashier sees notification preferences
    - No access to business/system settings
    - Clear UI indicating limited access

- [ ] **TASK-096**: Settings - Shopper account settings
  - **Component**: Frontend - Settings.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-093
  - **Acceptance Criteria**:
    - Shopper sees account settings only
    - Email preferences
    - Notification settings
    - Privacy settings
    - No admin/business settings visible

- [ ] **TASK-097**: Fix dropdown navigation links
  - **Component**: Frontend - DashboardLayout.vue
  - **Effort**: 1 hour
  - **Dependencies**: TASK-087, TASK-093
  - **Acceptance Criteria**:
    - "Your Profile" links to `/profile`
    - "Settings" links to `/settings`
    - No 404 errors
    - Links work for all roles

### Critical Fixes (Frontend)

- [ ] **TASK-106**: Fix Bank Transfer icon
  - **Component**: Frontend - POS/Checkout components
  - **Effort**: 30 minutes
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Use `ti ti-building-bank` icon
    - Icon displays correctly
    - No rectangle placeholder

- [ ] **TASK-107**: Fix Cash icon
  - **Component**: Frontend - POS/Checkout components
  - **Effort**: 30 minutes
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Use `ti ti-cash` icon
    - Icon displays correctly
    - No rectangle placeholder

- [ ] **TASK-108**: Verify all payment method icons
  - **Component**: Frontend - POS/Checkout components
  - **Effort**: 1 hour
  - **Dependencies**: TASK-106, TASK-107
  - **Acceptance Criteria**:
    - All payment icons render correctly
    - Icons consistent across all views
    - Mobile Money icon verified
    - Card icon verified

### Critical Fixes (Backend)

- [ ] **TASK-172**: Create `/admin/customers` route and page
  - **Component**: Frontend - Router, Customers.vue
  - **Effort**: 4 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Route registered
    - Customers.vue component created
    - Admin auth guard applied
    - Page accessible from dashboard

- [ ] **TASK-173**: Customer list with registration date
  - **Component**: Frontend - Customers.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-172
  - **Acceptance Criteria**:
    - Display all SHOPPER role users
    - Show registration date
    - Show name, email, phone
    - Pagination support
    - Search functionality
    - Filter by status (active/inactive)

- [ ] **TASK-174**: Fix "Customer Registration" card link
  - **Component**: Frontend - Dashboard.vue
  - **Effort**: 30 minutes
  - **Dependencies**: TASK-172
  - **Acceptance Criteria**:
    - Card links to `/admin/customers`
    - No 404 error
    - Card click navigates correctly

---

## Sprint Metrics

**Total Tasks**: 22  
**Estimated Effort**: 42.5 hours  
**Average per Task**: ~2 hours

**By Component**:

- Backend: 2 tasks (3 hours)
- Frontend: 20 tasks (39.5 hours)

**By Priority**:

- Critical: 22 tasks

---

## Definition of Done

- [ ] All tasks completed and tested
- [ ] No 404 errors in navigation
- [ ] Storefront is default landing page
- [ ] Profile and Settings pages accessible
- [ ] Payment icons display correctly
- [ ] Customer Registration page works
- [ ] Code reviewed
- [ ] Unit tests passing
- [ ] E2E tests for critical paths
- [ ] Documentation updated
- [ ] Deployed to staging
- [ ] User acceptance testing completed

---

## Risks & Mitigation

**Risk**: Router conflicts with existing routes  
**Mitigation**: Test all routes after changes, update route guards

**Risk**: Settings page complexity for different roles  
**Mitigation**: Use role-based rendering, keep components modular

**Risk**: Profile page missing backend endpoints  
**Mitigation**: Verify all endpoints exist, create if needed

---

## Notes

- Focus on fixing 404 errors first (highest user impact)
- Payment icons are quick wins
- Profile/Settings pages are foundation for future features
- Storefront visibility enables customer signup flow
