# Storefront Implementation Plan

**Feature**: Public E-commerce Storefront with Marketer System  
**Status**: Planning Phase  
**Created**: 2026-02-28  
**Priority**: High

---

## Overview

Create a public-facing e-commerce storefront that allows customers to browse products, add items to cart, and checkout without authentication. The system includes a marketer program where shoppers can apply to become marketers and shop on behalf of customers.

---

## Current State Analysis

### ✅ Already Implemented (Backend)

1. **Marketer System** (`backend/src/marketer/`)
   - Application submission (`ApplyForMarketerDto`)
   - Auto/Manual approval settings
   - Application review endpoints
   - Marketer status tracking (`PENDING`, `APPROVED`, `REJECTED`)

2. **Customer Assignment** (`backend/src/customer-assignment/`)
   - Assign customers to marketers (admin)
   - Batch assignment support
   - Unassign functionality
   - View marketer's customers
   - View customer's marketers

3. **Cart System** (`backend/src/cart/`)
   - Session-based cart management
   - Cart item CRUD operations
   - Cart sync and merge
   - Expired cart cleanup

4. **Order System** (`backend/src/orders/`)
   - Order creation and management
   - Order status tracking
   - Payment processing

### ⚠️ Needs Enhancement

1. **Cart Persistence**
   - Add `CART_EXPIRY_TIME` environment variable (default: 7 days)
   - Implement configurable cart expiration

2. **Email Notifications**
   - Order confirmation to shopper
   - Order notification to admin
   - Order notification to cashier
   - Order notification to customer (for marketer orders)

3. **Guest Checkout**
   - Create public checkout endpoint
   - Collect shopper details without authentication
   - Support delivery options (Local Pickup, Home Delivery)

4. **Marketer Shopping Flow**
   - "Shopping for someone" option during checkout
   - Customer selection from assigned list
   - New customer creation during checkout
   - Auto-assignment of new customers to marketer

### ❌ Not Implemented

1. **Public Storefront Endpoints**
   - Public product listing
   - Public product details
   - Public cart management (session-based)
   - Public checkout

2. **Frontend Storefront View**
   - Public product catalog
   - Shopping cart UI
   - Guest checkout flow
   - Login during checkout
   - Marketer checkout flow

---

## Architecture Design

### Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                      STOREFRONT VIEW                         │
│  (Public - No Authentication Required)                       │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    SHOPPING FLOW                             │
│  1. Browse Products (Public API)                             │
│  2. Add to Cart (Session/LocalStorage)                       │
│  3. Checkout Options:                                        │
│     a) Guest Checkout                                        │
│     b) Login During Checkout                                 │
│     c) Marketer Checkout (Shopping for Someone)              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  CHECKOUT PROCESS                            │
│                                                              │
│  Guest/Shopper:                                              │
│  ├─ First Name, Last Name                                    │
│  ├─ Email, Phone                                             │
│  ├─ Delivery Type (Pickup/Delivery)                          │
│  └─ Delivery Address (if Home Delivery)                      │
│                                                              │
│  Marketer (Shopping for Someone):                            │
│  ├─ Select Existing Customer OR                              │
│  ├─ Enter New Customer Details                               │
│  └─ Auto-assign to Marketer                                  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  ORDER CREATION                              │
│                                                              │
│  Email Notifications:                                        │
│  ├─ Shopper (order confirmation)                             │
│  ├─ Admin (new order alert)                                  │
│  ├─ Cashier (fulfillment notification)                       │
│  └─ Customer (if marketer order with email)                  │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema (Existing)

```prisma
model User {
  id              String          @id @default(uuid())
  role            UserRole        // ADMIN, CASHIER, SHOPPER
  marketerStatus  MarketerStatus? // null, PENDING, APPROVED, REJECTED
  
  // Marketer relationships
  customersAssigned CustomerAssignment[] @relation("MarketerAssignments")
  marketersAssigned CustomerAssignment[] @relation("CustomerAssignments")
}

model CustomerAssignment {
  id          String   @id @default(uuid())
  marketerId  String
  customerId  String
  assignedBy  String
  assignedAt  DateTime @default(now())
  
  marketer    User @relation("MarketerAssignments", fields: [marketerId])
  customer    User @relation("CustomerAssignments", fields: [customerId])
  assignedByUser User @relation("AssignedBy", fields: [assignedBy])
}

model Order {
  // Existing fields
  deliveryType    String? // "LOCAL_PICKUP" | "HOME_DELIVERY"
  deliveryAddress String?
  shoppedBy       String? // Marketer ID if shopping for someone
  shoppedFor      String? // Customer ID if shopping for someone
}
```

