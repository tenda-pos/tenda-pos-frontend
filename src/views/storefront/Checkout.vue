<template>
  <StorefrontLayout>
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      <!-- Empty Cart Redirect -->
      <div v-if="cartStore.isEmpty" class="text-center py-16">
        <i class="ti ti-shopping-cart text-6xl text-gray-300 mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
        <router-link
          to="/store"
          class="inline-flex items-center bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Start Shopping
        </router-link>
      </div>

      <!-- Checkout Form -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Checkout Details -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Contact Information -->
          <div class="bg-white border border-gray-200 rounded-xl p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Contact Information</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input
                  v-model="form.firstName"
                  type="text"
                  class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  required
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  v-model="form.lastName"
                  type="text"
                  class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  v-model="form.email"
                  type="email"
                  class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  required
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  v-model="form.phone"
                  type="tel"
                  class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
              </div>
            </div>
          </div>

          <!-- Shipping Address -->
          <div class="bg-white border border-gray-200 rounded-xl p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Shipping Address</h2>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  v-model="form.address"
                  type="text"
                  class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  required
                >
              </div>
              <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    v-model="form.city"
                    type="text"
                    class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">State/Province</label>
                  <input
                    v-model="form.state"
                    type="text"
                    class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                  <input
                    v-model="form.postalCode"
                    type="text"
                    class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                </div>
              </div>
            </div>
          </div>

          <!-- Delivery Method -->
          <div class="bg-white border border-gray-200 rounded-xl p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Delivery Method</h2>
            <div class="space-y-3">
              <label class="flex items-center p-4 border rounded-lg cursor-pointer transition-colors" :class="form.deliveryType === 'STANDARD' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'">
                <input type="radio" v-model="form.deliveryType" value="STANDARD" class="text-primary-600">
                <div class="ml-3">
                  <span class="font-medium text-gray-900">Standard Delivery</span>
                  <p class="text-sm text-gray-500">3-5 business days</p>
                </div>
              </label>
              <label class="flex items-center p-4 border rounded-lg cursor-pointer transition-colors" :class="form.deliveryType === 'EXPRESS' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'">
                <input type="radio" v-model="form.deliveryType" value="EXPRESS" class="text-primary-600">
                <div class="ml-3">
                  <span class="font-medium text-gray-900">Express Delivery</span>
                  <p class="text-sm text-gray-500">1-2 business days</p>
                </div>
              </label>
              <label class="flex items-center p-4 border rounded-lg cursor-pointer transition-colors" :class="form.deliveryType === 'PICKUP' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'">
                <input type="radio" v-model="form.deliveryType" value="PICKUP" class="text-primary-600">
                <div class="ml-3">
                  <span class="font-medium text-gray-900">Store Pickup</span>
                  <p class="text-sm text-gray-500">Ready within 2 hours</p>
                </div>
              </label>
            </div>
          </div>

          <!-- Notes -->
          <div class="bg-white border border-gray-200 rounded-xl p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Order Notes</h2>
            <textarea
              v-model="form.notes"
              rows="3"
              placeholder="Special instructions for your order..."
              class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            ></textarea>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="bg-white border border-gray-200 rounded-xl p-6 sticky top-24">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>

            <!-- Items -->
            <div class="space-y-3 mb-4 max-h-48 overflow-y-auto">
              <div v-for="item in cartStore.items" :key="item.productId" class="flex justify-between text-sm">
                <span class="text-gray-600 truncate mr-2">{{ item.productName || 'Product' }} x{{ item.quantity }}</span>
                <span class="font-medium flex-shrink-0">{{ formatCurrency(item.quantity * item.unitPrice) }}</span>
              </div>
            </div>

            <div class="border-t border-gray-200 pt-4 space-y-3">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Subtotal</span>
                <span class="font-medium">{{ formatCurrency(cartStore.subtotal) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Shipping</span>
                <span class="text-gray-500">Free</span>
              </div>
            </div>

            <div class="border-t border-gray-200 pt-4 mt-4 mb-6">
              <div class="flex justify-between">
                <span class="text-lg font-bold text-gray-900">Total</span>
                <span class="text-lg font-bold text-primary-600">{{ formatCurrency(cartStore.subtotal) }}</span>
              </div>
            </div>

            <button
              @click="submitOrder"
              :disabled="submitting || !isFormValid"
              class="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <i v-if="submitting" class="ti ti-loader animate-spin"></i>
              <span>{{ submitting ? 'Processing...' : 'Place Order' }}</span>
            </button>

            <router-link
              to="/store/cart"
              class="block w-full text-center py-3 text-gray-600 hover:text-primary-600 text-sm font-medium mt-2"
            >
              Back to Cart
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </StorefrontLayout>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { useCartStore } from '@/stores/cart'
import { useCurrency } from '@/composables/useCurrency'
import { useToast } from '@/composables/useToast'
import { ordersService } from '@/services/orders'

const router = useRouter()
const cartStore = useCartStore()
const { formatCurrency } = useCurrency()
const toast = useToast()

const submitting = ref(false)

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  deliveryType: 'STANDARD' as 'STANDARD' | 'EXPRESS' | 'PICKUP',
  notes: ''
})

const isFormValid = computed(() => {
  return form.firstName.trim() && form.email.trim() && form.address.trim() && form.city.trim() && form.postalCode.trim()
})

const submitOrder = async () => {
  if (!isFormValid.value) {
    toast.error('Please fill in all required fields')
    return
  }

  try {
    submitting.value = true

    const order = await ordersService.createOrderWithOfflineFallback({
      customerName: `${form.firstName} ${form.lastName}`.trim(),
      customerEmail: form.email,
      customerPhone: form.phone || undefined,
      shippingAddress: form.deliveryType !== 'PICKUP' ? {
        address: form.address,
        city: form.city,
        state: form.state || undefined,
        postalCode: form.postalCode,
      } : undefined,
      deliveryType: form.deliveryType,
      notes: form.notes || undefined,
      items: cartStore.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      })),
      idempotencyKey: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    })

    // Clear cart after successful order
    await cartStore.clearCart()

    // Navigate to success page
    router.push({ name: 'storefront-order-success', params: { orderId: order.order.id } })
  } catch (error) {
    console.error('Failed to place order:', error)
    toast.error('Failed to place order. Please try again.')
  } finally {
    submitting.value = false
  }
}
</script>
