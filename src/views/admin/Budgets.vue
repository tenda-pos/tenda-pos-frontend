<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Budget Management</h1>
          <p class="mt-1 text-sm text-gray-500">Track expense budgets by period, category, branch, and department.</p>
        </div>
        <button
          v-if="isAdmin"
          @click="openCreateModal"
          class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
        >
          <i class="ti ti-plus mr-2"></i> Add Budget
        </button>
      </div>
    </template>

    <div class="p-6 space-y-6">
      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Total Budgets</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ budgets.length }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Total Allocated</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totalAllocated) }}</p>
        </div>
        <div class="bg-white border border-amber-200 bg-amber-50 rounded-xl p-5">
          <p class="text-sm text-amber-700">Threshold Breached</p>
          <p class="text-2xl font-bold text-amber-900 mt-1">{{ thresholdBreachedCount }}</p>
        </div>
        <div class="bg-white border border-red-200 bg-red-50 rounded-xl p-5">
          <p class="text-sm text-red-700">Over Budget</p>
          <p class="text-2xl font-bold text-red-900 mt-1">{{ overBudgetCount }}</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <select v-model="filterPeriod" class="border-gray-300 rounded-md text-sm" @change="loadBudgets">
          <option value="">All Periods</option>
          <option value="MONTHLY">Monthly</option>
          <option value="QUARTERLY">Quarterly</option>
          <option value="YEARLY">Yearly</option>
        </select>
        <select v-model="filterActive" class="border-gray-300 rounded-md text-sm" @change="loadBudgets">
          <option value="">All Status</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
        <button @click="loadBudgets" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200">
          <i class="ti ti-refresh mr-1"></i> Refresh
        </button>
      </div>

      <!-- Budget List -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 text-left text-gray-500">
              <th class="py-3 px-4">Period</th>
              <th class="py-3 px-4">Scope</th>
              <th class="py-3 px-4">Budget</th>
              <th class="py-3 px-4">Spent</th>
              <th class="py-3 px-4">Remaining</th>
              <th class="py-3 px-4">Usage</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="py-10 text-center text-gray-500">Loading budgets...</td>
            </tr>
            <tr v-else-if="filteredBudgets.length === 0">
              <td colspan="8" class="py-10 text-center text-gray-500">No budgets found.</td>
            </tr>
            <tr v-for="budget in filteredBudgets" :key="budget.id" class="border-b border-gray-100 hover:bg-gray-50">
              <td class="py-3 px-4">
                <div class="text-gray-900 font-medium">{{ budget.periodType }}</div>
                <div class="text-xs text-gray-500">{{ formatDate(budget.periodStart) }} - {{ formatDate(budget.periodEnd) }}</div>
              </td>
              <td class="py-3 px-4 text-gray-700">
                <div v-if="budget.category" class="text-xs">
                  <span class="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">{{ budget.category.name }}</span>
                </div>
                <div v-if="budget.branch" class="text-xs mt-1">
                  <span class="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{{ budget.branch.name }}</span>
                </div>
                <div v-if="budget.department" class="text-xs mt-1">
                  <span class="bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">{{ budget.department.name }}</span>
                </div>
                <span v-if="!budget.category && !budget.branch && !budget.department" class="text-gray-400 text-xs">All</span>
              </td>
              <td class="py-3 px-4 text-gray-900 font-medium">{{ formatCurrency(budget.budgetAmount) }}</td>
              <td class="py-3 px-4 text-gray-700">{{ formatCurrency(budget.usage?.spentGross || 0) }}</td>
              <td class="py-3 px-4" :class="budget.usage?.isOverBudget ? 'text-red-600 font-medium' : 'text-gray-700'">
                {{ formatCurrency(budget.usage?.remainingAmount || 0) }}
              </td>
              <td class="py-3 px-4">
                <div class="w-24">
                  <div class="flex items-center justify-between text-xs mb-1">
                    <span :class="usageColorClass(budget)">{{ Math.min(Math.round(budget.usage?.usagePercent || 0), 100) }}%</span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div
                      class="h-2 rounded-full transition-all"
                      :class="usageBarClass(budget)"
                      :style="{ width: Math.min(budget.usage?.usagePercent || 0, 100) + '%' }"
                    ></div>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4">
                <span v-if="budget.usage?.isOverBudget" class="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Over Budget</span>
                <span v-else-if="budget.usage?.isThresholdBreached" class="px-2 py-1 text-xs rounded-full bg-amber-100 text-amber-700">Threshold</span>
                <span v-else-if="budget.isActive" class="px-2 py-1 text-xs rounded-full bg-emerald-100 text-emerald-700">Active</span>
                <span v-else class="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">Inactive</span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex gap-2">
                  <button
                    v-if="isAdmin"
                    @click="openEditModal(budget)"
                    class="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded"
                  >
                    Edit
                  </button>
                  <button
                    v-if="isAdmin"
                    @click="openAuditTrail(budget)"
                    class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                  >
                    Audit
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create/Edit Budget Modal -->
    <div v-if="showFormModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="w-full max-w-lg bg-white rounded-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">{{ editingBudget ? 'Edit Budget' : 'Create Budget' }}</h2>
          <button @click="closeFormModal" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div v-if="formError" class="bg-red-50 border border-red-200 rounded-md p-3">
          <p class="text-sm text-red-700">{{ formError }}</p>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Period Type <span class="text-red-500">*</span>
              </label>
              <select v-model="form.periodType" class="w-full border-gray-300 rounded-md text-sm">
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Budget Amount <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">{{ currencySymbol }}</span>
                <input
                  v-model.number="form.budgetAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="w-full pl-8 border-gray-300 rounded-md text-sm"
                />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Period Start <span class="text-red-500">*</span>
              </label>
              <input v-model="form.periodStart" type="date" class="w-full border-gray-300 rounded-md text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Period End <span class="text-red-500">*</span>
              </label>
              <input v-model="form.periodEnd" type="date" class="w-full border-gray-300 rounded-md text-sm" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Alert Threshold (%)</label>
            <input
              v-model.number="form.alertThresholdPercent"
              type="number"
              min="0"
              max="100"
              step="1"
              placeholder="80"
              class="w-full border-gray-300 rounded-md text-sm"
            />
            <p class="text-xs text-gray-500 mt-1">Alert when spending reaches this percentage of budget</p>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select v-model="form.expenseCategoryId" class="w-full border-gray-300 rounded-md text-sm">
                <option value="">All Categories</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Branch</label>
              <select v-model="form.branchId" class="w-full border-gray-300 rounded-md text-sm">
                <option value="">All Branches</option>
                <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select v-model="form.departmentId" class="w-full border-gray-300 rounded-md text-sm">
                <option value="">All Departments</option>
                <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
              </select>
            </div>
          </div>

          <div v-if="editingBudget" class="flex items-center gap-2">
            <input v-model="form.isActive" type="checkbox" id="budget-active" class="rounded border-gray-300" />
            <label for="budget-active" class="text-sm text-gray-700">Active</label>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button @click="closeFormModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button @click="saveBudget" :disabled="saving" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
            {{ saving ? 'Saving...' : (editingBudget ? 'Update Budget' : 'Create Budget') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Audit Trail Modal -->
    <div v-if="showAuditModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="w-full max-w-2xl bg-white rounded-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">Budget Audit Trail</h2>
          <button @click="showAuditModal = false" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div v-if="auditLoading" class="text-center py-8">
          <i class="ti ti-loader-2 animate-spin text-2xl text-gray-400"></i>
          <p class="mt-2 text-gray-500">Loading audit trail...</p>
        </div>

        <div v-else-if="audits.length === 0" class="text-center py-8">
          <i class="ti ti-history text-2xl text-gray-300"></i>
          <p class="mt-2 text-gray-500">No audit history available</p>
        </div>

        <div v-else class="space-y-3">
          <div v-for="audit in audits" :key="audit.id" class="border border-gray-200 rounded-md p-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span
                  class="px-2 py-1 text-xs rounded-full"
                  :class="{
                    'bg-emerald-100 text-emerald-700': audit.action === 'CREATE',
                    'bg-blue-100 text-blue-700': audit.action === 'UPDATE',
                    'bg-red-100 text-red-700': audit.action === 'DELETE',
                  }"
                >
                  {{ audit.action }}
                </span>
                <span class="text-sm text-gray-500">{{ formatDate(audit.actedAt) }}</span>
              </div>
            </div>
            <div v-if="audit.afterJson" class="mt-3 bg-gray-50 rounded-md p-3">
              <p class="text-xs font-medium text-gray-500 mb-1">Changes</p>
              <pre class="text-xs text-gray-700 whitespace-pre-wrap">{{ formatAuditJson(audit) }}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import {
  expensesService,
  type ExpenseBudget,
  type ExpenseBudgetAudit,
} from '@/services/expenses'
import { useCurrency } from '@/composables/useCurrency'
import { useAuthStore } from '@/stores/auth'

const { formatCurrency, currencySymbol } = useCurrency()
const authStore = useAuthStore()
const isAdmin = computed(() => authStore.user?.role === 'ADMIN')

const loading = ref(false)
const saving = ref(false)
const showFormModal = ref(false)
const showAuditModal = ref(false)
const auditLoading = ref(false)
const editingBudget = ref<ExpenseBudget | null>(null)
const formError = ref('')

const budgets = ref<ExpenseBudget[]>([])
const audits = ref<ExpenseBudgetAudit[]>([])
const categories = ref<Array<{ id: string; name: string }>>([])
const branches = ref<Array<{ id: string; name: string }>>([])
const departments = ref<Array<{ id: string; name: string }>>([])

const filterPeriod = ref('')
const filterActive = ref('')

const form = reactive({
  periodType: 'MONTHLY' as 'MONTHLY' | 'QUARTERLY' | 'YEARLY',
  periodStart: '',
  periodEnd: '',
  budgetAmount: 0,
  alertThresholdPercent: 80,
  expenseCategoryId: '',
  branchId: '',
  departmentId: '',
  isActive: true,
})

const filteredBudgets = computed(() => {
  let result = budgets.value
  if (filterPeriod.value) {
    result = result.filter(b => b.periodType === filterPeriod.value)
  }
  if (filterActive.value !== '') {
    const isActive = filterActive.value === 'true'
    result = result.filter(b => b.isActive === isActive)
  }
  return result
})

const totalAllocated = computed(() => budgets.value.reduce((sum, b) => sum + b.budgetAmount, 0))
const thresholdBreachedCount = computed(() => budgets.value.filter(b => b.usage?.isThresholdBreached && !b.usage?.isOverBudget).length)
const overBudgetCount = computed(() => budgets.value.filter(b => b.usage?.isOverBudget).length)

const formatDate = (value: string): string => {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-TZ')
}

const usageColorClass = (budget: ExpenseBudget): string => {
  if (budget.usage?.isOverBudget) return 'text-red-600'
  if (budget.usage?.isThresholdBreached) return 'text-amber-600'
  return 'text-gray-600'
}

const usageBarClass = (budget: ExpenseBudget): string => {
  if (budget.usage?.isOverBudget) return 'bg-red-500'
  if (budget.usage?.isThresholdBreached) return 'bg-amber-500'
  return 'bg-emerald-500'
}

const formatAuditJson = (audit: ExpenseBudgetAudit): string => {
  if (audit.action === 'CREATE' && audit.afterJson) {
    return JSON.stringify(audit.afterJson, null, 2)
  }
  if (audit.action === 'UPDATE') {
    const changes: Record<string, { from: unknown; to: unknown }> = {}
    const before = audit.beforeJson || {}
    const after = audit.afterJson || {}
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
        changes[key] = { from: before[key], to: after[key] }
      }
    }
    return Object.keys(changes).length > 0 ? JSON.stringify(changes, null, 2) : 'No field changes detected'
  }
  return JSON.stringify(audit.afterJson || audit.beforeJson || {}, null, 2)
}

