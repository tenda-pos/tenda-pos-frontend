<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Orders</h1>
          <p class="mt-1 text-sm text-gray-500">
            View and manage all orders
          </p>
        </div>
        <div class="flex items-center gap-3">
          <!-- Admin-only stats summary -->
          <div v-if="isAdmin && stats.totalOrders > 0" class="hidden md:flex items-center gap-4 text-sm bg-white px-4 py-2 rounded-lg border border-gray-200">
            <span class="text-gray-500">Today: <strong class="text-gray-900">{{ stats.totalOrders }} orders</strong></span>
            <span class="text-gray-500">Revenue: <strong class="text-emerald-600">{{ formatCurrency(stats.totalRevenue) }}</strong></span>
          </div>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Filters -->
      <div class="bg-white p-4 rounded-t-xl border border-gray-200 border-b-0 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div class="flex flex-wrap items-center gap-3 w-full">
          <select v-model="statusFilter" @change="onFilterChange" class="block w-full sm:w-auto pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REFUNDED">Refunded</option>
          </select>
          <input 
            type="date" 
            v-model="dateFrom" 
            @change="onFilterChange"
            class="block w-full sm:w-auto pl-3 pr-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
            title="From date"
          >
          <input 
            type="date" 
            v-model="dateTo" 
            @change="onFilterChange"
            class="block w-full sm:w-auto pl-3 pr-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
            title="To date"
          >
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <select v-model="sortBy" @change="onFilterChange" class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 sm:text-sm rounded-md">
            <option value="createdAt">Sort by Date</option>
            <option value="totalAmount">Sort by Total</option>
            <option value="status">Sort by Status</option>
          </select>
        </div>
      </div>

      <!-- Orders Table -->
      <div class="bg-white border border-gray-200 rounded-b-xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" class="relative px-6 py-3 text-right"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading" class="animate-pulse">
                <td colspan="6" class="px-6 py-4 text-center text-sm text-gray-500">Loading orders...</td>
              </tr>
              <tr v-else-if="orders.length === 0">
                <td colspan="6" class="px-6 py-12 text-center">
                  <i class="ti ti-receipt text-4xl text-gray-300 mb-3"></i>
                  <p class="text-sm font-medium text-gray-900">No orders found</p>
                  <p class="text-sm text-gray-500">Try adjusting your filters.</p>
                </td>
              </tr>
              <tr v-for="order in orders" :key="order.id" class="hover:bg-gray-50 transition-colors cursor-pointer" @click="openOrderDetail(order)">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{{ order.id.slice(0, 8).toUpperCase() }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatDate(order.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ order.items.length }} items
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {{ formatCurrency(order.totalAmount) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span :class="getStatusClasses(order.status)" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                    {{ order.status }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium" @click.stop>
                  <div class="flex justify-end gap-2">
                    <!-- Cashier/Admin actions -->
                    <button v-if="order.status === 'PENDING'" @click="confirmOrderAction(order)" class="text-blue-600 hover:text-blue-900 p-1" title="Confirm">
                      <i class="ti ti-check text-lg"></i>
                    </button>
                    <button v-if="order.status === 'CONFIRMED'" @click="completeOrderAction(order)" class="text-green-600 hover:text-green-900 p-1" title="Complete">
                      <i class="ti ti-checks text-lg"></i>
                    </button>
                    <button v-if="['PENDING', 'CONFIRMED'].includes(order.status)" @click="cancelOrderAction(order)" class="text-amber-600 hover:text-amber-900 p-1" title="Cancel">
                      <i class="ti ti-x text-lg"></i>
                    </button>
                    <!-- Admin-only refund -->
                    <button v-if="isAdmin && order.status === 'COMPLETED'" @click="openRefundModal(order)" class="text-red-600 hover:text-red-900 p-1" title="Refund">
                      <i class="ti ti-receipt-refund text-lg"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between sm:px-6">
          <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-gray-700">
                Showing <span class="font-medium">{{ (currentPage - 1) * limit + 1 }}</span> to <span class="font-medium">{{ Math.min(currentPage * limit, totalOrders) }}</span> of <span class="font-medium">{{ totalOrders }}</span> results
              </p>
            </div>
            <div>
              <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button @click="changePage(currentPage - 1)" :disabled="currentPage === 1" class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                  <i class="ti ti-chevron-left text-lg"></i>
                </button>
                <button v-for="page in displayedPages" :key="page" @click="changePage(page)" class="relative inline-flex items-center px-4 py-2 border text-sm font-medium" :class="[currentPage === page ? 'z-10 bg-primary-50 border-primary-500 text-primary-600' : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50']">
                  {{ page }}
                </button>
                <button @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages" class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                  <i class="ti ti-chevron-right text-lg"></i>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Detail Modal -->
    <div v-if="showDetailModal && selectedOrder" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50" @click.self="closeDetailModal">
      <div class="bg-white rounded-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b border-gray-200 flex justify-between items-start">
          <div>
            <h3 class="text-lg font-bold text-gray-900">Order #{{ selectedOrder.id.slice(0, 8).toUpperCase() }}</h3>
            <p class="text-sm text-gray-500">{{ formatDate(selectedOrder.createdAt, true) }}</p>
          </div>
          <button @click="closeDetailModal" class="text-gray-400 hover:text-gray-500">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div class="p-6">
          <!-- Status -->
          <div class="mb-6">
            <span :class="getStatusClasses(selectedOrder.status)" class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium">
              {{ selectedOrder.status }}
            </span>
          </div>

          <!-- Customer info (if available) -->
          <div v-if="selectedOrder.customerName || selectedOrder.customerEmail" class="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 class="text-sm font-medium text-gray-900 mb-2">Customer</h4>
            <p v-if="selectedOrder.customerName" class="text-sm text-gray-700">{{ selectedOrder.customerName }}</p>
            <p v-if="selectedOrder.customerEmail" class="text-sm text-gray-500">{{ selectedOrder.customerEmail }}</p>
          </div>

          <!-- Items -->
          <div class="mb-6">
            <h4 class="text-sm font-medium text-gray-900 mb-3">Order Items</h4>
            <ul class="divide-y divide-gray-200 border border-gray-200 rounded-lg">
              <li v-for="item in selectedOrder.items" :key="item.id" class="px-4 py-3 flex justify-between items-center">
                <div>
                  <p class="text-sm font-medium text-gray-900">{{ item.productName }}</p>
                  <p class="text-xs text-gray-500">{{ item.quantity }} x {{ formatCurrency(item.unitPrice) }}<span v-if="item.bulkPriceApplied" class="ml-1 text-green-600">(bulk)</span></p>
                </div>
                <p class="text-sm font-medium text-gray-900">{{ formatCurrency(item.totalPrice) }}</p>
              </li>
            </ul>
          </div>

          <!-- Totals -->
          <div class="border-t border-gray-200 pt-4 space-y-2">
            <div class="flex justify-between text-sm">
              <span class="text-gray-500">Subtotal</span>
              <span class="text-gray-900">{{ formatCurrency(selectedOrder.subtotal) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-500">Tax</span>
              <span class="text-gray-900">{{ formatCurrency(selectedOrder.tax) }}</span>
            </div>
            <div class="flex justify-between text-base font-medium">
              <span class="text-gray-900">Total</span>
              <span class="text-primary-600">{{ formatCurrency(selectedOrder.totalAmount) }}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="mt-6 flex flex-wrap justify-end gap-3">
            <button @click="handlePrintReceipt(selectedOrder)" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">Print Receipt</button>
            <button @click="handleDownloadReceipt(selectedOrder)" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">Download Receipt</button>
            <button @click="closeDetailModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">Close</button>
            <button v-if="selectedOrder.status === 'PENDING'" @click="confirmOrderAction(selectedOrder); closeDetailModal()" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">Confirm Order</button>
            <button v-if="selectedOrder.status === 'CONFIRMED'" @click="completeOrderAction(selectedOrder); closeDetailModal()" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">Complete Order</button>
            <button v-if="['PENDING', 'CONFIRMED'].includes(selectedOrder.status)" @click="cancelOrderAction(selectedOrder); closeDetailModal()" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700">Cancel Order</button>
            <button v-if="isAdmin && selectedOrder.status === 'COMPLETED'" @click="openRefundModal(selectedOrder); closeDetailModal()" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700">Refund</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Refund Reason Modal -->
    <div v-if="showRefundModal" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50" @click.self="closeRefundModal">
      <div class="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Refund Order</h3>
        <p class="text-sm text-gray-500 mb-4">Are you sure you want to refund order #{{ selectedOrder?.id.slice(0, 8).toUpperCase() }}?</p>
        
        <div class="mb-4">
          <label for="refund-reason" class="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
          <input id="refund-reason" type="text" v-model="refundReason" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500" placeholder="e.g., Customer request">
        </div>
        
        <div class="flex justify-end gap-3 mt-6">
          <button @click="closeRefundModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
          <button @click="submitRefund" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700">Process Refund</button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { ordersService, type Order, type OrderStatus, type OrderStats } from '@/services/orders'
import { paymentService } from '@/services/payment'
import { useAuthStore } from '@/stores/auth'
import { useCurrency } from '@/composables/useCurrency'
import { useBusinessSettingsStore } from '@/stores/businessSettings'
import { downloadReceipt, printReceipt } from '@/utils/receipt'

const authStore = useAuthStore()
const settingsStore = useBusinessSettingsStore()
const isAdmin = computed(() => authStore.user?.role === 'ADMIN')
const { formatCurrency } = useCurrency()

// Orders data
const orders = ref<Order[]>([])
const loading = ref(true)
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
  ordersByStatus: { PENDING: 0, CONFIRMED: 0, COMPLETED: 0, CANCELLED: 0, REFUNDED: 0 },
  topProducts: []
})

// Pagination
const currentPage = ref(1)
const limit = ref(20)
const totalPages = ref(1)
const totalOrders = ref(0)

// Filters
const statusFilter = ref('')
const dateFrom = ref('')
const dateTo = ref('')
const sortBy = ref<'createdAt' | 'totalAmount' | 'status'>('createdAt')

// Modals
const showDetailModal = ref(false)
const selectedOrder = ref<Order | null>(null)
const showRefundModal = ref(false)
const refundReason = ref('')

const toLocalDateInputValue = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Fetch orders
const fetchOrders = async () => {
  try {
    loading.value = true
    const query: Record<string, unknown> = {
      page: currentPage.value,
      limit: limit.value,
      sortBy: sortBy.value,
      sortOrder: 'desc'
    }
    
    if (statusFilter.value) query.status = statusFilter.value
    if (dateFrom.value) query.dateFrom = dateFrom.value
    if (dateTo.value) query.dateTo = dateTo.value

    const response = await ordersService.getOrders(query)
    orders.value = response.data
    totalPages.value = response.meta.totalPages
    totalOrders.value = response.meta.total
  } catch (error) {
    console.error('Failed to fetch orders:', error)
  } finally {
    loading.value = false
  }
}

// Fetch stats (admin only)
const fetchStats = async () => {
  if (!isAdmin.value) return
  try {
    const today = toLocalDateInputValue(new Date())
    stats.value = await ordersService.getOrderStats(today, today)
  } catch (error) {
    console.error('Failed to fetch order stats:', error)
  }
}

// Filter change handler
const onFilterChange = () => {
  currentPage.value = 1
  fetchOrders()
}

// Pagination
const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    fetchOrders()
  }
}

const displayedPages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

// Order actions
const confirmOrderAction = async (order: Order) => {
  if (!confirm(`Confirm order #${order.id.slice(0, 8).toUpperCase()}?`)) return
  try {
    await ordersService.confirmOrder(order.id)
    await fetchOrders()
  } catch (error) {
    console.error('Failed to confirm order:', error)
    alert('Failed to confirm order')
  }
}

const completeOrderAction = async (order: Order) => {
  if (!confirm(`Mark order #${order.id.slice(0, 8).toUpperCase()} as completed?`)) return
  try {
    await ordersService.completeOrder(order.id)
    await fetchOrders()
  } catch (error) {
    console.error('Failed to complete order:', error)
    alert('Failed to complete order')
  }
}

const cancelOrderAction = async (order: Order) => {
  if (!confirm(`Cancel order #${order.id.slice(0, 8).toUpperCase()}?`)) return
  try {
    await ordersService.cancelOrder(order.id)
    await fetchOrders()
  } catch (error) {
    console.error('Failed to cancel order:', error)
    alert('Failed to cancel order')
  }
}

const openRefundModal = (order: Order) => {
  selectedOrder.value = order
  refundReason.value = ''
  showRefundModal.value = true
}

const submitRefund = async () => {
  if (!selectedOrder.value) return
  try {
    await ordersService.refundOrder(selectedOrder.value.id, refundReason.value)
    closeRefundModal()
    await fetchOrders()
  } catch (error) {
    console.error('Failed to refund order:', error)
    alert('Failed to refund order')
  }
}

const closeRefundModal = () => {
  showRefundModal.value = false
  selectedOrder.value = null
}

// Detail modal
const openOrderDetail = (order: Order) => {
  selectedOrder.value = order
  showDetailModal.value = true
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedOrder.value = null
}

const handlePrintReceipt = (order: Order) => {
  printReceipt({
    order,
    paymentMethodName: paymentService.getPaymentMethodName(order.paymentMethod as any),
    formatCurrency,
    businessName: settingsStore.businessName,
    businessAddress: settingsStore.businessAddress,
    businessLogo: settingsStore.businessLogoUrl,
    receiptFooter: settingsStore.receiptFooter,
    receiptPaperSize: settingsStore.receiptPaperSize,
  })
}

const handleDownloadReceipt = (order: Order) => {
  downloadReceipt({
    order,
    paymentMethodName: paymentService.getPaymentMethodName(order.paymentMethod as any),
    formatCurrency,
    businessName: settingsStore.businessName,
    businessAddress: settingsStore.businessAddress,
    businessLogo: settingsStore.businessLogoUrl,
    receiptFooter: settingsStore.receiptFooter,
    receiptPaperSize: settingsStore.receiptPaperSize,
  })
}

// Helpers
const formatDate = (dateStr: string, full = false) => {
  const date = new Date(dateStr)
  if (full) {
    return date.toLocaleString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const getStatusClasses = (status: OrderStatus) => {
  const classes: Record<OrderStatus, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
    REFUNDED: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

onMounted(() => {
  settingsStore.fetchBusinessSettings()
  fetchOrders()
  fetchStats()
})
</script>