---

## Implementation Tasks

### Phase 1: Backend Foundation (Priority: High)

#### Task 1.1: Environment Configuration
- [ ] Add `CART_EXPIRY_TIME` to `.env` (default: 604800000 = 7 days in ms)
- [ ] Update cart cleanup job to use configurable expiry time
- [ ] Document in README

#### Task 1.2: Public Storefront Endpoints
- [ ] Create `StorefrontController` (`backend/src/storefront/`)
- [ ] `GET /api/v1/storefront/products` - List all active products
- [ ] `GET /api/v1/storefront/products/:id` - Product details
- [ ] `GET /api/v1/storefront/categories` - List categories
- [ ] No authentication required - public endpoints

#### Task 1.3: Guest Checkout
- [ ] Create `GuestCheckoutDto` with shopper details
- [ ] `POST /api/v1/storefront/checkout` - Guest checkout endpoint
- [ ] Validate delivery type and address requirements
- [ ] Create order with guest shopper details
- [ ] Support optional login during checkout

#### Task 1.4: Marketer Checkout Enhancement
- [ ] Add `shoppedBy` and `shoppedFor` fields to Order model (if not exists)
- [ ] Create `MarketerCheckoutDto` with customer selection
- [ ] `POST /api/v1/storefront/checkout/marketer` - Marketer checkout
- [ ] Auto-assign new customers to marketer
- [ ] Validate marketer is approved before allowing checkout

#### Task 1.5: Email Notifications
- [ ] Create `OrderNotificationService`
- [ ] Template: Order confirmation (shopper)
- [ ] Template: New order alert (admin)
- [ ] Template: Fulfillment notification (cashier)
- [ ] Template: Order notification (customer for marketer orders)
- [ ] Integrate with existing email service

### Phase 2: Frontend Storefront (Priority: High)

#### Task 2.1: Storefront View
- [ ] Create `frontend/src/views/Storefront.vue`
- [ ] Clone POS layout (product grid + cart sidebar)
- [ ] Add "Login" button in top-right corner
- [ ] Make publicly accessible (no auth guard)
- [ ] Use business settings for branding

#### Task 2.2: Cart Persistence
- [ ] Create `useStorefrontCart` composable
- [ ] Store cart in localStorage with expiry timestamp
- [ ] Sync with backend session on checkout
- [ ] Clear expired carts on load
- [ ] Persist across page reloads

#### Task 2.3: Guest Checkout Flow
- [ ] Create `GuestCheckoutModal.vue`
- [ ] Form: First Name, Last Name, Email, Phone
- [ ] Delivery Type selector (Pickup/Delivery)
- [ ] Conditional delivery address field
- [ ] Validation and submission
- [ ] Success toast and order confirmation

#### Task 2.4: Login During Checkout
- [ ] Add "Already have an account? Login" link in checkout modal
- [ ] Create inline login form
- [ ] Toast notifications:
  - Error: "Sorry, username and/or password is invalid"
  - Success: "Login successful, redirecting..."
- [ ] Prefill shipping info if logged in
- [ ] Redirect to checkout completion

#### Task 2.5: Marketer Checkout Flow
- [ ] Create `MarketerCheckoutModal.vue`
- [ ] "Shopping for someone" checkbox
- [ ] Customer selector (existing assigned customers)
- [ ] "Add new customer" option
- [ ] New customer form (same as guest checkout)
- [ ] Auto-assignment notification

### Phase 3: Marketer Application UI (Priority: Medium)

#### Task 3.1: Shopper Profile Enhancement
- [ ] Create `frontend/src/views/shopper/Profile.vue`
- [ ] Add "Become a Marketer" button
- [ ] Application form modal
- [ ] Application status display (Pending/Approved/Rejected)
- [ ] Hide button if already marketer

#### Task 3.2: Admin Marketer Management
- [ ] Update `frontend/src/views/admin/Shoppers.vue`
- [ ] Add "Marketer" badge/tag for approved marketers
- [ ] Filter: Show only marketers
- [ ] View marketer's assigned customers
- [ ] Assign/unassign customers UI
- [ ] Revoke marketer status action

