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
      <div class="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label for="report-date-from" class="block text-sm text-gray-700 mb-1">From</label>
          <input id="report-date-from" v-model="dateFrom" type="date" class="w-full border-gray-300 rounded-md text-sm" />
        </div>
        <div>
          <label for="report-date-to" class="block text-sm text-gray-700 mb-1">To</label>
          <input id="report-date-to" v-model="dateTo" type="date" class="w-full border-gray-300 rounded-md text-sm" />
        </div>
        <div class="md:col-span-2">
          <label for="report-user" class="block text-sm text-gray-700 mb-1">User</label>
          <div class="relative">
            <input
              id="report-user"
              v-model="userSearchQuery"
              type="text"
              placeholder="Search users..."
              class="w-full border-gray-300 rounded-md text-sm pl-3 pr-10"
              @focus="showUserDropdown = true"
              @blur="hideUserDropdownDelayed"
            />
            <button
              v-if="selectedUser"
              @click="clearUserFilter"
              class="absolute inset-y-0 right-0 px-3 text-gray-400 hover:text-gray-600"
            >
              <i class="ti ti-x"></i>
            </button>
            <div
              v-if="showUserDropdown && filteredUsers.length > 0"
              class="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto"
            >
              <div
                v-for="user in filteredUsers"
                :key="user.id"
                @mousedown.prevent="selectUser(user)"
                class="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              >
                <div class="font-medium">{{ user.firstName }} {{ user.lastName }}</div>
                <div class="text-sm text-gray-500">{{ user.username }} ({{ user.role }})</div>
              </div>
            </div>
          </div>
        </div>
        <div class="flex items-end gap-3">
          <button
            @click="loadStats"
            :disabled="loading"
            class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60"
          >
            <i class="ti ti-filter mr-1"></i> Apply
          </button>
          <button
            @click="resetFilters"
            :disabled="loading"
            class="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60"
          >
            Reset
          </button>
        </div>
      </div>

      <!-- User Performance Summary (shown when user is selected) -->
      <div v-if="selectedUser" class="bg-gradient-to-r from-primary-50 to-primary-100 border border-primary-200 rounded-xl p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">
            <i class="ti ti-user mr-2"></i>
            Performance: {{ selectedUser.firstName }} {{ selectedUser.lastName }}
          </h2>
          <span class="text-sm text-gray-500">{{ selectedUser.role }}</span>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white rounded-lg p-4">
            <p class="text-sm text-gray-500">Orders Handled</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.totalOrders }}</p>
          </div>
          <div class="bg-white rounded-lg p-4">
            <p class="text-sm text-gray-500">Revenue Generated</p>
            <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(stats.totalRevenue) }}</p>
          </div>
          <div class="bg-white rounded-lg p-4">
            <p class="text-sm text-gray-500">Avg Order Value</p>
            <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(stats.averageOrderValue) }}</p>
          </div>
          <div class="bg-white rounded-lg p-4">
            <p class="text-sm text-gray-500">Completion Rate</p>
            <p class="text-2xl font-bold text-gray-900">{{ completionRate }}%</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Profit / Loss</p>
          <p
            class="text-2xl font-bold mt-1"
            :class="
              stats.profitLossStatus === 'PROFIT'
                ? 'text-emerald-600'
                : stats.profitLossStatus === 'LOSS'
                ? 'text-red-600'
                : 'text-gray-900'
            "
          >
            {{ formatCurrency(stats.totalProfit) }}
          </p>
          <p class="text-xs mt-1" :class="stats.profitLossStatus === 'LOSS' ? 'text-red-500' : 'text-gray-500'">
            {{ stats.profitLossStatus.replace('_', ' ') }} • Margin: {{ stats.profitMargin.toFixed(1) }}%
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Operational Metrics</h2>
          <ul class="space-y-3">
            <li class="flex items-center justify-between">
              <span class="text-sm text-gray-700">Completed Orders</span>
              <span class="text-sm font-semibold text-gray-900">{{ stats.completedOrders }}</span>
            </li>
            <li class="flex items-center justify-between">
              <span class="text-sm text-gray-700">Total Cost</span>
              <span class="text-sm font-semibold text-gray-900">{{ formatCurrency(stats.totalCost) }}</span>
            </li>
            <li class="flex items-center justify-between">
              <span class="text-sm text-gray-700">Cancellation Rate</span>
              <span class="text-sm font-semibold text-gray-900">{{ stats.cancellationRate.toFixed(1) }}%</span>
            </li>
            <li class="flex items-center justify-between">
              <span class="text-sm text-gray-700">Refund Rate</span>
              <span class="text-sm font-semibold text-gray-900">{{ stats.refundRate.toFixed(1) }}%</span>
            </li>
          </ul>
        </div>

        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Top Products (Revenue)</h2>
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

      <div class="bg-white border border-gray-200 rounded-xl p-5">
        <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 class="text-lg font-semibold text-gray-900">Products Sold - Profitability Breakdown</h2>
          <div class="flex items-center gap-2">
            <button
              @click="exportToCSV"
              :disabled="stats.topProducts.length === 0"
              class="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 rounded-md text-sm font-medium disabled:opacity-50 inline-flex items-center"
            >
              <i class="ti ti-download mr-1"></i> Export CSV
            </button>
            <p class="text-xs text-gray-500">Period: {{ dateFrom || 'N/A' }} to {{ dateTo || 'N/A' }}</p>
          </div>
        </div>

        <div v-if="stats.topProducts.length === 0" class="text-sm text-gray-500">
          No product sales found for the selected date range.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full text-sm">
            <thead>
              <tr class="border-b border-gray-200 text-left text-gray-500">
                <th class="py-2 pr-4">Product</th>
                <th class="py-2 pr-4">Qty (Total / U / B)</th>
                <th class="py-2 pr-4">Revenue</th>
                <th class="py-2 pr-4">Cost</th>
                <th class="py-2 pr-4">Profit</th>
                <th class="py-2 pr-0">Markup</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in stats.topProducts" :key="`profit-${product.productId}`" class="border-b border-gray-100">
                <td class="py-2 pr-4 font-medium text-gray-900">{{ product.productName }}</td>
                <td class="py-2 pr-4 text-gray-700">
                  {{ product.quantitySold }}
                  <span class="text-xs text-gray-500">
                    ({{ product.quantitySoldUnits ?? 0 }}U / {{ product.quantitySoldBoxes ?? 0 }}B)
                  </span>
                </td>
                <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(product.revenue) }}</td>
                <td class="py-2 pr-4 text-gray-700">{{ formatCurrency(product.cost) }}</td>
                <td class="py-2 pr-4" :class="product.profit >= 0 ? 'text-emerald-600' : 'text-red-600'">
                  {{ formatCurrency(product.profit) }}
                </td>
                <td class="py-2 pr-0 text-gray-700">{{ product.markupPercentage.toFixed(1) }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { ordersService, type OrderStats } from '@/services/orders'
import { usersService } from '@/services/users'
import { useCurrency } from '@/composables/useCurrency'

const { formatCurrency } = useCurrency()

const loading = ref(false)
const dateFrom = ref('')
const dateTo = ref('')

// User filter state
const users = ref<any[]>([])
const userSearchQuery = ref('')
const selectedUser = ref<any>(null)
const showUserDropdown = ref(false)

const filteredUsers = computed(() => {
  if (!userSearchQuery.value) return users.value
  const query = userSearchQuery.value.toLowerCase()
  return users.value.filter(user => 
    user.username?.toLowerCase().includes(query) ||
    user.firstName?.toLowerCase().includes(query) ||
    user.lastName?.toLowerCase().includes(query)
  )
})

const selectUser = (user: any) => {
  selectedUser.value = user
  userSearchQuery.value = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username
  showUserDropdown.value = false
}

const clearUserFilter = () => {
  selectedUser.value = null
  userSearchQuery.value = ''
}

const hideUserDropdownDelayed = () => {
  setTimeout(() => {
    showUserDropdown.value = false
  }, 200)
}

const fetchUsers = async () => {
  try {
    const response = await usersService.getUsers({ page: 1, limit: 1000 })
    users.value = response.data || []
  } catch (error) {
    console.error('Failed to fetch users:', error)
  }
}

const stats = ref<OrderStats>({
  totalOrders: 0,
  totalRevenue: 0,
  averageOrderValue: 0,
  completedOrders: 0,
  totalCost: 0,
  totalProfit: 0,
  profitMargin: 0,
  profitLossStatus: 'BREAK_EVEN',
  cancellationRate: 0,
  refundRate: 0,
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
    stats.value = await ordersService.getOrderStats(
      dateFrom.value || undefined,
      dateTo.value || undefined,
      selectedUser.value?.id
    )
  } catch (error) {
    console.error('Failed to load sales report stats', error)
  } finally {
    loading.value = false
  }
}

const resetFilters = async (): Promise<void> => {
  setDefaultDateRange()
  clearUserFilter()
  await loadStats()
}

const exportToCSV = () => {
  if (stats.value.topProducts.length === 0) return

  const headers = ['Product', 'Quantity Sold (Total)', 'Quantity Sold (Units)', 'Quantity Sold (Boxes)', 'Revenue', 'Cost', 'Profit', 'Markup %']
  const rows = stats.value.topProducts.map(p => [
    p.productName,
    p.quantitySold,
    p.quantitySoldUnits ?? 0,
    p.quantitySoldBoxes ?? 0,
    p.revenue,
    p.cost,
    p.profit,
    p.markupPercentage.toFixed(1)
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `sales-report-${dateFrom.value}-to-${dateTo.value}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

onMounted(async () => {
  setDefaultDateRange()
  await fetchUsers()
  await loadStats()
})
</script>
