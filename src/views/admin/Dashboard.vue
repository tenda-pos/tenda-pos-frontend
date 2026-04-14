<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p class="mt-1 text-sm text-gray-500">
            Overview of your store's performance and recent activities.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <router-link to="/admin/reports/sales" class="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center">
            <i class="ti ti-download mr-2"></i> Export Report
          </router-link>
          <router-link to="/cashier/pos" class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center">
            <i class="ti ti-plus mr-2"></i> New Order
          </router-link>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Stats Grid -->
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-primary-50 rounded-lg p-3">
                <i class="ti ti-users text-primary-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">{{ loading ? '...' : stats.totalUsers }}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-5 py-3 border-t border-gray-100">
            <div class="text-sm">
              <router-link to="/admin/users" class="font-medium text-primary-600 hover:text-primary-500 flex items-center">
                View all users <i class="ti ti-arrow-right ml-1"></i>
              </router-link>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-blue-50 rounded-lg p-3">
                <i class="ti ti-package text-blue-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Total Products</dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">{{ loading ? '...' : stats.totalProducts }}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-5 py-3 border-t border-gray-100">
            <div class="text-sm">
              <router-link to="/admin/products" class="font-medium text-primary-600 hover:text-primary-500 flex items-center">
                Manage inventory <i class="ti ti-arrow-right ml-1"></i>
              </router-link>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-emerald-50 rounded-lg p-3">
                <i class="ti ti-receipt text-emerald-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Today's Orders</dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">{{ loading ? '...' : stats.todaysOrders }}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-5 py-3 border-t border-gray-100">
            <div class="text-sm">
              <router-link to="/admin/orders" class="font-medium text-primary-600 hover:text-primary-500 flex items-center">
                View orders <i class="ti ti-arrow-right ml-1"></i>
              </router-link>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-amber-50 rounded-lg p-3">
                <i class="ti ti-currency-dollar text-amber-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Today's Revenue</dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">{{ loading ? '...' : formatCurrency(stats.todaysRevenue) }}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-5 py-3 border-t border-gray-100">
            <div class="text-sm">
              <router-link to="/admin/reports/sales" class="font-medium text-primary-600 hover:text-primary-500 flex items-center">
                View financial report <i class="ti ti-arrow-right ml-1"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions and Recent Activity -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Quick Actions -->
        <div>
          <h2 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <div class="grid grid-cols-2 gap-4">
            <router-link to="/admin/users" class="relative group bg-white p-6 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all">
              <div>
                <span class="rounded-lg inline-flex p-3 bg-primary-50 text-primary-700 ring-4 ring-white">
                  <i class="ti ti-user-plus text-xl"></i>
                </span>
              </div>
              <div class="mt-4">
                <h3 class="text-lg font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  <span class="absolute inset-0" aria-hidden="true"></span>
                  Manage Users
                </h3>
                <p class="mt-2 text-sm text-gray-500">Create a new admin, cashier, or marketer account.</p>
              </div>
            </router-link>

            <router-link to="/admin/products" class="relative group bg-white p-6 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all">
              <div>
                <span class="rounded-lg inline-flex p-3 bg-blue-50 text-blue-700 ring-4 ring-white">
                  <i class="ti ti-package-export text-xl"></i>
                </span>
              </div>
              <div class="mt-4">
                <h3 class="text-lg font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  <span class="absolute inset-0" aria-hidden="true"></span>
                  Manage Products
                </h3>
                <p class="mt-2 text-sm text-gray-500">Add a new item to your store inventory.</p>
              </div>
            </router-link>

            <router-link to="/admin/settings" class="relative group bg-white p-6 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all">
              <div>
                <span class="rounded-lg inline-flex p-3 bg-gray-50 text-gray-700 ring-4 ring-white">
                  <i class="ti ti-settings text-xl"></i>
                </span>
              </div>
              <div class="mt-4">
                <h3 class="text-lg font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  <span class="absolute inset-0" aria-hidden="true"></span>
                  Store Settings
                </h3>
                <p class="mt-2 text-sm text-gray-500">Configure your POS system preferences.</p>
              </div>
            </router-link>
            
            <router-link to="/admin/reports/sales" class="relative group bg-white p-6 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all">
              <div>
                <span class="rounded-lg inline-flex p-3 bg-emerald-50 text-emerald-700 ring-4 ring-white">
                  <i class="ti ti-report-money text-xl"></i>
                </span>
              </div>
              <div class="mt-4">
                <h3 class="text-lg font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  <span class="absolute inset-0" aria-hidden="true"></span>
                  Daily Report
                </h3>
                <p class="mt-2 text-sm text-gray-500">Generate end-of-day sales report.</p>
              </div>
            </router-link>

            <router-link to="/admin/customers" class="relative group bg-white p-6 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all">
              <div>
                <span class="rounded-lg inline-flex p-3 bg-cyan-50 text-cyan-700 ring-4 ring-white">
                  <i class="ti ti-users-group text-xl"></i>
                </span>
              </div>
              <div class="mt-4">
                <h3 class="text-lg font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  <span class="absolute inset-0" aria-hidden="true"></span>
                  Customer Registration
                </h3>
                <p class="mt-2 text-sm text-gray-500">Register and manage marketer accounts.</p>
              </div>
            </router-link>

            <router-link to="/admin/inventory/low-stock" class="relative group bg-white p-6 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all">
              <div>
                <span class="rounded-lg inline-flex p-3 bg-amber-50 text-amber-700 ring-4 ring-white">
                  <i class="ti ti-alert-triangle text-xl"></i>
                </span>
              </div>
              <div class="mt-4">
                <h3 class="text-lg font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  <span class="absolute inset-0" aria-hidden="true"></span>
                  Low Stock Alerts
                </h3>
                <p class="mt-2 text-sm text-gray-500">Review items that need replenishment.</p>
              </div>
            </router-link>

            <router-link to="/admin/discounts" class="relative group bg-white p-6 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all">
              <div>
                <span class="rounded-lg inline-flex p-3 bg-violet-50 text-violet-700 ring-4 ring-white">
                  <i class="ti ti-ticket text-xl"></i>
                </span>
              </div>
              <div class="mt-4">
                <h3 class="text-lg font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  <span class="absolute inset-0" aria-hidden="true"></span>
                  Discounts
                </h3>
                <p class="mt-2 text-sm text-gray-500">Create and control promotional discounts.</p>
              </div>
            </router-link>
          </div>
        </div>

        <!-- Recent Activity -->
        <div>
          <h2 class="text-lg font-medium text-gray-900 mb-4">Recent Activity</h2>
          <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <ul v-if="recentOrders.length > 0" class="divide-y divide-gray-200">
              <li v-for="order in recentOrders" :key="order.id" class="p-4 hover:bg-gray-50 transition-colors">
                <div class="flex space-x-3">
                  <div class="flex-shrink-0">
                    <span class="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center ring-8 ring-white">
                      <i class="ti ti-receipt text-emerald-600"></i>
                    </span>
                  </div>
                  <div class="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                    <div>
                      <p class="text-sm text-gray-500">
                        Order <span class="font-medium text-gray-900">#{{ shortOrderId(order.id) }}</span>
                        created for <span class="font-medium text-gray-900">{{ formatCurrency(order.totalAmount) }}</span>
                      </p>
                    </div>
                    <div class="text-right text-sm whitespace-nowrap text-gray-500">
                      <time :datetime="order.createdAt">{{ formatRelativeTime(order.createdAt) }}</time>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
            <div v-else class="p-6 text-sm text-gray-500 text-center">No recent activity yet.</div>
            <div class="p-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <router-link to="/admin/orders" class="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center justify-center">
                View all activity <i class="ti ti-arrow-right ml-1"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { usersService } from '@/services/users'
