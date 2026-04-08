<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Expense Reports</h1>
          <p class="mt-1 text-sm text-gray-500">Analyze expenses, trends, and VAT breakdowns.</p>
        </div>
        <router-link
          to="/admin/expenses"
          class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
        >
          <i class="ti ti-wallet mr-2"></i> Manage Expenses
        </router-link>
      </div>
    </template>

    <div class="p-6 space-y-6">
      <!-- Date and dimension filters -->
      <div class="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label for="report-date-from" class="block text-sm text-gray-700 mb-1">From</label>
          <input id="report-date-from" v-model="query.startDate" type="date" class="w-full border-gray-300 rounded-md text-sm" />
        </div>
        <div>
          <label for="report-date-to" class="block text-sm text-gray-700 mb-1">To</label>
          <input id="report-date-to" v-model="query.endDate" type="date" class="w-full border-gray-300 rounded-md text-sm" />
        </div>
        <div>
          <label for="report-branch" class="block text-sm text-gray-700 mb-1">Branch</label>
          <select id="report-branch" v-model="query.branchId" class="w-full border-gray-300 rounded-md text-sm">
            <option value="">All Branches</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>
        <div>
          <label for="report-department" class="block text-sm text-gray-700 mb-1">Department</label>
          <select id="report-department" v-model="query.departmentId" class="w-full border-gray-300 rounded-md text-sm">
            <option value="">All Departments</option>
            <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
        </div>
        <div>
          <label for="report-category" class="block text-sm text-gray-700 mb-1">Category</label>
          <select id="report-category" v-model="query.expenseCategoryId" class="w-full border-gray-300 rounded-md text-sm">
            <option value="">All Categories</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <button
          @click="loadAllReports"
          :disabled="loading"
          class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60"
        >
          <i class="ti ti-refresh mr-1"></i> {{ loading ? 'Loading...' : 'Refresh' }}
        </button>
        <button
          @click="exportCsv"
          :disabled="loading || !summary"
          class="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60"
        >
          <i class="ti ti-download mr-1"></i> Export CSV
        </button>
      </div>

      <div v-if="error" class="bg-red-50 border border-red-200 rounded-xl p-4">
        <div class="flex items-center justify-between">
          <p class="text-sm text-red-700">{{ error }}</p>
          <button @click="error = ''" class="text-red-500 hover:text-red-700">
            <i class="ti ti-x"></i>
          </button>
        </div>
      </div>

      <!-- Summary Cards -->
      <div v-if="summary" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Total Expenses</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ summary.summary.totalExpenses }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Total Gross</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(summary.summary.totalGross) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Total Net</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(summary.summary.totalNet) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Total VAT</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(summary.summary.totalVat) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Average Expense</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(summary.summary.averageExpense) }}</p>
        </div>
      </div>

      <!-- Trends Chart -->
      <div v-if="trends" class="bg-white border border-gray-200 rounded-xl p-5">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Daily Trends</h2>
        <div class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead>
              <tr class="border-b border-gray-200 text-left text-gray-500">
                <th class="py-2 pr-4">Date</th>
                <th class="py-2 pr-4">Gross</th>
                <th class="py-2 pr-4">VAT</th>
                <th class="py-2 pr-0">Count</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in trends.trends" :key="row.date" class="border-b border-gray-100">
                <td class="py-2 pr-4">{{ formatDate(row.date) }}</td>
                <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(row.totalGross) }}</td>
                <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(row.totalVat) }}</td>
                <td class="py-2 pr-0 text-gray-700">{{ row.count }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Breakdown Tables -->
      <div v-if="breakdown" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">By Category</h2>
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
              <thead>
                <tr class="border-b border-gray-200 text-left text-gray-500">
                  <th class="py-2 pr-4">Category</th>
                  <th class="py-2 pr-4">Gross</th>
                  <th class="py-2 pr-0">Count</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in breakdown.breakdown.byCategory" :key="row.id" class="border-b border-gray-100">
                  <td class="py-2 pr-4 font-medium text-gray-900">{{ row.name }}</td>
                  <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(row.totalGross) }}</td>
                  <td class="py-2 pr-0 text-gray-700">{{ row.count }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">By Branch</h2>
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
              <thead>
                <tr class="border-b border-gray-200 text-left text-gray-500">
                  <th class="py-2 pr-4">Branch</th>
                  <th class="py-2 pr-4">Gross</th>
                  <th class="py-2 pr-0">Count</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in breakdown.breakdown.byBranch" :key="row.id" class="border-b border-gray-100">
                  <td class="py-2 pr-4 font-medium text-gray-900">{{ row.name }}</td>
                  <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(row.totalGross) }}</td>
                  <td class="py-2 pr-0 text-gray-700">{{ row.count }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">By Department</h2>
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
              <thead>
                <tr class="border-b border-gray-200 text-left text-gray-500">
                  <th class="py-2 pr-4">Department</th>
                  <th class="py-2 pr-4">Gross</th>
                  <th class="py-2 pr-0">Count</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in breakdown.breakdown.byDepartment" :key="row.id" class="border-b border-gray-100">
                  <td class="py-2 pr-4 font-medium text-gray-900">{{ row.name }}</td>
                  <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(row.totalGross) }}</td>
                  <td class="py-2 pr-0 text-gray-700">{{ row.count }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- VAT Report -->
      <div v-if="vatReport" class="bg-white border border-gray-200 rounded-xl p-5">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">VAT Breakdown</h2>
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-4">
          <div class="bg-gray-50 rounded-lg p-4">
            <p class="text-sm text-gray-600">Total Gross</p>
            <p class="text-xl font-bold text-gray-900">{{ formatCurrency(vatReport.vat.totals.totalGross) }}</p>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <p class="text-sm text-gray-600">Total Net</p>
            <p class="text-xl font-bold text-gray-900">{{ formatCurrency(vatReport.vat.totals.totalNet) }}</p>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <p class="text-sm text-gray-600">Total VAT</p>
            <p class="text-xl font-bold text-gray-900">{{ formatCurrency(vatReport.vat.totals.totalVat) }}</p>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead>
              <tr class="border-b border-gray-200 text-left text-gray-500">
                <th class="py-2 pr-4">VAT Mode</th>
                <th class="py-2 pr-4">Gross</th>
                <th class="py-2 pr-4">Net</th>
                <th class="py-2 pr-4">VAT Amount</th>
                <th class="py-2 pr-0">Count</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in vatReport.vat.byMode" :key="row.mode" class="border-b border-gray-100">
                <td class="py-2 pr-4 font-medium text-gray-900">{{ row.mode }}</td>
                <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(row.totalGross) }}</td>
                <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(row.totalNet) }}</td>
                <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(row.totalVat) }}</td>
                <td class="py-2 pr-0 text-gray-700">{{ row.count }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import {
  expensesService,
  type ExpenseReportSummaryResponse,
  type ExpenseReportTrendsResponse,
  type ExpenseReportBreakdownResponse,
  type ExpenseReportVatResponse,
  type ExpenseReportQuery,
} from '@/services/expenses'
import { useCurrency } from '@/composables/useCurrency'

const { formatCurrency } = useCurrency()

const loading = ref(false)
const error = ref('')
const summary = ref<ExpenseReportSummaryResponse | null>(null)
const trends = ref<ExpenseReportTrendsResponse | null>(null)
const breakdown = ref<ExpenseReportBreakdownResponse | null>(null)
const vatReport = ref<ExpenseReportVatResponse | null>(null)

const categories = ref<Array<{ id: string; name: string }>>([])
const departments = ref<Array<{ id: string; name: string }>>([])
const branches = ref<Array<{ id: string; name: string }>>([])

const query = ref<ExpenseReportQuery>({
  startDate: '',
  endDate: '',
  branchId: '',
  departmentId: '',
  expenseCategoryId: '',
})

const formatDate = (value: string): string => {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-TZ')
}

const setDefaultDateRange = (): void => {
  const today = new Date()
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(today.getDate() - 29)

  query.value.endDate = today.toISOString().split('T')[0]
  query.value.startDate = thirtyDaysAgo.toISOString().split('T')[0]
}

const loadDimensions = async (): Promise<void> => {
  const [cats, deps, brs] = await Promise.all([
    expensesService.listCategories(),
    expensesService.listDepartments(),
    expensesService.listBranches(),
  ])
  categories.value = cats
  departments.value = deps
  branches.value = brs
}

const loadAllReports = async (): Promise<void> => {
  if (!query.value.startDate || !query.value.endDate) {
    error.value = 'Please select both start and end dates'
    return
  }

  loading.value = true
  error.value = ''
  try {
    const [summaryRes, trendsRes, breakdownRes, vatRes] = await Promise.all([
      expensesService.getReportSummary(query.value),
      expensesService.getReportTrends(query.value),
      expensesService.getReportBreakdown(query.value),
      expensesService.getReportVat(query.value),
    ])
    summary.value = summaryRes
    trends.value = trendsRes
    breakdown.value = breakdownRes
    vatReport.value = vatRes
  } catch (err) {
    console.error('Failed to load expense reports:', err)
    error.value = 'Failed to load expense reports. Please try again.'
  } finally {
    loading.value = false
  }
}

const exportCsv = async (): Promise<void> => {
  if (!query.value.startDate || !query.value.endDate) {
    error.value = 'Please select both start and end dates'
    return
  }

  error.value = ''
  try {
    const { filename, csv } = await expensesService.exportReportCsv(query.value)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  } catch (err) {
    console.error('Failed to export CSV:', err)
    error.value = 'Failed to export CSV. Please try again.'
  }
}

onMounted(async () => {
  setDefaultDateRange()
  await loadDimensions()
  await loadAllReports()
})
</script>