#### Task 3.3: Marketer Settings
- [ ] Create `frontend/src/views/admin/MarketerSettings.vue`
- [ ] Toggle: Automatic vs Manual approval
- [ ] Pending applications list (if manual)
- [ ] Approve/Reject actions
- [ ] Application history

### Phase 4: Routing & Navigation (Priority: High)

#### Task 4.1: Update Router
- [ ] Add `/` route → Storefront (public)
- [ ] Add `/shop` route → Storefront (alias)
- [ ] Add `/login` route → Login page
- [ ] Add `/shopper/profile` route → Shopper profile
- [ ] Update setup redirect to `/` instead of `/login`

#### Task 4.2: Navigation Guards
- [ ] Storefront: No auth required
- [ ] Shopper profile: Require SHOPPER role
- [ ] Admin marketer management: Require ADMIN role

---

## Testing Checklist

### Guest Shopping Flow
- [ ] Browse products without login
- [ ] Add items to cart
- [ ] Cart persists on page reload
- [ ] Cart expires after configured time
- [ ] Guest checkout with local pickup
- [ ] Guest checkout with home delivery
- [ ] Email notifications sent correctly

### Authenticated Shopper Flow
- [ ] Login during checkout
- [ ] Shipping info prefilled if exists
- [ ] Order history visible in profile
- [ ] Apply to become marketer
- [ ] Application status updates

### Marketer Flow
- [ ] Approved marketer can shop for someone
- [ ] Select existing assigned customer
- [ ] Add new customer during checkout
- [ ] New customer auto-assigned to marketer
- [ ] Email sent to customer (if email provided)
- [ ] View assigned customers in profile

### Admin Flow
- [ ] View all shoppers with marketer tags
- [ ] Assign customer to marketer
- [ ] Unassign customer from marketer
- [ ] View marketer's customers
- [ ] Revoke marketer status
- [ ] Configure approval mode (auto/manual)
- [ ] Review pending applications (manual mode)

---

## Security Considerations

1. **Rate Limiting**
   - Apply rate limits to public storefront endpoints
   - Prevent cart spam and checkout abuse

2. **Input Validation**
   - Validate all guest checkout inputs
   - Sanitize delivery addresses
   - Verify email format

3. **Session Management**
   - Use secure session IDs for guest carts
   - Expire sessions after inactivity

4. **Marketer Verification**
   - Always verify marketer status before allowing "shopping for someone"
   - Validate customer assignments

---

## Performance Optimizations

1. **Caching**
   - Cache product catalog for public access
   - Cache category list
   - Invalidate on product updates

2. **Database Queries**
   - Index on `marketerStatus` for quick lookups
   - Index on `CustomerAssignment` relationships
   - Optimize product listing queries

3. **Frontend**
   - Lazy load product images
   - Virtual scrolling for large product lists
   - Debounce cart updates

---

## Rollout Strategy

### Phase 1: Backend (Week 1)
- Environment config
- Public endpoints
- Guest checkout
- Email notifications

### Phase 2: Frontend Core (Week 2)
- Storefront view
- Cart persistence
- Guest checkout UI
- Login during checkout

### Phase 3: Marketer Features (Week 3)
- Marketer checkout flow
- Application UI
- Admin management
- Customer assignment UI

### Phase 4: Polish & Testing (Week 4)
- End-to-end testing
- Performance optimization
- Security audit
- Documentation

---

## Success Metrics

1. **User Engagement**
   - Guest checkout conversion rate > 60%
   - Cart abandonment rate < 40%
   - Average session duration > 3 minutes

2. **Marketer Program**
   - Marketer application rate > 10% of shoppers
   - Approval rate (manual mode) > 70%
   - Orders per marketer > 5/month

3. **Technical**
   - Page load time < 2 seconds
   - API response time < 500ms
   - Zero cart data loss
   - Email delivery rate > 99%

---

## Dependencies

- Existing cart system
- Existing marketer system
- Existing customer assignment system
- Email service (already implemented)
- Business settings (for branding)

---

## Notes

- Storefront becomes default landing page after setup
- Maintains same design as POS for consistency
- Cart expiry is configurable via environment variable
- Marketer system already implemented - just needs UI integration
- Customer assignment already implemented - just needs UI integration
