import { apiService } from "./api";

export type ExpensePaymentMethod =
  | "CASH"
  | "BANK_TRANSFER"
  | "CARD"
  | "MOBILE_MONEY"
  | "OTHER";
export type ExpensePaymentStatus = "PENDING" | "PARTIAL" | "PAID";
export type ExpenseVatMode = "NONE" | "INCLUSIVE" | "EXCLUSIVE";
export type ExpenseApprovalStatus =
  | "DRAFT"
  | "PENDING"
  | "APPROVED"
  | "REJECTED";
export type ExpenseRecurrenceType =
  | "DAILY"
  | "WEEKLY"
  | "MONTHLY"
  | "QUARTERLY"
  | "YEARLY";

export interface ExpenseCategory {
  id: string;
  name: string;
  description?: string;
}

export interface Department {
  id: string;
  name: string;
  code?: string;
}

export interface Branch {
  id: string;
  name: string;
  code?: string;
}

export interface ExpenseAttachment {
  id: string;
  expenseId: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface Expense {
  id: string;
  title: string;
  description?: string;
  expenseDate: string;
  dueDate?: string;
  vendorName?: string;
  referenceNumber?: string;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId: string;
  paymentMethod: ExpensePaymentMethod;
  paymentStatus: ExpensePaymentStatus;
  currencyCode: string;
  amountNet: number;
  vatAmount: number;
  amountGross: number;
  vatMode: ExpenseVatMode;
  approvalStatus: ExpenseApprovalStatus;
  approvedById?: string;
  approvedAt?: string;
  rejectionReason?: string;
  createdById: string;
  updatedById: string;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: string;
    name: string;
  };
  branch?: {
    id: string;
    name: string;
  };
  department?: {
    id: string;
    name: string;
  };
  attachments?: ExpenseAttachment[];
}

