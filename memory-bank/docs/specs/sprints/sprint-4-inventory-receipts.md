# Sprint 4: Inventory & Receipt Enhancements

**Duration**: Week 4  
**Priority**: Medium  
**Status**: Not Started  
**Start Date**: TBD  
**End Date**: TBD  
**Completed**: 0/29 tasks  
**Progress**: 0%

---

## Sprint Goals

1. Add quantity types (Unit/Box) to products
2. Implement per-product price adjustment
3. Add advanced stock adjustment modes
4. Enhance receipts with customer and marketer details

---

## Tasks

### Quantity Types (Backend + Frontend)

- [ ] **TASK-143**: Add `quantityType` field to Product model
  - **Component**: Backend - Prisma schema
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Add `quantityType` enum (UNIT, BOX)
    - Default to UNIT
    - Update Product model
    - Create migration file

- [ ] **TASK-144**: Database migration for `quantityType`
  - **Component**: Backend - Database
  - **Effort**: 1 hour
  - **Dependencies**: TASK-143
  - **Acceptance Criteria**:
    - Run `prisma migrate dev`
    - Migration applies successfully
    - Existing products default to UNIT
    - No data loss

- [ ] **TASK-145**: Update product form with quantity type selector
  - **Component**: Frontend - ProductForm.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-144
  - **Acceptance Criteria**:
    - Dropdown/radio for quantity type
    - Options: Unit, Box
    - Default to Unit
    - Save to backend
    - Validation

- [ ] **TASK-146**: Display quantity type on product list
  - **Component**: Frontend - Products.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-145
  - **Acceptance Criteria**:
    - Show quantity type in product list
    - Pluralize if quantity > 1
    - "5 Units" or "1 Unit"
    - "3 Boxes" or "1 Box"
    - Consistent formatting

- [ ] **TASK-147**: Update POS to show quantity type
  - **Component**: Frontend - POS.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-146
  - **Acceptance Criteria**:
    - Product cards show quantity type
    - Cart items show quantity type
    - "2 x Product Name (Units)"
    - Responsive design

- [ ] **TASK-148**: Update receipts to show quantity type
  - **Component**: Frontend - Receipt component
  - **Effort**: 2 hours
  - **Dependencies**: TASK-147
  - **Acceptance Criteria**:
    - Receipt line items show quantity type
    - Format: "2 Units @ $10.00"
    - Printed receipt includes type
    - Email receipt includes type

### Bulk Price Adjustment (Frontend)

- [ ] **TASK-149**: Add "Adjust Price - Bulk" and "Adjust Price - Single" buttons
  - **Component**: Frontend - Products.vue
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Two separate buttons
    - Show only when products selected
    - "Adjust Price - Bulk" button
    - "Adjust Price - Single" button
    - Disabled if no selection

- [ ] **TASK-150**: Show buttons only when products are selected
  - **Component**: Frontend - Products.vue
  - **Effort**: 1 hour
  - **Dependencies**: TASK-149
  - **Acceptance Criteria**:
    - Buttons hidden by default
    - Show when 1+ products selected
    - Update on selection change
    - Clear selection after adjustment

- [ ] **TASK-151**: "Adjust Price - Bulk" uses existing modal
  - **Component**: Frontend - Products.vue
  - **Effort**: 1 hour
  - **Dependencies**: TASK-149
  - **Acceptance Criteria**:
    - Click opens existing bulk adjustment modal
    - Modal shows selected product count
    - Applies same adjustment to all
    - Success/error notifications

- [ ] **TASK-152**: "Adjust Price - Single" creates new per-product modal
  - **Component**: Frontend - PerProductPriceModal.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-149
  - **Acceptance Criteria**:
    - New modal component created
    - Lists all selected products
    - One row per product
    - Scrollable if many products
    - Mobile-responsive

- [ ] **TASK-153**: Per-product modal lists each product
  - **Component**: Frontend - PerProductPriceModal.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-152
  - **Acceptance Criteria**:
    - Product name column
    - Current selling price column
    - Current cost price column
    - Current markup column
    - Editable fields for each product
    - Validation per row

