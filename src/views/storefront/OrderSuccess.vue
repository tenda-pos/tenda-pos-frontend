<template>
  <StorefrontLayout>
    <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="text-center">
        <!-- Success Icon -->
        <div class="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <i class="ti ti-check text-4xl text-green-600"></i>
        </div>

        <!-- Title -->
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
        <p class="text-gray-500 mb-6">Thank you for your purchase</p>

        <!-- Order Info -->
        <div v-if="order" class="bg-white border border-gray-200 rounded-xl p-6 mb-6 text-left">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-bold text-gray-900">Order Details</h2>
            <span class="text-sm text-gray-500">Order #{{ order.id.slice(0, 8).toUpperCase() }}</span>
          </div>

          <div class="space-y-3">
            <div class="flex justify-between text-sm">
              <span class="text-gray-600">Status</span>
              <span class="font-medium text-green-600">{{ order.status }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-600">Total</span>
              <span class="font-bold text-gray-900">{{ formatCurrency(order.totalAmount) }}</span>
            </div>
            <div v-if="order.customerEmail" class="flex justify-between text-sm">
              <span class="text-gray-600">Confirmation sent to</span>
              <span class="font-medium">{{ order.customerEmail }}</span>
            </div>
          </div>

          <!-- Items Summary -->
          <div class="border-t border-gray-200 mt-4 pt-4">
            <h3 class="text-sm font-medium text-gray-700 mb-2">Items Ordered</h3>
            <ul class="space-y-2">
              <li v-for="item in order.items" :key="item.productId" class="flex justify-between text-sm">
                <span class="text-gray-600">{{ item.productName || 'Product' }} x{{ item.quantity }}</span>
                <span class="font-medium">{{ formatCurrency(item.quantity * item.unitPrice) }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Offline Notice -->
        <div v-if="queued" class="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <div class="flex items-start gap-3">
            <i class="ti ti-cloud-off text-amber-600 text-xl mt-0.5"></i>
            <div class="text-left">
              <h3 class="font-medium text-amber-800">Order Saved Offline</h3>
              <p class="text-sm text-amber-700">Your order was saved and will sync automatically when connection is restored.</p>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <router-link
            to="/store"
            class="inline-flex items-center justify-center bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            <i class="ti ti-shopping-bag mr-2"></i>
            Continue Shopping
          </router-link>
          <router-link
            v-if="isAuthenticated"
            to="/shopper/orders"
            class="inline-flex items-center justify-center border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            <i class="ti ti-list mr-2"></i>
            View Orders
          </router-link>
        </div>
      </div>
    </div>
  </StorefrontLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { useCurrency } from '@/composables/useCurrency'
import { useAuthStore } from '@/stores/auth'
import { ordersService, type Order } from '@/services/orders'

const route = useRoute()
const { formatCurrency } = useCurrency()
const authStore = useAuthStore()

const order = ref<Order | null>(null)
const queued = ref(false)

const isAuthenticated = computed(() => authStore.isAuthenticated)

onMounted(async () => {
  const orderId = route.params.orderId as string
  if (orderId) {
    try {
      order.value = await ordersService.getOrder(orderId)
    } catch (error) {
      console.error('Failed to fetch order:', error)
    }
  }
})
</script>
