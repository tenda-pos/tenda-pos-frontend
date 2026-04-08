<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Recurring Expenses</h1>
          <p class="mt-1 text-sm text-gray-500">Manage recurring expense templates and scheduled generations.</p>
        </div>
        <div class="flex gap-3">
          <button
            v-if="isAdmin"
            @click="generateDue"
            :disabled="generating"
            class="bg-gray-900 text-white hover:bg-gray-800 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm disabled:opacity-60"
          >
            <i class="ti ti-refresh mr-2"></i> {{ generating ? 'Generating...' : 'Generate Due' }}
          </button>
          <button
            v-if="isAdmin"
            @click="openCreateModal"
            class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
          >
            <i class="ti ti-plus mr-2"></i> Add Template
          </button>
        </div>
      </div>
    </template>

    <div class="p-6 space-y-6">
      <!-- Reminder Summary -->
      <div class="bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-semibold text-gray-900">Reminders</h3>
          <span class="text-xs text-gray-500">Window: {{ reminderSummary.upcomingWindowDays }} days</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="rounded-lg bg-red-50 border border-red-200 p-4">
            <p class="text-xs text-red-700">Overdue</p>
            <p class="text-2xl font-bold text-red-900">{{ reminderSummary.overdueCount }}</p>
          </div>
          <div class="rounded-lg bg-amber-50 border border-amber-200 p-4">
            <p class="text-xs text-amber-700">Due Today</p>
            <p class="text-2xl font-bold text-amber-900">{{ reminderSummary.dueTodayCount }}</p>
          </div>
          <div class="rounded-lg bg-blue-50 border border-blue-200 p-4">
            <p class="text-xs text-blue-700">Upcoming</p>
            <p class="text-2xl font-bold text-blue-900">{{ reminderSummary.upcomingCount }}</p>
          </div>
        </div>
        <div v-if="reminderSummary.dueTemplates.length > 0" class="mt-4">
          <p class="text-xs font-medium text-gray-500 mb-2">Due Templates</p>
          <div class="space-y-2">
            <div v-for="tmpl in reminderSummary.dueTemplates" :key="tmpl.id" class="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
              <div>
                <span class="text-sm font-medium text-amber-900">{{ tmpl.title }}</span>
                <span class="text-xs text-amber-700 ml-2">{{ tmpl.recurrence }}</span>
              </div>
              <span class="text-xs text-amber-700">Next: {{ formatDate(tmpl.nextRunAt) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Templates List -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 text-left text-gray-500">
              <th class="py-3 px-4">Title</th>
              <th class="py-3 px-4">Recurrence</th>
              <th class="py-3 px-4">Amount</th>
              <th class="py-3 px-4">Category</th>
              <th class="py-3 px-4">Next Run</th>
              <th class="py-3 px-4">Last Generated</th>
              <th class="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="py-10 text-center text-gray-500">Loading templates...</td>
            </tr>
            <tr v-else-if="templates.length === 0">
              <td colspan="7" class="py-10 text-center text-gray-500">No recurring templates found.</td>
            </tr>
            <tr v-for="tmpl in templates" :key="tmpl.id" class="border-b border-gray-100 hover:bg-gray-50">
              <td class="py-3 px-4">
                <div class="font-medium text-gray-900">{{ tmpl.title }}</div>
                <div v-if="tmpl.vendorName" class="text-xs text-gray-500">{{ tmpl.vendorName }}</div>
              </td>
              <td class="py-3 px-4">
                <span class="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">{{ tmpl.recurrence }}</span>
              </td>
              <td class="py-3 px-4 text-gray-900 font-medium">{{ formatCurrency(tmpl.amountGross) }}</td>
              <td class="py-3 px-4 text-gray-700">{{ getCategoryName(tmpl.expenseCategoryId) }}</td>
              <td class="py-3 px-4 text-gray-700">{{ formatDate(tmpl.nextRunAt) }}</td>
              <td class="py-3 px-4 text-gray-500">{{ tmpl.lastGeneratedAt ? formatDate(tmpl.lastGeneratedAt) : 'Never' }}</td>
              <td class="py-3 px-4">
                <span v-if="tmpl.isActive" class="px-2 py-1 text-xs rounded-full bg-emerald-100 text-emerald-700">Active</span>
                <span v-else class="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">Inactive</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Template Modal -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="w-full max-w-lg bg-white rounded-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">New Recurring Template</h2>
          <button @click="showCreateModal = false" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div v-if="formError" class="bg-red-50 border border-red-200 rounded-md p-3">
          <p class="text-sm text-red-700">{{ formError }}</p>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Title <span class="text-red-500">*</span>
            </label>
            <input v-model="form.title" type="text" placeholder="e.g., Monthly rent" class="w-full border-gray-300 rounded-md text-sm" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Recurrence <span class="text-red-500">*</span>
              </label>
              <select v-model="form.recurrence" class="w-full border-gray-300 rounded-md text-sm">
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                First Run <span class="text-red-500">*</span>
              </label>
              <input v-model="form.firstRunAt" type="date" class="w-full border-gray-300 rounded-md text-sm" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Category <span class="text-red-500">*</span>
              </label>
              <select v-model="form.expenseCategoryId" class="w-full border-gray-300 rounded-md text-sm">
                <option value="">Select Category</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Gross Amount <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">{{ currencySymbol }}</span>
                <input v-model.number="form.amountGross" type="number" min="0" step="0.01" placeholder="0.00" class="w-full pl-8 border-gray-300 rounded-md text-sm" />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <select v-model="form.paymentMethod" class="w-full border-gray-300 rounded-md text-sm">
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CARD">Card</option>
                <option value="MOBILE_MONEY">Mobile Money</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Due Days Offset</label>
              <input v-model.number="form.dueDaysOffset" type="number" min="0" placeholder="0" class="w-full border-gray-300 rounded-md text-sm" />
              <p class="text-xs text-gray-500 mt-1">Days after generation to set due date</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vendor (optional)</label>
              <input v-model="form.vendorName" type="text" placeholder="Vendor" class="w-full border-gray-300 rounded-md text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Branch (optional)</label>
              <select v-model="form.branchId" class="w-full border-gray-300 rounded-md text-sm">
                <option value="">All Branches</option>
                <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
              </select>
            </div>
          </div>

          <details class="rounded-md border border-gray-200 p-3">
            <summary class="cursor-pointer text-sm font-medium text-gray-700">VAT fields</summary>
            <div class="grid grid-cols-3 gap-3 mt-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">VAT Mode</label>
                <select v-model="form.vatMode" class="w-full border-gray-300 rounded-md text-sm">
                  <option value="NONE">No VAT</option>
                  <option value="INCLUSIVE">Inclusive</option>
                  <option value="EXCLUSIVE">Exclusive</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">VAT Amount</label>
                <input v-model.number="form.vatAmount" type="number" min="0" step="0.01" placeholder="0.00" class="w-full border-gray-300 rounded-md text-sm" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Net Amount</label>
                <input v-model.number="form.amountNet" type="number" min="0" step="0.01" placeholder="0.00" class="w-full border-gray-300 rounded-md text-sm" />
              </div>
            </div>
          </details>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button @click="showCreateModal = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button @click="createTemplate" :disabled="creating" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
            {{ creating ? 'Creating...' : 'Create Template' }}
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import {
  expensesService,
  type RecurringExpenseTemplate,
  type RecurringReminderSummary,
} from '@/services/expenses'
import { useCurrency } from '@/composables/useCurrency'
import { useAuthStore } from '@/stores/auth'

const { formatCurrency, currencySymbol } = useCurrency()
const authStore = useAuthStore()
const isAdmin = authStore.user?.role === 'ADMIN'

const loading = ref(false)
const creating = ref(false)
const generating = ref(false)
const showCreateModal = ref(false)
const formError = ref('')

const templates = ref<RecurringExpenseTemplate[]>([])
const categories = ref<Array<{ id: string; name: string }>>([])
const branches = ref<Array<{ id: string; name: string }>>([])
const reminderSummary = ref<RecurringReminderSummary>({
  asOf: '',
  upcomingWindowDays: 7,
  overdueCount: 0,
  dueTodayCount: 0,
  upcomingCount: 0,
  dueTemplates: [],
})

const form = reactive({
  title: '',
  recurrence: 'MONTHLY' as 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY',
  firstRunAt: new Date().toISOString().split('T')[0],
  expenseCategoryId: '',
  amountGross: 0,
  paymentMethod: 'CASH' as const,
  vendorName: '',
  branchId: '',
  dueDaysOffset: 0,
  vatMode: 'NONE' as const,
  vatAmount: 0,
  amountNet: 0,
})

const formatDate = (value: string): string => {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-TZ')
}

const getCategoryName = (id: string): string => {
  return categories.value.find(c => c.id === id)?.name || '-'
}

const loadTemplates = async (): Promise<void> => {
  loading.value = true
  try {
    templates.value = await expensesService.listRecurringTemplates()
  } catch (error) {
    console.error('Failed to load templates:', error)
  } finally {
    loading.value = false
  }
}

const loadReminders = async (): Promise<void> => {
  try {
    reminderSummary.value = await expensesService.getRecurringRemindersSummary(7)
  } catch (error) {
    console.error('Failed to load reminders:', error)
  }
}

const loadDimensions = async (): Promise<void> => {
  const [cats, brs] = await Promise.all([
    expensesService.listCategories(),
    expensesService.listBranches(),
  ])
  categories.value = cats
  branches.value = brs
}

const generateDue = async (): Promise<void> => {
  generating.value = true
  try {
    const result = await expensesService.generateDueRecurringExpenses()
    await Promise.all([loadTemplates(), loadReminders()])
    if (result.generatedCount > 0) {
      alert(`Generated ${result.generatedCount} expense(s) from recurring templates.`)
    }
  } catch (error) {
    console.error('Failed to generate due expenses:', error)
  } finally {
    generating.value = false
  }
}

const openCreateModal = (): void => {
  form.title = ''
  form.recurrence = 'MONTHLY'
  form.firstRunAt = new Date().toISOString().split('T')[0]
  form.expenseCategoryId = ''
  form.amountGross = 0
  form.paymentMethod = 'CASH'
  form.vendorName = ''
  form.branchId = ''
  form.dueDaysOffset = 0
  form.vatMode = 'NONE'
  form.vatAmount = 0
  form.amountNet = 0
  formError.value = ''
  showCreateModal.value = true
}

const createTemplate = async (): Promise<void> => {
  formError.value = ''

  if (!form.title) {
    formError.value = 'Title is required'
    return
  }
  if (!form.expenseCategoryId) {
    formError.value = 'Category is required'
    return
  }
  if (!form.amountGross || form.amountGross <= 0) {
    formError.value = 'Gross amount must be greater than 0'
    return
  }
  if (!form.firstRunAt) {
    formError.value = 'First run date is required'
    return
  }

  creating.value = true
  try {
    await expensesService.createRecurringTemplate({
      title: form.title,
      recurrence: form.recurrence,
      firstRunAt: form.firstRunAt,
      expenseCategoryId: form.expenseCategoryId,
      amountGross: form.amountGross,
      paymentMethod: form.paymentMethod,
      vendorName: form.vendorName || undefined,
      branchId: form.branchId || undefined,
      dueDaysOffset: form.dueDaysOffset || undefined,
      vatMode: form.vatMode,
      vatAmount: form.vatAmount || undefined,
      amountNet: form.amountNet || undefined,
    })

    showCreateModal.value = false
    await loadTemplates()
  } catch (error) {
    console.error('Failed to create template:', error)
    formError.value = 'Failed to create template. Please try again.'
  } finally {
    creating.value = false
  }
}

onMounted(async () => {
  await loadDimensions()
  await Promise.all([loadTemplates(), loadReminders()])
})
</script>
