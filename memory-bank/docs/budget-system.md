# Budget Management System

## Overview
The Budget Management System provides comprehensive budget tracking, alerting, and reporting for expense management across different organizational scopes.

## System Architecture

### Budget Types
- **Global Budget**: Organization-wide budget limits
- **Branch Budget**: Specific to individual branches
- **Department Budget**: Department-specific spending limits
- **Category Budget**: Limits for specific expense categories
- **Combined Scopes**: Branch + Department, Branch + Category, etc.

### Period Types
- **Monthly**: Budgets reset each month
- **Quarterly**: Budgets span 3-month periods
- **Yearly**: Annual budget planning

### Key Features
- **Real-time Usage Tracking**: Automatic calculation of spending vs budget
- **Threshold Alerts**: Configurable warning levels (e.g., 80% usage)
- **Over-budget Prevention**: Optional enforcement of budget limits
- **Audit Trail**: Complete history of budget changes and usage
- **Reporting**: Comprehensive budget vs actual spending analysis

## Implementation Status

### Backend (✅ Complete)
- [x] Budget CRUD API endpoints
- [x] Usage calculation engine
- [x] Threshold breach detection
- [x] Audit trail system
- [x] Reporting endpoints

### Frontend (🔄 In Progress)
- [x] Budget API services integration
- [x] Budget summary display
- [ ] Budget Management UI (Sprint 19)
- [ ] Budget creation and editing
- [ ] Budget-expense integration
- [ ] Budget alerts and notifications

## API Endpoints

### Budget Management
- `GET /expenses/budgets` - List budgets with filters
- `POST /expenses/budgets` - Create new budget
- `PATCH /expenses/budgets/:id` - Update budget
- `GET /expenses/budgets/:id/audits` - Budget audit trail

### Budget Usage
- Automatic calculation based on expense data
- Real-time usage percentage calculation
- Threshold breach detection
- Remaining amount calculation

## Data Model

### Budget Structure
```typescript
interface ExpenseBudget {
  id: string;
  periodType: "MONTHLY" | "QUARTERLY" | "YEARLY";
  periodStart: string;
  periodEnd: string;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId?: string;
  budgetAmount: number;
  alertThresholdPercent: number;
  isActive: boolean;
  usage?: {
    spentGross: number;
    remainingAmount: number;
    usagePercent: number;
    thresholdPercent: number;
    isThresholdBreached: boolean;
    isOverBudget: boolean;
  };
}
```

## Frontend Implementation Plan

### Phase 1: Core Budget Management
- Budget list page with usage indicators
- Budget creation modal with validation
- Budget editing and deletion
- Budget activation controls

### Phase 2: Budget Configuration
- Period selection (Monthly/Quarterly/Yearly)
- Scope selection (Global/Branch/Department/Category)
- Amount and threshold configuration
- Budget preview and confirmation

### Phase 3: Integration
- Budget checking in expense creation
- Usage indicators in expense forms
- Budget status badges
- Over-budget warnings

### Phase 4: Alerts & Reporting
- Threshold breach notifications
- Budget status color coding
- Budget utilization dashboard
- Budget vs actual reports

## User Workflows

### Budget Creation
1. Navigate to Budget Management page
2. Click "Create Budget"
3. Select period type and date range
4. Choose scope (Global/Branch/Department/Category)
5. Set budget amount and alert threshold
6. Activate budget

### Budget Monitoring
1. View budget list with usage status
2. Check color-coded indicators (green/yellow/red)
3. Review detailed usage breakdown
4. Access audit trail for changes

### Expense Creation with Budgets
1. Select category/branch/department
2. See relevant budget usage indicators
3. Receive warnings if approaching/exceeding limits
4. Optional: Block over-budget expenses

## Technical Considerations

### Performance
- Budget usage calculated on-demand
- Cached usage data for frequently accessed budgets
- Efficient queries for budget-expense matching

### Security
- Role-based budget management (Admin only)
- Budget visibility based on user scope
- Audit trail for all budget changes

### Integration
- Seamless integration with expense creation
- Real-time budget status updates
- Consistent UI patterns with expense system

## Next Steps

1. Implement Budget Management page (TASK-111)
2. Create budget creation modal (TASK-114)
3. Add budget-expense integration (TASK-120)
4. Build budget alerts system (TASK-124)
5. Create budget dashboard (TASK-125)