import { ordersService, type Order } from '@/services/orders'
import { productsService } from '@/services/products'
import { useCurrency } from '@/composables/useCurrency'

const { formatCurrency } = useCurrency()

const loading = ref(true)
const recentOrders = ref<Order[]>([])

const stats = reactive({
  totalUsers: 0,
  totalProducts: 0,
  todaysOrders: 0,
  todaysRevenue: 0,
})

const shortOrderId = (id: string): string => id.slice(0, 8).toUpperCase()

const formatRelativeTime = (isoDate: string): string => {
  const diffMs = Date.now() - new Date(isoDate).getTime()
  const diffMinutes = Math.floor(diffMs / 60000)
  if (diffMinutes < 1) return 'Just now'
  if (diffMinutes < 60) return `${diffMinutes}m ago`
  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}d ago`
}

const loadDashboard = async (): Promise<void> => {
  loading.value = true
  try {
    const today = new Date().toISOString().split('T')[0]
    const [userStats, productsPage, todayOrderStats, latestOrders] = await Promise.all([
      usersService.getUserStats(),
      productsService.getProducts({ page: 1, limit: 1 }),
      ordersService.getOrderStats(today),
      ordersService.getOrders({ page: 1, limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
    ])

    stats.totalUsers = userStats.total
    stats.totalProducts = productsPage.meta.total
    stats.todaysOrders = todayOrderStats.totalOrders
    stats.todaysRevenue = todayOrderStats.totalRevenue
    recentOrders.value = latestOrders.data
  } catch (error) {
    console.error('Failed to load admin dashboard data', error)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadDashboard()
})
</script>