- [ ] **TASK-154**: Per-product modal price fields
  - **Component**: Frontend - PerProductPriceModal.vue
  - **Effort**: 4 hours
  - **Dependencies**: TASK-153
  - **Acceptance Criteria**:
    - Selling Price input (editable)
    - Cost Price input (editable)
    - Markup input (editable)
    - Auto-calculate on change
    - Validation: prices > 0
    - Highlight changed values

- [ ] **TASK-155**: Per-product modal Cancel and Apply buttons
  - **Component**: Frontend - PerProductPriceModal.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-154
  - **Acceptance Criteria**:
    - Cancel button (close without saving)
    - Apply button (save all changes)
    - Loading state during save
    - Success/error notifications
    - Close modal on success

- [ ] **TASK-156**: Mobile-responsive design for per-product modal
  - **Component**: Frontend - PerProductPriceModal.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-152
  - **Acceptance Criteria**:
    - Stacked layout on mobile
    - Card view per product
    - Touch-friendly inputs
    - Scrollable list
    - Full-screen on small devices

### Stock Adjustment (Frontend)

- [ ] **TASK-157**: Add stock adjustment mode selector
  - **Component**: Frontend - StockAdjustmentModal.vue
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Mode selector (radio/dropdown)
    - Options: Increase/Decrease, Reset, Static
    - Default to Increase/Decrease
    - Show appropriate fields per mode

- [ ] **TASK-158**: Mode: Increase/Decrease (existing behavior)
  - **Component**: Frontend - StockAdjustmentModal.vue
  - **Effort**: 1 hour
  - **Dependencies**: TASK-157
  - **Acceptance Criteria**:
    - Existing functionality preserved
    - Input for quantity to add/remove
    - Positive = increase, Negative = decrease
    - Validation

- [ ] **TASK-159**: Mode: Reset (set all to 0)
  - **Component**: Frontend - StockAdjustmentModal.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-157
  - **Acceptance Criteria**:
    - "Reset" mode option
    - Confirmation dialog
    - Warning: "This will set stock to 0 for all selected products"
    - Set quantity to 0 for all
    - Success notification

- [ ] **TASK-160**: Mode: Static (set to specific number)
  - **Component**: Frontend - StockAdjustmentModal.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-157
  - **Acceptance Criteria**:
    - "Static" mode option
    - Input field for target quantity
    - Validation: must be >= 0
    - Set all selected products to this quantity
    - Success notification

- [ ] **TASK-161**: Update bulk stock adjustment modal with mode selector
  - **Component**: Frontend - StockAdjustmentModal.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-157, TASK-158, TASK-159, TASK-160
  - **Acceptance Criteria**:
    - Mode selector integrated
    - Conditional field rendering
    - All modes functional
    - Clear UI/UX
    - Help text for each mode

- [ ] **TASK-162**: Implement Reset logic
  - **Component**: Backend - Products service
  - **Effort**: 2 hours
  - **Dependencies**: TASK-159
  - **Acceptance Criteria**:
    - Bulk update endpoint supports reset
    - Set quantity to 0 for all product IDs
    - Update inventory records
    - Return success count

- [ ] **TASK-163**: Implement Static logic
  - **Component**: Backend - Products service
  - **Effort**: 2 hours
  - **Dependencies**: TASK-160
  - **Acceptance Criteria**:
    - Bulk update endpoint supports static value
    - Set quantity to specified value for all
    - Update inventory records
    - Return success count

### Receipt Enhancements (Backend + Frontend)

- [ ] **TASK-164**: Add `fulfilledBy` field to Order model
  - **Component**: Backend - Prisma schema
  - **Effort**: 1 hour
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Add `fulfilledBy` field (User ID)
    - Optional field
    - Relation to User model
    - Migration created

- [ ] **TASK-165**: Store fulfiller ID on order creation
  - **Component**: Backend - Orders service
  - **Effort**: 2 hours
  - **Dependencies**: TASK-164
  - **Acceptance Criteria**:
    - Get current user from request
    - Store user ID in `fulfilledBy`
    - Works for Admin and Cashier
    - Null for storefront orders

- [ ] **TASK-166**: Update receipt template with marketer section
  - **Component**: Frontend - Receipt component
  - **Effort**: 2 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - "Marketer" section if order has marketer
    - Display marketer name
    - Only show if `shoppedBy` is set
    - Formatted nicely