const loadDimensions = async (): Promise<void> => {
  const [cats, brs, deps] = await Promise.all([
    expensesService.listCategories(),
    expensesService.listBranches(),
    expensesService.listDepartments(),
  ])
  categories.value = cats
  branches.value = brs
  departments.value = deps
}

const loadBudgets = async (): Promise<void> => {
  loading.value = true
  try {
    const params: Record<string, unknown> = { limit: 100 }
    if (filterActive.value !== '') {
      params.isActive = filterActive.value === 'true'
    }
    if (filterPeriod.value) {
      params.periodType = filterPeriod.value
    }
    budgets.value = await expensesService.listBudgets(params)
  } catch (error) {
    console.error('Failed to load budgets:', error)
  } finally {
    loading.value = false
  }
}

const setDefaultPeriod = (): void => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  form.periodStart = new Date(year, month, 1).toISOString().split('T')[0]
  form.periodEnd = new Date(year, month + 1, 0).toISOString().split('T')[0]
}

const openCreateModal = (): void => {
  editingBudget.value = null
  form.periodType = 'MONTHLY'
  setDefaultPeriod()
  form.budgetAmount = 0
  form.alertThresholdPercent = 80
  form.expenseCategoryId = ''
  form.branchId = ''
  form.departmentId = ''
  form.isActive = true
  formError.value = ''
  showFormModal.value = true
}

