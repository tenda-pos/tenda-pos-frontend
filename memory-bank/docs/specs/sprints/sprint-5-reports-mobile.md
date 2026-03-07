# Sprint 5: Reports & Mobile Responsiveness

**Duration**: Week 5  
**Priority**: Medium  
**Status**: Not Started  
**Start Date**: TBD  
**End Date**: TBD  
**Completed**: 0/16 tasks  
**Progress**: 0%

---

## Sprint Goals

1. Implement per-user sales reports for Admin
2. Add user search and performance metrics
3. Optimize all pages for mobile and tablet devices
4. Ensure touch-friendly UI across the application

---

## Tasks

### Dashboard Reports (Backend + Frontend)

- [ ] **TASK-175**: Add user filter to sales report
  - **Component**: Frontend - SalesReport.vue
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - User filter dropdown in sales report
    - Options: All Users, Specific User
    - Filter by role (Admin, Cashier, Marketer)
    - Clear filter option

- [ ] **TASK-176**: User search/selector in sales report
  - **Component**: Frontend - SalesReport.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-175
  - **Acceptance Criteria**:
    - Search input for user name
    - Autocomplete suggestions
    - Select user from dropdown
    - Display selected user name
    - Clear selection option

- [ ] **TASK-177**: Backend endpoint - Sales by user ID
  - **Component**: Backend - Reports module
  - **Effort**: 4 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - `GET /api/v1/reports/sales/by-user/:userId`
    - Query params: startDate, endDate
    - Return user-specific sales data
    - Include order count, revenue, avg order value
    - Filter by date range
    - Aggregate by day/week/month

- [ ] **TASK-178**: Display user-specific KPIs
  - **Component**: Frontend - SalesReport.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-177
  - **Acceptance Criteria**:
    - KPI cards for selected user
    - Total orders by user
    - Total revenue by user
    - Average order value
    - Comparison to overall average
    - Trend indicators (up/down)

- [ ] **TASK-179**: User performance metrics
  - **Component**: Frontend - SalesReport.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-178
  - **Acceptance Criteria**:
    - Orders per day/week/month
    - Revenue per day/week/month
    - Top products sold by user
    - Customer count (for marketers)
    - Performance chart (line/bar)
    - Export to CSV option

- [ ] **TASK-180**: Export user report to CSV/PDF
  - **Component**: Frontend - SalesReport.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-179
  - **Acceptance Criteria**:
    - Export button
    - CSV format option
    - PDF format option
    - Include all metrics
    - Filename: "sales-report-{user}-{date}.csv"
    - Download triggers automatically

### Mobile Responsiveness (Frontend)

- [ ] **TASK-181**: Audit all pages for mobile responsiveness
  - **Component**: Frontend - All pages
  - **Effort**: 4 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Test all pages on mobile (375px width)
    - Test all pages on tablet (768px width)
    - Document issues in spreadsheet
    - Prioritize fixes by severity
    - Create fix plan

- [ ] **TASK-182**: Fix POS UI for mobile (stacked layout)
  - **Component**: Frontend - POS.vue
  - **Effort**: 6 hours
  - **Dependencies**: TASK-181
  - **Acceptance Criteria**:
    - Product grid stacks on mobile
    - Cart becomes bottom sheet/drawer
    - Toggle between products and cart
    - Touch-friendly buttons
    - Larger tap targets
    - Swipe gestures for cart

- [ ] **TASK-183**: Fix product list for mobile (card view)
  - **Component**: Frontend - Products.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-181
  - **Acceptance Criteria**:
    - Table becomes card view on mobile
    - One product per card
    - Swipe actions (edit, delete)
    - Filters collapse into drawer
    - Search bar full width
    - Pagination at bottom

- [ ] **TASK-184**: Fix dashboard for mobile (single column)
  - **Component**: Frontend - Dashboard.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-181
  - **Acceptance Criteria**:
    - KPI cards stack vertically
    - Charts full width
    - Single column layout
    - Collapsible sections
    - Sticky header
    - Bottom navigation

- [ ] **TASK-185**: Fix modals for mobile (full screen on small devices)
  - **Component**: Frontend - All modals
  - **Effort**: 5 hours
  - **Dependencies**: TASK-181
  - **Acceptance Criteria**:
    - Modals full screen on mobile
    - Slide-up animation
    - Close button top-right
    - Scrollable content
    - Fixed footer for actions
    - Responsive form fields

- [ ] **TASK-186**: Increase touch targets (min 44px × 44px)
  - **Component**: Frontend - Global styles
  - **Effort**: 4 hours
  - **Dependencies**: TASK-181
  - **Acceptance Criteria**:
    - All buttons min 44px height
    - Icon buttons min 44px × 44px
    - Links have adequate padding
    - Form inputs min 44px height
    - Checkbox/radio min 24px
    - Spacing between targets

- [ ] **TASK-187**: Test on iPhone (375px width)
  - **Component**: Frontend - All pages
  - **Effort**: 3 hours
  - **Dependencies**: TASK-182, TASK-183, TASK-184, TASK-185, TASK-186
  - **Acceptance Criteria**:
    - Test on real iPhone or simulator
    - Test all critical flows
    - Login, POS, Products, Dashboard
    - Document any issues
    - Fix critical issues
    - Verify touch interactions

