import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the api module before importing the service
vi.mock('@/services/api', () => {
  const mockApi = {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    upload: vi.fn(),
  }
  return { apiService: mockApi }
})

import { expensesService } from '@/services/expenses'
import { apiService } from '@/services/api'

const mockApi = vi.mocked(apiService)

describe('ExpensesService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('listCategories', () => {
    it('calls GET /expenses/categories', async () => {
      const categories = [{ id: '1', name: 'Travel' }]
      mockApi.get.mockResolvedValue(categories)

      const result = await expensesService.listCategories()

      expect(mockApi.get).toHaveBeenCalledWith('/expenses/categories')
      expect(result).toEqual(categories)
    })
  })

  describe('listBudgets', () => {
    it('calls GET /expenses/budgets with params', async () => {
      const budgets = [{ id: '1', budgetAmount: 1000 }]
      mockApi.get.mockResolvedValue(budgets)

      const result = await expensesService.listBudgets({ isActive: true, limit: 50 })

      expect(mockApi.get).toHaveBeenCalledWith('/expenses/budgets', {
        params: { isActive: true, limit: 50 },
      })
      expect(result).toEqual(budgets)
    })

    it('calls GET /expenses/budgets without params', async () => {
      mockApi.get.mockResolvedValue([])

      await expensesService.listBudgets()

      expect(mockApi.get).toHaveBeenCalledWith('/expenses/budgets', { params: undefined })
    })
  })

  describe('createExpense', () => {
    it('calls POST /expenses with payload', async () => {
      const dto = {
        title: 'Office supplies',
        expenseDate: '2026-03-20',
        expenseCategoryId: 'cat-1',
        paymentMethod: 'CASH' as const,
        amountGross: 100,
      }
      const created = { id: 'exp-1', ...dto }
      mockApi.post.mockResolvedValue(created)

      const result = await expensesService.createExpense(dto)

      expect(mockApi.post).toHaveBeenCalledWith('/expenses', dto)
      expect(result).toEqual(created)
    })
  })

  describe('approveExpense', () => {
    it('calls PATCH /expenses/:id/approve', async () => {
      const approved = { id: 'exp-1', approvalStatus: 'APPROVED' }
      mockApi.patch.mockResolvedValue(approved)

      const result = await expensesService.approveExpense('exp-1')

      expect(mockApi.patch).toHaveBeenCalledWith('/expenses/exp-1/approve')
      expect(result).toEqual(approved)
    })
  })

  describe('rejectExpense', () => {
    it('calls PATCH /expenses/:id/reject with reason', async () => {
      const rejected = { id: 'exp-1', approvalStatus: 'REJECTED' }
      mockApi.patch.mockResolvedValue(rejected)

      const result = await expensesService.rejectExpense('exp-1', 'Over budget')

      expect(mockApi.patch).toHaveBeenCalledWith('/expenses/exp-1/reject', { reason: 'Over budget' })
      expect(result).toEqual(rejected)
    })
  })

  describe('deleteExpense', () => {
    it('calls DELETE /expenses/:id', async () => {
      mockApi.delete.mockResolvedValue(undefined)

      await expensesService.deleteExpense('exp-1')

      expect(mockApi.delete).toHaveBeenCalledWith('/expenses/exp-1')
    })
  })

  describe('uploadAttachment', () => {
    it('calls upload endpoint with file', async () => {
      const file = new File(['test'], 'receipt.png', { type: 'image/png' })
      const attachment = { id: 'att-1', filename: 'receipt.png' }
      mockApi.upload.mockResolvedValue(attachment)

      const result = await expensesService.uploadAttachment('exp-1', file)

      expect(mockApi.upload).toHaveBeenCalledWith('/expenses/exp-1/attachments', file)
      expect(result).toEqual(attachment)
    })
  })

  describe('deleteAttachment', () => {
    it('calls DELETE /expenses/:id/attachments/:attachmentId', async () => {
      mockApi.delete.mockResolvedValue(undefined)

      await expensesService.deleteAttachment('exp-1', 'att-1')

      expect(mockApi.delete).toHaveBeenCalledWith('/expenses/exp-1/attachments/att-1')
    })
  })

  describe('createBudget', () => {
    it('calls POST /expenses/budgets with payload', async () => {
      const dto = {
        periodType: 'MONTHLY' as const,
        periodStart: '2026-03-01',
        periodEnd: '2026-03-31',
        budgetAmount: 5000,
      }
      const created = { id: 'budget-1', ...dto }
      mockApi.post.mockResolvedValue(created)

      const result = await expensesService.createBudget(dto)

      expect(mockApi.post).toHaveBeenCalledWith('/expenses/budgets', dto)
      expect(result).toEqual(created)
    })
  })

  describe('updateBudget', () => {
    it('calls PATCH /expenses/budgets/:id with payload', async () => {
      const updated = { id: 'budget-1', budgetAmount: 6000 }
      mockApi.patch.mockResolvedValue(updated)

      const result = await expensesService.updateBudget('budget-1', { budgetAmount: 6000 })

      expect(mockApi.patch).toHaveBeenCalledWith('/expenses/budgets/budget-1', { budgetAmount: 6000 })
      expect(result).toEqual(updated)
    })
  })

  describe('listBudgetAudits', () => {
    it('calls GET /expenses/budgets/:id/audits', async () => {
      const audits = [{ id: 'audit-1', action: 'CREATE' }]
      mockApi.get.mockResolvedValue(audits)

      const result = await expensesService.listBudgetAudits('budget-1')

      expect(mockApi.get).toHaveBeenCalledWith('/expenses/budgets/budget-1/audits')
      expect(result).toEqual(audits)
    })
  })

  describe('getRecurringRemindersSummary', () => {
    it('calls GET /expenses/reminders/recurring with window days', async () => {
      const summary = { overdueCount: 2, dueTodayCount: 1, upcomingCount: 3 }
      mockApi.get.mockResolvedValue(summary)

      const result = await expensesService.getRecurringRemindersSummary(14)

      expect(mockApi.get).toHaveBeenCalledWith('/expenses/reminders/recurring', {
        params: { upcomingWindowDays: 14 },
      })
      expect(result).toEqual(summary)
    })

    it('defaults to 7 days window', async () => {
      mockApi.get.mockResolvedValue({})

      await expensesService.getRecurringRemindersSummary()

      expect(mockApi.get).toHaveBeenCalledWith('/expenses/reminders/recurring', {
        params: { upcomingWindowDays: 7 },
      })
    })
  })

  describe('generateDueRecurringExpenses', () => {
    it('calls POST /expenses/recurring-templates/generate-due', async () => {
      const result = { generatedCount: 3, generatedExpenseIds: ['e1', 'e2', 'e3'] }
      mockApi.post.mockResolvedValue(result)

      const output = await expensesService.generateDueRecurringExpenses()

      expect(mockApi.post).toHaveBeenCalledWith('/expenses/recurring-templates/generate-due')
      expect(output).toEqual(result)
    })
  })

  describe('getExpenses', () => {
    it('calls GET /expenses with query params', async () => {
      const response = {
        data: [{ id: 'e1', title: 'Test' }],
        totals: { gross: 100, net: 80, vat: 20 },
        meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
      }
      mockApi.get.mockResolvedValue(response)

      const result = await expensesService.getExpenses({ page: 1, limit: 20 })

      expect(mockApi.get).toHaveBeenCalledWith('/expenses', { params: { page: 1, limit: 20 } })
      expect(result).toEqual(response)
    })
  })

  describe('getReportSummary', () => {
    it('calls GET /expenses/reports/summary with date range', async () => {
      const query = { startDate: '2026-03-01', endDate: '2026-03-31' }
      const summary = {
        period: { startDate: '2026-03-01', endDate: '2026-03-31' },
        summary: { totalExpenses: 10, totalGross: 5000, totalNet: 4000, totalVat: 1000, averageExpense: 500 },
      }
      mockApi.get.mockResolvedValue(summary)

      const result = await expensesService.getReportSummary(query)

      expect(mockApi.get).toHaveBeenCalledWith('/expenses/reports/summary', { params: query })
      expect(result).toEqual(summary)
    })
  })

  describe('exportReportCsv', () => {
    it('calls GET /expenses/reports/export.csv', async () => {
      const query = { startDate: '2026-03-01', endDate: '2026-03-31' }
      const csvResponse = { filename: 'expenses-2026-03.csv', csv: 'title,amount\nTest,100' }
      mockApi.get.mockResolvedValue(csvResponse)

      const result = await expensesService.exportReportCsv(query)

      expect(mockApi.get).toHaveBeenCalledWith('/expenses/reports/export.csv', { params: query })
      expect(result).toEqual(csvResponse)
    })
  })
})
