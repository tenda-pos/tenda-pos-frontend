<template>
  <DashboardLayout>
    <div class="p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">VAT Reports</h1>
        <p class="text-gray-600 mt-1">Comprehensive VAT reporting and analysis</p>
      </div>

      <!-- Date Range Filter -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Report Period</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label for="start-date" class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              id="start-date"
              v-model="startDate"
              type="date"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label for="end-date" class="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              id="end-date"
              v-model="endDate"
              type="date"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div class="flex items-end">
            <button
              @click="loadReports"
              :disabled="loading"
              class="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              {{ loading ? 'Loading...' : 'Generate Report' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Summary Cards -->
      <div v-if="summary" class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Total VAT Collected</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">
                {{ formatCurrency(summary.totalVatCollected) }}
              </p>
            </div>
            <div class="p-3 bg-green-100 rounded-lg">
              <i class="ti ti-receipt-tax text-2xl text-green-600"></i>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Total Sales</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">
                {{ formatCurrency(summary.totalSales) }}
              </p>
            </div>
            <div class="p-3 bg-blue-100 rounded-lg">
              <i class="ti ti-currency-dollar text-2xl text-blue-600"></i>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Total Orders</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">{{ summary.totalOrders }}</p>
            </div>
            <div class="p-3 bg-purple-100 rounded-lg">
              <i class="ti ti-shopping-cart text-2xl text-purple-600"></i>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Avg VAT per Order</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">
                {{ formatCurrency(summary.averageVatPerOrder) }}
              </p>
            </div>
            <div class="p-3 bg-orange-100 rounded-lg">
              <i class="ti ti-chart-bar text-2xl text-orange-600"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Placeholder for Charts and Tables -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="text-center py-12">
          <i class="ti ti-chart-pie text-6xl text-gray-300 mb-4"></i>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">VAT Reports Dashboard</h3>
          <p class="text-gray-600 mb-4">
            Detailed charts and tables will be displayed here after generating a report
          </p>
          <p class="text-sm text-gray-500">
            Features coming soon: VAT breakdown by rate type, timeline charts, product analysis, and customer reports
          </p>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { vatReportsService } from '@/services/vat-reports'

const startDate = ref('')
const endDate = ref('')
const loading = ref(false)
const summary = ref<any>(null)

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

const loadReports = async () => {
  if (!startDate.value || !endDate.value) {
    alert('Please select both start and end dates')
    return
  }

  loading.value = true
  try {
    const response = await vatReportsService.getVatSummary({
      startDate: startDate.value,
      endDate: endDate.value,
      groupBy: 'day',
    })
    summary.value = response.summary
  } catch (err) {
    console.error('Failed to load VAT reports:', err)
    alert('Failed to load VAT reports. Please try again.')
  } finally {
    loading.value = false
  }
}

// Set default dates (last 30 days)
const today = new Date()
const thirtyDaysAgo = new Date(today)
thirtyDaysAgo.setDate(today.getDate() - 30)

endDate.value = today.toISOString().split('T')[0]
startDate.value = thirtyDaysAgo.toISOString().split('T')[0]
</script>
