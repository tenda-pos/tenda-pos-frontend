<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Expenses</h1>
          <p class="mt-1 text-sm text-gray-500">Track operational spend by category, branch, and department.</p>
        </div>
        <button
          @click="openCreateDrawer"
          class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
        >
          <i class="ti ti-plus mr-2"></i> Add Expense
        </button>
      </div>
    </template>

    <div class="p-6 space-y-6">
      <div class="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-6 gap-3">
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search title, vendor, reference"
          class="md:col-span-2 border-gray-300 rounded-md text-sm"
          @input="loadExpenses"
        />

        <select v-model="filters.approvalStatus" class="border-gray-300 rounded-md text-sm" @change="loadExpenses">
          <option value="">All Approvals</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select v-model="filters.paymentStatus" class="border-gray-300 rounded-md text-sm" @change="loadExpenses">
          <option value="">All Payment Status</option>
          <option value="PENDING">Pending</option>
          <option value="PARTIAL">Partial</option>
          <option value="PAID">Paid</option>
        </select>

        <input v-model="filters.dateFrom" type="date" class="border-gray-300 rounded-md text-sm" @change="loadExpenses" />
        <input v-model="filters.dateTo" type="date" class="border-gray-300 rounded-md text-sm" @change="loadExpenses" />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Gross Total</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totals.gross) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Net Total</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totals.net) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">VAT Total</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totals.vat) }}</p>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-gray-900">Budget Utilization</h3>
          <span class="text-xs text-gray-500">Active budgets only</span>
        </div>
        <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="rounded-lg bg-gray-50 border border-gray-200 p-3">
            <p class="text-xs text-gray-600">Tracked Budgets</p>
            <p class="text-xl font-bold text-gray-900">{{ budgetSummary.totalBudgets }}</p>
          </div>
          <div class="rounded-lg bg-amber-50 border border-amber-200 p-3">
            <p class="text-xs text-amber-700">Threshold Breached</p>
            <p class="text-xl font-bold text-amber-900">{{ budgetSummary.thresholdBreached }}</p>
          </div>
          <div class="rounded-lg bg-red-50 border border-red-200 p-3">
            <p class="text-xs text-red-700">Over Budget</p>
            <p class="text-xl font-bold text-red-900">{{ budgetSummary.overBudget }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 class="text-base font-semibold text-gray-900">Recurring Reminders</h3>
            <p class="text-xs text-gray-500">Upcoming window: {{ recurringSummary.upcomingWindowDays }} days</p>
          </div>
          <button
            v-if="isAdmin"
            @click="generateDueRecurringExpenses"
            :disabled="generatingRecurring"
            class="px-3 py-2 text-xs font-medium rounded-md bg-gray-900 text-white disabled:opacity-60"
          >
            {{ generatingRecurring ? 'Generating...' : 'Generate Due Expenses' }}
          </button>
        </div>
        <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="rounded-lg bg-red-50 border border-red-200 p-3">
            <p class="text-xs text-red-700">Overdue</p>
            <p class="text-xl font-bold text-red-900">{{ recurringSummary.overdueCount }}</p>
          </div>
          <div class="rounded-lg bg-amber-50 border border-amber-200 p-3">
            <p class="text-xs text-amber-700">Due Today</p>
            <p class="text-xl font-bold text-amber-900">{{ recurringSummary.dueTodayCount }}</p>
          </div>
          <div class="rounded-lg bg-blue-50 border border-blue-200 p-3">
            <p class="text-xs text-blue-700">Upcoming</p>
            <p class="text-xl font-bold text-blue-900">{{ recurringSummary.upcomingCount }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 text-left text-gray-500">
              <th class="py-3 px-4">Date</th>
              <th class="py-3 px-4">Title</th>
              <th class="py-3 px-4">Category</th>
              <th class="py-3 px-4">Vendor</th>
              <th class="py-3 px-4">Amount</th>
              <th class="py-3 px-4">Approval</th>
              <th class="py-3 px-4">Payment</th>
              <th class="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="py-10 text-center text-gray-500">Loading expenses...</td>
            </tr>
            <tr v-else-if="expenses.length === 0">
              <td colspan="8" class="py-10 text-center text-gray-500">No expenses found for current filters.</td>
            </tr>
            <tr v-for="expense in expenses" :key="expense.id" class="border-b border-gray-100">
              <td class="py-3 px-4 text-gray-700">{{ formatDate(expense.expenseDate) }}</td>
              <td class="py-3 px-4 font-medium text-gray-900">{{ expense.title }}</td>
              <td class="py-3 px-4 text-gray-700">{{ expense.category?.name || '-' }}</td>
              <td class="py-3 px-4 text-gray-700">{{ expense.vendorName || '-' }}</td>
              <td class="py-3 px-4 text-gray-700">{{ formatCurrency(expense.amountGross) }}</td>
              <td class="py-3 px-4">
                <span class="px-2 py-1 text-xs rounded-full" :class="approvalClass(expense.approvalStatus)">
                  {{ expense.approvalStatus }}
                </span>
              </td>
              <td class="py-3 px-4">
                <span class="px-2 py-1 text-xs rounded-full" :class="paymentClass(expense.paymentStatus)">
                  {{ expense.paymentStatus }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex gap-2">
                  <button
                    v-if="isAdmin && expense.approvalStatus === 'PENDING'"
                    @click="approveExpense(expense.id)"
                    class="px-2 py-1 text-xs bg-emerald-100 text-emerald-700 rounded"
                  >
                    Approve
                  </button>
                  <button
                    v-if="isAdmin && expense.approvalStatus === 'PENDING'"
                    @click="rejectExpense(expense.id)"
                    class="px-2 py-1 text-xs bg-red-100 text-red-700 rounded"
                  >
                    Reject
                  </button>
                  <button @click="deleteExpense(expense.id)" class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showCreateDrawer" class="fixed inset-0 bg-black/50 z-50 flex justify-end">
      <div class="w-full max-w-xl bg-white h-full overflow-y-auto p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">New Expense</h2>
          <button @click="showCreateDrawer = false" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <input v-model="form.title" type="text" placeholder="Expense title" class="w-full border-gray-300 rounded-md text-sm" />
        <textarea v-model="form.description" rows="2" placeholder="Description (optional)" class="w-full border-gray-300 rounded-md text-sm"></textarea>

        <div class="grid grid-cols-2 gap-3">
          <input v-model="form.expenseDate" type="date" class="border-gray-300 rounded-md text-sm" />
          <input v-model="form.dueDate" type="date" class="border-gray-300 rounded-md text-sm" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <input v-model="form.vendorName" type="text" placeholder="Vendor" class="border-gray-300 rounded-md text-sm" />
          <input v-model="form.referenceNumber" type="text" placeholder="Reference" class="border-gray-300 rounded-md text-sm" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <select v-model="form.expenseCategoryId" class="border-gray-300 rounded-md text-sm">
            <option value="">Select Category</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
          <select v-model="form.paymentMethod" class="border-gray-300 rounded-md text-sm">
            <option value="CASH">Cash</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CARD">Card</option>
            <option value="MOBILE_MONEY">Mobile Money</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <details class="rounded-md border border-gray-200 p-3">
          <summary class="cursor-pointer text-sm font-medium text-gray-700">Advanced VAT fields</summary>
          <div class="grid grid-cols-3 gap-3 mt-3">
            <select v-model="form.vatMode" class="border-gray-300 rounded-md text-sm">
              <option value="NONE">No VAT</option>
              <option value="INCLUSIVE">VAT Inclusive</option>
              <option value="EXCLUSIVE">VAT Exclusive</option>
            </select>
            <input v-model.number="form.vatAmount" type="number" min="0" step="0.01" placeholder="VAT Amount" class="border-gray-300 rounded-md text-sm" />
            <input v-model.number="form.amountNet" type="number" min="0" step="0.01" placeholder="Net Amount" class="border-gray-300 rounded-md text-sm" />
          </div>
        </details>

        <input v-model.number="form.amountGross" type="number" min="0" step="0.01" placeholder="Gross amount" class="w-full border-gray-300 rounded-md text-sm" />

        <div>
          <label for="expense-receipt" class="block text-sm font-medium text-gray-700 mb-1">Receipt (optional)</label>
          <input
            id="expense-receipt"
            type="file"
            accept="image/*,.pdf"
            class="w-full border border-gray-300 rounded-md text-sm p-2"
            @change="handleReceiptFileChange"
          />
          <p v-if="selectedReceiptFile" class="text-xs text-gray-500 mt-1">Selected: {{ selectedReceiptFile.name }}</p>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button @click="showCreateDrawer = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button @click="createExpense" :disabled="creating" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
            {{ creating ? 'Saving...' : 'Save Expense' }}
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { expensesService, type Expense } from '@/services/expenses'
import { useCurrency } from '@/composables/useCurrency'
import { useAuthStore } from '@/stores/auth'

const { formatCurrency } = useCurrency()
const authStore = useAuthStore()
const isAdmin = computed(() => authStore.user?.role === 'ADMIN')

const loading = ref(false)
const creating = ref(false)
const showCreateDrawer = ref(false)
const selectedReceiptFile = ref<File | null>(null)
const generatingRecurring = ref(false)

const expenses = ref<Expense[]>([])
const categories = ref<Array<{ id: string; name: string }>>([])

const totals = reactive({ gross: 0, net: 0, vat: 0 })
const recurringSummary = reactive({
  upcomingWindowDays: 7,
  overdueCount: 0,
  dueTodayCount: 0,
  upcomingCount: 0,
})
const budgetSummary = reactive({
  totalBudgets: 0,
  thresholdBreached: 0,
  overBudget: 0,
})

const filters = reactive({
  search: '',
  approvalStatus: '',
  paymentStatus: '',
  dateFrom: '',
  dateTo: '',
})

const form = reactive({
  title: '',
  description: '',
  expenseDate: '',
  dueDate: '',
  vendorName: '',
  referenceNumber: '',
  expenseCategoryId: '',
  paymentMethod: 'CASH' as const,
  amountGross: 0,
  amountNet: 0,
  vatAmount: 0,
  vatMode: 'NONE' as const,
})

const formatDate = (value: string): string => {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-TZ')
}

const approvalClass = (status: string): string => {
  if (status === 'APPROVED') return 'bg-emerald-100 text-emerald-700'
  if (status === 'REJECTED') return 'bg-red-100 text-red-700'
  return 'bg-amber-100 text-amber-700'
}

const paymentClass = (status: string): string => {
  if (status === 'PAID') return 'bg-emerald-100 text-emerald-700'
  if (status === 'PARTIAL') return 'bg-blue-100 text-blue-700'
  return 'bg-gray-100 text-gray-700'
}

const resetForm = (): void => {
  form.title = ''
  form.description = ''
  form.expenseDate = new Date().toISOString().split('T')[0]
  form.dueDate = ''
  form.vendorName = ''
  form.referenceNumber = ''
  form.expenseCategoryId = categories.value[0]?.id || ''
  form.paymentMethod = 'CASH'
  form.amountGross = 0
  form.amountNet = 0
  form.vatAmount = 0
  form.vatMode = 'NONE'
}

const openCreateDrawer = (): void => {
  resetForm()
  selectedReceiptFile.value = null
  showCreateDrawer.value = true
}

const handleReceiptFileChange = (event: Event): void => {
  const target = event.target as HTMLInputElement
  selectedReceiptFile.value = target.files?.[0] || null
}

const loadDimensions = async (): Promise<void> => {
  categories.value = await expensesService.listCategories()
}

const loadExpenses = async (): Promise<void> => {
  loading.value = true
  try {
    const response = await expensesService.getExpenses({
      search: filters.search || undefined,
      approvalStatus: (filters.approvalStatus as any) || undefined,
      paymentStatus: (filters.paymentStatus as any) || undefined,
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
    })
    expenses.value = response.data
    totals.gross = response.totals.gross
    totals.net = response.totals.net
    totals.vat = response.totals.vat
  } catch (error) {
    console.error('Failed to load expenses:', error)
  } finally {
    loading.value = false
  }
}

const loadRecurringSummary = async (): Promise<void> => {
  try {
    const summary = await expensesService.getRecurringRemindersSummary(7)
    recurringSummary.upcomingWindowDays = summary.upcomingWindowDays
    recurringSummary.overdueCount = summary.overdueCount
    recurringSummary.dueTodayCount = summary.dueTodayCount
    recurringSummary.upcomingCount = summary.upcomingCount
  } catch (error) {
    console.error('Failed to load recurring reminders summary:', error)
  }
}

const generateDueRecurringExpenses = async (): Promise<void> => {
  generatingRecurring.value = true
  try {
    await expensesService.generateDueRecurringExpenses()
    await Promise.all([loadExpenses(), loadRecurringSummary()])
  } catch (error) {
    console.error('Failed to generate due recurring expenses:', error)
  } finally {
    generatingRecurring.value = false
  }
}

const loadBudgetSummary = async (): Promise<void> => {
  try {
    const budgets = await expensesService.listBudgets({ isActive: true, limit: 100 })
    budgetSummary.totalBudgets = budgets.length
    budgetSummary.thresholdBreached = budgets.filter((budget) => budget.usage?.isThresholdBreached).length
    budgetSummary.overBudget = budgets.filter((budget) => budget.usage?.isOverBudget).length
  } catch (error) {
    console.error('Failed to load budget summary:', error)
  }
}

const createExpense = async (): Promise<void> => {
  if (!form.title || !form.expenseDate || !form.expenseCategoryId) {
    return
  }

  creating.value = true
  try {
    const expense = await expensesService.createExpense({
      title: form.title,
      description: form.description || undefined,
      expenseDate: form.expenseDate,
      dueDate: form.dueDate || undefined,
      vendorName: form.vendorName || undefined,
      referenceNumber: form.referenceNumber || undefined,
      expenseCategoryId: form.expenseCategoryId,
      paymentMethod: form.paymentMethod,
      amountGross: form.amountGross,
      amountNet: form.amountNet || undefined,
      vatAmount: form.vatAmount || undefined,
      vatMode: form.vatMode,
    })

    if (selectedReceiptFile.value) {
      await expensesService.uploadAttachment(expense.id, selectedReceiptFile.value)
    }

    showCreateDrawer.value = false
    await loadExpenses()
  } catch (error) {
    console.error('Failed to create expense:', error)
  } finally {
    creating.value = false
  }
}

const approveExpense = async (id: string): Promise<void> => {
  try {
    await expensesService.approveExpense(id)
    await loadExpenses()
  } catch (error) {
    console.error('Failed to approve expense:', error)
  }
}

const rejectExpense = async (id: string): Promise<void> => {
  try {
    await expensesService.rejectExpense(id, 'Rejected by admin')
    await loadExpenses()
  } catch (error) {
    console.error('Failed to reject expense:', error)
  }
}

const deleteExpense = async (id: string): Promise<void> => {
  try {
    await expensesService.deleteExpense(id)
    await loadExpenses()
  } catch (error) {
    console.error('Failed to delete expense:', error)
  }
}

onMounted(async () => {
  await loadDimensions()
  resetForm()
  await Promise.all([loadExpenses(), loadRecurringSummary(), loadBudgetSummary()])
})
</script>