- [ ] **TASK-167**: Update receipt template with customer details
  - **Component**: Frontend - Receipt component
  - **Effort**: 3 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - "Customer" section
    - Customer name (from order or user)
    - Customer address (if available)
    - Customer phone (if available)
    - Customer TIN (if available)
    - Conditional rendering (show only if data exists)

- [ ] **TASK-168**: Update receipt template with fulfiller name
  - **Component**: Frontend - Receipt component
  - **Effort**: 2 hours
  - **Dependencies**: TASK-165
  - **Acceptance Criteria**:
    - "Served by" section at bottom
    - Display fulfiller name
    - Show role (Admin/Cashier)
    - Format: "Served by: John Doe (Cashier)"

- [ ] **TASK-169**: Add TIN field to customer/shopper profile
  - **Component**: Backend - User model, Frontend - Profile
  - **Effort**: 3 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Add `tinNumber` field to User model
    - Optional field
    - String type
    - Profile form includes TIN input
    - Validation (format check)
    - Save to database

- [ ] **TASK-170**: Display TIN on receipt if available
  - **Component**: Frontend - Receipt component
  - **Effort**: 1 hour
  - **Dependencies**: TASK-169
  - **Acceptance Criteria**:
    - Show TIN in customer section
    - Format: "TIN: 123-456-789"
    - Only show if TIN exists
    - Printed and email receipts

- [ ] **TASK-171**: Test receipt with all fields populated
  - **Component**: Frontend - Receipt component
  - **Effort**: 2 hours
  - **Dependencies**: TASK-166, TASK-167, TASK-168, TASK-170
  - **Acceptance Criteria**:
    - Create test order with all fields
    - Marketer name displays
    - Customer details display
    - TIN displays
    - Fulfiller name displays
    - Print preview looks good
    - Email receipt looks good

---

## Sprint Metrics

**Total Tasks**: 29  
**Estimated Effort**: 61 hours  
**Average per Task**: ~2.1 hours

**By Feature Area**:

- Quantity Types: 6 tasks (11 hours)
- Bulk Price Adjustment: 8 tasks (20 hours)
- Stock Adjustment: 7 tasks (13 hours)
- Receipt Enhancements: 8 tasks (17 hours)

**By Component**:

- Backend: 6 tasks (12 hours)
- Frontend: 23 tasks (49 hours)

---

## Definition of Done

- [ ] All tasks completed and tested
- [ ] Quantity types working correctly
- [ ] Per-product price adjustment functional
- [ ] Stock adjustment modes working
- [ ] Receipts show all required information
- [ ] Database migrations successful
- [ ] Code reviewed
- [ ] Unit tests passing
- [ ] E2E tests for inventory operations
- [ ] Documentation updated
- [ ] Deployed to staging
- [ ] User acceptance testing completed

---

## Risks & Mitigation

**Risk**: Database migration affecting existing products  
**Mitigation**: Backup database, test migration in staging first, rollback plan

**Risk**: Per-product modal performance with many products  
**Mitigation**: Pagination, virtual scrolling, limit selection to 50 products

**Risk**: Receipt layout breaking with all fields  
**Mitigation**: Responsive design, test with various data combinations

**Risk**: TIN validation complexity (country-specific)  
**Mitigation**: Simple format validation, allow flexibility

---

## Testing Scenarios

1. **Quantity Types**
   - Create product with Unit type
   - Create product with Box type
   - Display in list (plural/singular)
   - Show in POS
   - Show on receipt

2. **Per-Product Price Adjustment**
   - Select 10 products
   - Open per-product modal
   - Edit prices for each
   - Save and verify
   - Check mobile view

3. **Stock Adjustment Modes**
   - Increase/Decrease: Add 10 to selected
   - Reset: Set all to 0
   - Static: Set all to 50
   - Verify inventory updated

4. **Receipt Fields**
   - Order with marketer
   - Order with customer TIN
   - Order fulfilled by cashier
   - Verify all fields on receipt
   - Print and verify layout

---

## Notes

- Quantity types improve inventory accuracy
- Per-product adjustment saves time for bulk operations
- Stock adjustment modes cover common scenarios
- Receipt enhancements meet business requirements
- Consider adding quantity type to reports
- TIN field may need country-specific validation later
