<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Sales Reports</h1>
          <p class="mt-1 text-sm text-gray-500">Track revenue, order volume, and top-selling products.</p>
        </div>
        <router-link
          to="/admin/orders"
          class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
        >
          <i class="ti ti-receipt mr-2"></i> View Orders
        </router-link>
      </div>
    </template>

    <div class="p-6 space-y-6">
      <div class="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="md:col-span-1">
          <label for="report-date-from" class="block text-sm text-gray-700 mb-1">From</label>
          <input id="report-date-from" v-model="dateFrom" type="date" class="w-full border-gray-300 rounded-md text-sm" />
        </div>
        <div class="md:col-span-1">
          <label for="report-date-to" class="block text-sm text-gray-700 mb-1">To</label>
          <input id="report-date-to" v-model="dateTo" type="date" class="w-full border-gray-300 rounded-md text-sm" />
        </div>
        <div class="md:col-span-2 flex items-end gap-3">
          <button
            @click="loadStats"
            :disabled="loading"
            class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60"
          >
            <i class="ti ti-filter mr-1"></i> Apply
          </button>
          <button
            @click="resetDateRange"
            :disabled="loading"
            class="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60"
          >
            Reset
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Total Orders</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.totalOrders }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Total Revenue</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(stats.totalRevenue) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Average Order</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(stats.averageOrderValue) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Completed Rate</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ completionRate }}%</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Orders by Status</h2>
          <ul class="space-y-3">
            <li v-for="item in statusRows" :key="item.label" class="flex items-center justify-between">
              <span class="text-sm text-gray-700">{{ item.label }}</span>
              <span class="text-sm font-semibold text-gray-900">{{ item.count }}</span>
            </li>
          </ul>
        </div>

        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Top Products</h2>
          <div v-if="stats.topProducts.length === 0" class="text-sm text-gray-500">No sales data for the selected period.</div>
          <ul v-else class="space-y-3">
            <li v-for="product in stats.topProducts" :key="product.productId" class="flex items-start justify-between gap-4">
              <div>
                <p class="text-sm font-medium text-gray-900">{{ product.productName }}</p>
                <p class="text-xs text-gray-500">Qty sold: {{ product.quantitySold }}</p>
              </div>
              <p class="text-sm font-semibold text-gray-900">{{ formatCurrency(product.revenue) }}</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { ordersService, type OrderStats } from '@/services/orders'
import { useCurrency } from '@/composables/useCurrency'

const { formatCurrency } = useCurrency()

const loading = ref(false)
const dateFrom = ref('')
const dateTo = ref('')

const stats = ref<OrderStats>({
  totalOrders: 0,
  totalRevenue: 0,
  averageOrderValue: 0,
  ordersByStatus: {
    PENDING: 0,
    CONFIRMED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
    REFUNDED: 0,
  },
  topProducts: [],
})

const statusRows = computed(() => [
  { label: 'Pending', count: stats.value.ordersByStatus.PENDING ?? 0 },
  { label: 'Confirmed', count: stats.value.ordersByStatus.CONFIRMED ?? 0 },
  { label: 'Completed', count: stats.value.ordersByStatus.COMPLETED ?? 0 },
  { label: 'Cancelled', count: stats.value.ordersByStatus.CANCELLED ?? 0 },
  { label: 'Refunded', count: stats.value.ordersByStatus.REFUNDED ?? 0 },
])

const completionRate = computed(() => {
  if (stats.value.totalOrders === 0) return '0.0'
  const rate = ((stats.value.ordersByStatus.COMPLETED ?? 0) / stats.value.totalOrders) * 100
  return rate.toFixed(1)
})

const setDefaultDateRange = (): void => {
  const today = new Date()
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(today.getDate() - 6)

  dateTo.value = today.toISOString().split('T')[0]
  dateFrom.value = sevenDaysAgo.toISOString().split('T')[0]
}

const loadStats = async (): Promise<void> => {
  loading.value = true
  try {
    stats.value = await ordersService.getOrderStats(dateFrom.value || undefined, dateTo.value || undefined)
  } catch (error) {
    console.error('Failed to load sales report stats', error)
  } finally {
    loading.value = false
  }
}

const resetDateRange = async (): Promise<void> => {
  setDefaultDateRange()
  await loadStats()
}

onMounted(async () => {
  setDefaultDateRange()
  await loadStats()
})
</script>