const openEditModal = (budget: ExpenseBudget): void => {
  editingBudget.value = budget
  form.periodType = budget.periodType
  form.periodStart = budget.periodStart.split('T')[0]
  form.periodEnd = budget.periodEnd.split('T')[0]
  form.budgetAmount = budget.budgetAmount
  form.alertThresholdPercent = budget.alertThresholdPercent
  form.expenseCategoryId = budget.expenseCategoryId || ''
  form.branchId = budget.branchId || ''
  form.departmentId = budget.departmentId || ''
  form.isActive = budget.isActive
  formError.value = ''
  showFormModal.value = true
}

const closeFormModal = (): void => {
  showFormModal.value = false
  formError.value = ''
}

const saveBudget = async (): Promise<void> => {
  formError.value = ''

  if (!form.periodStart || !form.periodEnd) {
    formError.value = 'Period start and end dates are required'
    return
  }
  if (!form.budgetAmount || form.budgetAmount <= 0) {
    formError.value = 'Budget amount must be greater than 0'
    return
  }

  saving.value = true
  try {
    const payload = {
      periodType: form.periodType,
      periodStart: form.periodStart,
      periodEnd: form.periodEnd,
      budgetAmount: form.budgetAmount,
      alertThresholdPercent: form.alertThresholdPercent,
      expenseCategoryId: form.expenseCategoryId || undefined,
      branchId: form.branchId || undefined,
      departmentId: form.departmentId || undefined,
      isActive: form.isActive,
    }

    if (editingBudget.value) {
      await expensesService.updateBudget(editingBudget.value.id, payload)
    } else {
      await expensesService.createBudget(payload)
    }

    closeFormModal()
    await loadBudgets()
  } catch (error) {
    console.error('Failed to save budget:', error)
    formError.value = 'Failed to save budget. Please try again.'
  } finally {
    saving.value = false
  }
}

const openAuditTrail = async (budget: ExpenseBudget): Promise<void> => {
  showAuditModal.value = true
  auditLoading.value = true
  audits.value = []
  try {
    audits.value = await expensesService.listBudgetAudits(budget.id)
  } catch (error) {
    console.error('Failed to load audit trail:', error)
  } finally {
    auditLoading.value = false
  }
}

onMounted(async () => {
  await loadDimensions()
  await loadBudgets()
})
</script>