export interface ExpenseListQuery {
  page?: number;
  limit?: number;
  search?: string;
  approvalStatus?: ExpenseApprovalStatus;
  paymentStatus?: ExpensePaymentStatus;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PaginatedExpenses {
  data: Expense[];
  totals: {
    gross: number;
    net: number;
    vat: number;
  };
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateExpenseDto {
  title: string;
  description?: string;
  expenseDate: string;
  dueDate?: string;
  vendorName?: string;
  referenceNumber?: string;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId: string;
  paymentMethod: ExpensePaymentMethod;
  paymentStatus?: ExpensePaymentStatus;
  currencyCode?: string;
  amountGross: number;
  vatAmount?: number;
  amountNet?: number;
  vatMode?: ExpenseVatMode;
}

export interface RecurringExpenseTemplate {
  id: string;
  title: string;
  description?: string;
  vendorName?: string;
  referenceNumber?: string;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId: string;
  paymentMethod: ExpensePaymentMethod;
  paymentStatus: ExpensePaymentStatus;
  currencyCode: string;
  amountGross: number;
  amountNet: number;
  vatAmount: number;
  vatMode: ExpenseVatMode;
  recurrence: ExpenseRecurrenceType;
  nextRunAt: string;
  lastGeneratedAt?: string;
  dueDaysOffset: number;
  isActive: boolean;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRecurringExpenseTemplateDto {
  title: string;
  description?: string;
  vendorName?: string;
  referenceNumber?: string;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId: string;
  paymentMethod: ExpensePaymentMethod;
  paymentStatus?: ExpensePaymentStatus;
  currencyCode?: string;
  amountGross: number;
  amountNet?: number;
  vatAmount?: number;
  vatMode?: ExpenseVatMode;
  recurrence: ExpenseRecurrenceType;
  firstRunAt: string;
  dueDaysOffset?: number;
}

export interface RecurringReminderSummary {
  asOf: string;
  upcomingWindowDays: number;
  overdueCount: number;
  dueTodayCount: number;
  upcomingCount: number;
  dueTemplates: Array<{
    id: string;
    title: string;
    nextRunAt: string;
    recurrence: ExpenseRecurrenceType;
  }>;
}

export type ExpensePeriodType = "MONTHLY" | "QUARTERLY" | "YEARLY";

export interface ExpenseBudget {
  id: string;
  periodType: ExpensePeriodType;
  periodStart: string;
  periodEnd: string;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId?: string;
  budgetAmount: number;
  alertThresholdPercent: number;
  isActive: boolean;
  createdById: string;
  updatedById: string;
  createdAt: string;
  updatedAt: string;
  usage?: {
    spentGross: number;
    remainingAmount: number;
    usagePercent: number;
    thresholdPercent: number;
    isThresholdBreached: boolean;
    isOverBudget: boolean;
  };
  category?: { id: string; name: string };
  branch?: { id: string; name: string };
  department?: { id: string; name: string };
}

export interface CreateExpenseBudgetDto {
  periodType: ExpensePeriodType;
  periodStart: string;
  periodEnd: string;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId?: string;
  budgetAmount: number;
  alertThresholdPercent?: number;
  isActive?: boolean;
}

export interface ExpenseBudgetAudit {
  id: string;
  budgetId: string;
  action: "CREATE" | "UPDATE" | "DELETE";
  beforeJson?: Record<string, unknown>;
  afterJson?: Record<string, unknown>;
  actedById: string;
  actedAt: string;
}

export interface ExpenseReportQuery {
  startDate: string;
  endDate: string;
  branchId?: string;
  departmentId?: string;
  expenseCategoryId?: string;
}

export interface ExpenseReportSummaryResponse {
  period: { startDate: string; endDate: string };
  summary: {
    totalExpenses: number;
    totalGross: number;
    totalNet: number;
    totalVat: number;
    averageExpense: number;
  };
}

export interface ExpenseReportTrendsResponse {
  period: { startDate: string; endDate: string };
  trends: Array<{
    date: string;
    totalGross: number;
    totalVat: number;
    count: number;
  }>;
}

export interface ExpenseReportBreakdownResponse {
  period: { startDate: string; endDate: string };
  breakdown: {
    byCategory: Array<{
      id: string;
      name: string;
      totalGross: number;
      count: number;
    }>;
    byBranch: Array<{
      id: string;
      name: string;
      totalGross: number;
      count: number;
    }>;
    byDepartment: Array<{
      id: string;
      name: string;
      totalGross: number;
      count: number;
    }>;
  };
}

export interface ExpenseReportVatResponse {
  period: { startDate: string; endDate: string };
  vat: {
    totals: {
      totalGross: number;
      totalNet: number;
      totalVat: number;
    };
    byMode: Array<{
      mode: ExpenseVatMode;
      totalGross: number;
      totalNet: number;
      totalVat: number;
      count: number;
    }>;
  };
}

export interface ExpenseReportCsvResponse {
  filename: string;
  csv: string;
}

class ExpensesService {
  async listCategories(): Promise<ExpenseCategory[]> {
    return apiService.get("/expenses/categories");
  }

  async createCategory(payload: {
    name: string;
    description?: string;
  }): Promise<ExpenseCategory> {
    return apiService.post("/expenses/categories", payload);
  }

  async listDepartments(): Promise<Department[]> {
    return apiService.get("/expenses/departments");
  }

  async createDepartment(payload: {
    name: string;
    code?: string;
  }): Promise<Department> {
    return apiService.post("/expenses/departments", payload);
  }

  async listBranches(): Promise<Branch[]> {
    return apiService.get("/expenses/branches");
  }

  async createBranch(payload: {
    name: string;
    code?: string;
  }): Promise<Branch> {
    return apiService.post("/expenses/branches", payload);
  }

  async createRecurringTemplate(
    payload: CreateRecurringExpenseTemplateDto,
  ): Promise<RecurringExpenseTemplate> {
    return apiService.post("/expenses/recurring-templates", payload);
  }

  async listRecurringTemplates(): Promise<RecurringExpenseTemplate[]> {
    return apiService.get("/expenses/recurring-templates");
  }

  async generateDueRecurringExpenses(): Promise<{
    generatedCount: number;
    generatedExpenseIds: string[];
  }> {
    return apiService.post("/expenses/recurring-templates/generate-due");
  }

  async getRecurringRemindersSummary(
    upcomingWindowDays = 7,
  ): Promise<RecurringReminderSummary> {
    return apiService.get("/expenses/reminders/recurring", {
      params: { upcomingWindowDays },
    });
  }

  async listBudgets(params?: {
    limit?: number;
    isActive?: boolean;
    periodType?: ExpensePeriodType;
  }): Promise<ExpenseBudget[]> {
    return apiService.get("/expenses/budgets", { params });
  }

  async createBudget(payload: CreateExpenseBudgetDto): Promise<ExpenseBudget> {
    return apiService.post("/expenses/budgets", payload);
  }

  async updateBudget(
    id: string,
    payload: Partial<CreateExpenseBudgetDto>,
  ): Promise<ExpenseBudget> {
    return apiService.patch(`/expenses/budgets/${id}`, payload);
  }

  async listBudgetAudits(budgetId: string): Promise<ExpenseBudgetAudit[]> {
    return apiService.get(`/expenses/budgets/${budgetId}/audits`);
  }

  async getReportSummary(
    params: ExpenseReportQuery,
  ): Promise<ExpenseReportSummaryResponse> {
    return apiService.get("/expenses/reports/summary", { params });
  }

  async getReportTrends(
    params: ExpenseReportQuery,
  ): Promise<ExpenseReportTrendsResponse> {
    return apiService.get("/expenses/reports/trends", { params });
  }

  async getReportBreakdown(
    params: ExpenseReportQuery,
  ): Promise<ExpenseReportBreakdownResponse> {
    return apiService.get("/expenses/reports/breakdown", { params });
  }

  async getReportVat(
    params: ExpenseReportQuery,
  ): Promise<ExpenseReportVatResponse> {
    return apiService.get("/expenses/reports/vat", { params });
  }

  async exportReportCsv(
    params: ExpenseReportQuery,
  ): Promise<ExpenseReportCsvResponse> {
    return apiService.get("/expenses/reports/export.csv", { params });
  }

  async getExpenses(params?: ExpenseListQuery): Promise<PaginatedExpenses> {
    return apiService.get("/expenses", { params });
  }

  async getExpense(id: string): Promise<Expense> {
    return apiService.get(`/expenses/${id}`);
  }

  async listAttachments(expenseId: string): Promise<ExpenseAttachment[]> {
    return apiService.get(`/expenses/${expenseId}/attachments`);
  }

  async uploadAttachment(
    expenseId: string,
    file: File,
  ): Promise<ExpenseAttachment> {
    return apiService.upload(`/expenses/${expenseId}/attachments`, file);
  }

  async deleteAttachment(
    expenseId: string,
    attachmentId: string,
  ): Promise<void> {
    await apiService.delete(
      `/expenses/${expenseId}/attachments/${attachmentId}`,
    );
  }

  async createExpense(payload: CreateExpenseDto): Promise<Expense> {
    return apiService.post("/expenses", payload);
  }

  async updateExpense(
    id: string,
    payload: Partial<CreateExpenseDto>,
  ): Promise<Expense> {
    return apiService.patch(`/expenses/${id}`, payload);
  }

  async approveExpense(id: string): Promise<Expense> {
    return apiService.patch(`/expenses/${id}/approve`);
  }

  async rejectExpense(id: string, reason?: string): Promise<Expense> {
    return apiService.patch(`/expenses/${id}/reject`, { reason });
  }

  async deleteExpense(id: string): Promise<void> {
    await apiService.delete(`/expenses/${id}`);
  }
}

export const expensesService = new ExpensesService();
