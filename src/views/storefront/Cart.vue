<template>
  <StorefrontLayout>
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Shopping Cart</h1>

      <!-- Empty Cart -->
      <div v-if="cartStore.isEmpty" class="text-center py-16">
        <i class="ti ti-shopping-cart text-6xl text-gray-300 mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
        <p class="text-gray-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
        <router-link
          to="/store"
          class="inline-flex items-center bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          <i class="ti ti-shopping-bag mr-2"></i>
          Start Shopping
        </router-link>
      </div>

      <!-- Cart Content -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Cart Items -->
        <div class="lg:col-span-2 space-y-4">
          <div
            v-for="item in cartStore.items"
            :key="item.productId"
            class="bg-white border border-gray-200 rounded-xl p-4 flex gap-4"
          >
            <!-- Product Image -->
            <div class="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
              <img
                v-if="item.productImage"
                :src="item.productImage"
                :alt="item.productName"
                class="w-full h-full object-cover"
              >
              <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
                <i class="ti ti-photo text-2xl"></i>
              </div>
            </div>

            <!-- Product Info -->
            <div class="flex-1 min-w-0">
              <router-link :to="`/store/product/${item.productId}`" class="text-lg font-medium text-gray-900 hover:text-primary-600">
                {{ item.productName || 'Product' }}
              </router-link>
              <p class="text-sm text-gray-500 mt-1">{{ formatCurrency(item.unitPrice) }} each</p>

              <div class="flex items-center justify-between mt-3">
                <!-- Quantity Controls -->
                <div class="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    @click="updateQuantity(item.productId, item.quantity - 1)"
                    class="px-3 py-1 text-gray-600 hover:bg-gray-100 transition-colors"
                    :disabled="cartStore.loading"
                  >
                    <i class="ti ti-minus text-sm"></i>
                  </button>
                  <span class="px-4 py-1 text-center font-medium">{{ item.quantity }}</span>
                  <button
                    @click="updateQuantity(item.productId, item.quantity + 1)"
                    class="px-3 py-1 text-gray-600 hover:bg-gray-100 transition-colors"
                    :disabled="cartStore.loading"
                  >
                    <i class="ti ti-plus text-sm"></i>
                  </button>
                </div>

                <!-- Line Total & Remove -->
                <div class="flex items-center gap-4">
                  <span class="text-lg font-bold text-gray-900">
                    {{ formatCurrency(item.quantity * item.unitPrice) }}
                  </span>
                  <button
                    @click="removeItem(item.productId)"
                    class="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                    :disabled="cartStore.loading"
                  >
                    <i class="ti ti-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Clear Cart -->
          <div class="flex justify-end">
            <button
              @click="handleClearCart"
              class="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1"
            >
              <i class="ti ti-trash"></i>
              Clear Cart
            </button>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="bg-white border border-gray-200 rounded-xl p-6 sticky top-24">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>

            <div class="space-y-3 mb-6">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Subtotal ({{ cartStore.itemCount }} items)</span>
                <span class="font-medium">{{ formatCurrency(cartStore.subtotal) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Shipping</span>
                <span class="text-gray-500">Calculated at checkout</span>
              </div>
            </div>

            <div class="border-t border-gray-200 pt-4 mb-6">
              <div class="flex justify-between">
                <span class="text-lg font-bold text-gray-900">Total</span>
                <span class="text-lg font-bold text-primary-600">{{ formatCurrency(cartStore.subtotal) }}</span>
              </div>
            </div>

            <router-link
              to="/store/checkout"
              class="block w-full bg-primary-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Proceed to Checkout
            </router-link>

            <router-link
              to="/store"
              class="block w-full text-center py-3 text-gray-600 hover:text-primary-600 text-sm font-medium mt-2"
            >
              Continue Shopping
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </StorefrontLayout>
</template>

<script setup lang="ts">
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { useCartStore } from '@/stores/cart'
import { useCurrency } from '@/composables/useCurrency'
import { useToast } from '@/composables/useToast'

const cartStore = useCartStore()
const { formatCurrency } = useCurrency()
const toast = useToast()

const updateQuantity = async (productId: string, quantity: number) => {
  if (quantity < 1) {
    await removeItem(productId)
    return
  }
  try {
    await cartStore.updateItemQuantity(productId, quantity)
  } catch {
    toast.error('Failed to update quantity')
  }
}

const removeItem = async (productId: string) => {
  try {
    await cartStore.removeItem(productId)
    toast.success('Item removed from cart')
  } catch {
    toast.error('Failed to remove item')
  }
}

const handleClearCart = async () => {
  if (!confirm('Are you sure you want to clear your cart?')) return
  try {
    await cartStore.clearCart()
    toast.success('Cart cleared')
  } catch {
    toast.error('Failed to clear cart')
  }
}
</script>