- [ ] **TASK-188**: Test on iPad (768px width)
  - **Component**: Frontend - All pages
  - **Effort**: 3 hours
  - **Dependencies**: TASK-182, TASK-183, TASK-184, TASK-185, TASK-186
  - **Acceptance Criteria**:
    - Test on real iPad or simulator
    - Test all critical flows
    - Verify tablet-optimized layouts
    - Two-column where appropriate
    - Document any issues
    - Fix critical issues

- [ ] **TASK-189**: Test on Android tablet (1024px width)
  - **Component**: Frontend - All pages
  - **Effort**: 3 hours
  - **Dependencies**: TASK-182, TASK-183, TASK-184, TASK-185, TASK-186
  - **Acceptance Criteria**:
    - Test on real Android tablet or emulator
    - Test all critical flows
    - Verify landscape and portrait
    - Document any issues
    - Fix critical issues
    - Verify touch interactions

- [ ] **TASK-190**: Add responsive breakpoints documentation
  - **Component**: Documentation
  - **Effort**: 2 hours
  - **Dependencies**: TASK-187, TASK-188, TASK-189
  - **Acceptance Criteria**:
    - Document breakpoints used
    - Mobile: < 640px
    - Tablet: 640px - 1024px
    - Desktop: > 1024px
    - Component-specific breakpoints
    - Best practices guide
    - Add to README

---

## Sprint Metrics

**Total Tasks**: 16  
**Estimated Effort**: 56 hours  
**Average per Task**: ~3.5 hours

**By Feature Area**:

- Dashboard Reports: 6 tasks (19 hours)
- Mobile Responsiveness: 10 tasks (37 hours)

**By Component**:

- Backend: 1 task (4 hours)
- Frontend: 14 tasks (50 hours)
- Documentation: 1 task (2 hours)

---

## Definition of Done

- [ ] All tasks completed and tested
- [ ] Per-user sales reports functional
- [ ] User search and filtering working
- [ ] Export to CSV/PDF working
- [ ] All pages responsive on mobile
- [ ] All pages responsive on tablet
- [ ] Touch targets meet accessibility standards
- [ ] Tested on real devices
- [ ] Code reviewed
- [ ] Unit tests passing
- [ ] E2E tests for reports
- [ ] Documentation updated
- [ ] Deployed to staging
- [ ] User acceptance testing completed

---

## Risks & Mitigation

**Risk**: Mobile testing on real devices unavailable  
**Mitigation**: Use browser dev tools, emulators, BrowserStack

**Risk**: Performance issues on mobile devices  
**Mitigation**: Optimize images, lazy loading, code splitting

**Risk**: Touch gestures conflicting with existing interactions  
**Mitigation**: Test thoroughly, provide visual feedback, fallback options

**Risk**: Reports endpoint performance with large datasets  
**Mitigation**: Pagination, caching, database indexing

---

## Testing Scenarios

1. **User Sales Report**
   - Select specific user
   - Set date range
   - View KPIs
   - View performance chart
   - Export to CSV
   - Export to PDF

2. **Mobile POS**
   - Add products to cart on mobile
   - Toggle between products and cart
   - Complete checkout
   - Verify touch targets
   - Test swipe gestures

3. **Mobile Product List**
   - View products on mobile
   - Search for product
   - Filter by category
   - Edit product (swipe action)
   - Delete product (swipe action)

4. **Tablet Dashboard**
   - View dashboard on iPad
   - Verify two-column layout
   - Test all widgets
   - Verify charts responsive
   - Test navigation

5. **Cross-Device Testing**
   - Test on iPhone 12 (375px)
   - Test on iPad Pro (1024px)
   - Test on Samsung tablet (768px)
   - Test landscape orientation
   - Test portrait orientation

---

## Mobile Optimization Checklist

### Performance

- [ ] Images optimized (WebP, lazy loading)
- [ ] Code splitting implemented
- [ ] Bundle size < 500KB
- [ ] First contentful paint < 2s
- [ ] Time to interactive < 3s

### Accessibility

- [ ] Touch targets min 44px × 44px
- [ ] Color contrast ratio > 4.5:1
- [ ] Font size min 16px
- [ ] Focus indicators visible
- [ ] Screen reader compatible

### UX

- [ ] No horizontal scrolling
- [ ] Pinch to zoom disabled on inputs
- [ ] Keyboard dismisses on submit
- [ ] Loading states visible
- [ ] Error messages clear

### Layout

- [ ] Responsive breakpoints defined
- [ ] Flexbox/Grid for layouts
- [ ] Mobile-first approach
- [ ] Viewport meta tag set
- [ ] Safe area insets respected

---

## Responsive Design Patterns

### Mobile (< 640px)

- Single column layout
- Full-width components
- Bottom sheets for modals
- Hamburger menu
- Stacked navigation

### Tablet (640px - 1024px)

- Two-column layout
- Sidebar navigation
- Larger modals (not full screen)
- Grid view for lists
- Floating action buttons

### Desktop (> 1024px)

- Multi-column layout
- Persistent sidebar
- Centered modals
- Table view for lists
- Hover interactions

---

## Notes

- Mobile responsiveness is critical for field operations
- Most users will access on tablets or phones
- Touch targets are accessibility requirement
- Test on real devices whenever possible
- Consider PWA-specific optimizations
- Document responsive patterns for future development
- User reports are high-value for admins
- Export functionality increases report utility
