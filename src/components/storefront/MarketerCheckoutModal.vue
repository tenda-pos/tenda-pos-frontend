<template>
  <TransitionRoot appear :show="isOpen" as="template">
    <Dialog as="div" @close="closeModal" class="relative z-50">
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-200 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black bg-opacity-25" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4 text-center">
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0 scale-95"
            enter-to="opacity-100 scale-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100 scale-100"
            leave-to="opacity-0 scale-95"
          >
            <DialogPanel class="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
              <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 mb-4">
                Marketer Checkout - Shopping for Customer
              </DialogTitle>

              <form @submit.prevent="handleCheckout" class="space-y-6">
                <!-- Customer Selection -->
                <div>
                  <h4 class="font-medium text-gray-900 mb-3">Select Customer</h4>
                  <div class="space-y-3">
                    <div class="flex items-center gap-3">
                      <button
                        type="button"
                        @click="customerType = 'existing'"
                        :class="[
                          'flex-1 p-4 border-2 rounded-lg text-left transition-all',
                          customerType === 'existing'
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        ]"
                      >
                        <div class="font-medium">Existing Customer</div>
                        <div class="text-sm text-gray-500">Select from your assigned customers</div>
                      </button>

                      <button
                        type="button"
                        @click="customerType = 'new'"
                        :class="[
                          'flex-1 p-4 border-2 rounded-lg text-left transition-all',
                          customerType === 'new'
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        ]"
                      >
                        <div class="font-medium">New Customer</div>
                        <div class="text-sm text-gray-500">Create a new customer</div>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Existing Customer Selection -->
                <div v-if="customerType === 'existing'">
                  <label for="existing-customer" class="block text-sm font-medium text-gray-700 mb-1">
                    Select Customer <span class="text-red-500">*</span>
                  </label>
                  <select
                    id="existing-customer"
                    v-model="form.existingCustomerId"
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Choose a customer</option>
                    <option v-for="customer in assignedCustomers" :key="customer.id" :value="customer.id">
                      {{ customer.firstName }} {{ customer.lastName }} ({{ customer.email }})
                    </option>
                  </select>
                </div>

                <!-- New Customer Form -->
                <div v-if="customerType === 'new'" class="space-y-4">
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label for="new-customer-first-name" class="block text-sm font-medium text-gray-700 mb-1">
                        First Name <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="new-customer-first-name"
                        v-model="form.newCustomer.firstName"
                        type="text"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="John"
                      />
                    </div>
                    <div>
                      <label for="new-customer-last-name" class="block text-sm font-medium text-gray-700 mb-1">
                        Last Name <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="new-customer-last-name"
                        v-model="form.newCustomer.lastName"
                        type="text"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="Doe"
                      />
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label for="new-customer-email" class="block text-sm font-medium text-gray-700 mb-1">
                        Email <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="new-customer-email"
                        v-model="form.newCustomer.email"
                        type="email"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="john@example.com"
                      />
                    </div>
                    <div>
                      <label for="new-customer-phone" class="block text-sm font-medium text-gray-700 mb-1">
                        Phone <span class="text-red-500">*</span>
                      </label>
                      <input
                        id="new-customer-phone"
                        v-model="form.newCustomer.phone"
                        type="tel"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="+1234567890"
                      />
                    </div>
                  </div>

                  <!-- Business Customer Section for New Customer -->
                  <div class="p-4 bg-gray-50 rounded-lg space-y-4">
                    <div class="flex items-center">
                      <input
                        id="new-customer-is-business"
                        v-model="form.newCustomer.isBusinessCustomer"
                        type="checkbox"
                        class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <label for="new-customer-is-business" class="ml-2 block text-sm font-medium text-gray-900">
                        Business Customer (for VAT purposes)
                      </label>
                    </div>

                    <div v-if="form.newCustomer.isBusinessCustomer" class="space-y-4 pl-6">
                      <div>
                        <label for="new-customer-business-name" class="block text-sm font-medium text-gray-700 mb-1">
                          Business Name <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="new-customer-business-name"
                          v-model="form.newCustomer.businessName"
                          type="text"
                          :required="form.newCustomer.isBusinessCustomer"
                          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="Enter business name"
                        />
                      </div>

                      <div>
                        <label for="new-customer-vat-number" class="block text-sm font-medium text-gray-700 mb-1">
                          VAT Number
                        </label>
                        <input
                          id="new-customer-vat-number"
                          v-model="form.newCustomer.vatNumber"
                          type="text"
                          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="Enter VAT registration number (optional)"
                        />
                        <p class="mt-1 text-xs text-gray-500">
                          Optional: Provide VAT number for business records
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Delivery Options -->
                <div>
                  <h4 class="font-medium text-gray-900 mb-3">Delivery Options</h4>
                  <div class="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      @click="form.deliveryType = 'PICKUP'"
                      :class="[
                        'p-4 border-2 rounded-lg text-left transition-all',
                        form.deliveryType === 'PICKUP'
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      ]"
                    >
                      <div class="flex items-center gap-3">
                        <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <div>
                          <div class="font-medium">Local Pickup</div>
                          <div class="text-sm text-gray-500">Pick up at store</div>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      @click="form.deliveryType = 'DELIVERY'"
                      :class="[
                        'p-4 border-2 rounded-lg text-left transition-all',
                        form.deliveryType === 'DELIVERY'
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      ]"
                    >
                      <div class="flex items-center gap-3">
                        <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                        </svg>
                        <div>
                          <div class="font-medium">Home Delivery</div>
                          <div class="text-sm text-gray-500">Delivered to customer</div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <!-- Delivery Address (shown only for delivery) -->
                <div v-if="form.deliveryType === 'DELIVERY'" class="space-y-4">
                  <div>
                    <label for="marketer-delivery-address" class="block text-sm font-medium text-gray-700 mb-1">
                      Delivery Address <span class="text-red-500">*</span>
                    </label>
                    <textarea
                      id="marketer-delivery-address"
                      v-model="form.deliveryAddress"
                      required
                      rows="3"
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Street address, apartment, suite, etc."
                    ></textarea>
                  </div>
                  <div>
                    <label for="marketer-delivery-city" class="block text-sm font-medium text-gray-700 mb-1">
                      City <span class="text-red-500">*</span>
                    </label>
                    <input
                      id="marketer-delivery-city"
                      v-model="form.deliveryCity"
                      type="text"
                      required
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="City name"
                    />
                  </div>
                </div>

                <!-- Payment Method -->
                <div>
                  <h4 class="font-medium text-gray-900 mb-3">Payment Method</h4>
                  <select
                    v-model="form.paymentMethod"
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Select payment method</option>
                    <option value="CASH">Cash</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>

                <!-- Bank Details Display (if bank transfer selected) -->
                <div v-if="form.paymentMethod === 'BANK_TRANSFER' && bankDetails" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 class="font-medium text-blue-900 mb-2">Bank Transfer Details</h4>
                  <div class="text-sm text-blue-800 space-y-1">
                    <p><strong>Bank Name:</strong> {{ bankDetails.bankName }}</p>
                    <p><strong>Account Name:</strong> {{ bankDetails.accountName }}</p>
                    <p><strong>Account Number:</strong> {{ bankDetails.accountNumber }}</p>
                    <p v-if="bankDetails.swiftCode"><strong>SWIFT Code:</strong> {{ bankDetails.swiftCode }}</p>
                    <p v-if="bankDetails.routingNumber"><strong>Routing Number:</strong> {{ bankDetails.routingNumber }}</p>
                    <p v-if="bankDetails.additionalInfo" class="mt-2">{{ bankDetails.additionalInfo }}</p>
                  </div>
                </div>

                <!-- Order Summary -->
                <div class="bg-gray-50 rounded-lg p-4">
                  <h4 class="font-medium text-gray-900 mb-3">Order Summary</h4>
                  <div class="space-y-2">
                    <div v-for="item in cartItems" :key="item.productId" class="flex justify-between text-sm">
                      <span>{{ item.productName }} × {{ item.quantity }}</span>
                      <span>{{ formatCurrency(item.unitPrice * item.quantity) }}</span>
                    </div>
                    <div class="border-t pt-2 mt-2 space-y-1">
                      <div class="flex justify-between text-sm text-gray-600">
                        <span>Subtotal</span>
                        <span>{{ formatCurrency(cartSubtotal) }}</span>
                      </div>
                      <div class="flex justify-between text-sm text-gray-600">
                        <span>VAT</span>
                        <span>{{ formatCurrency(cartVAT) }}</span>
                      </div>
                      <div class="flex justify-between font-semibold text-base pt-1 border-t">
                        <span>Total</span>
                        <span>{{ formatCurrency(cartTotal) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Error Message -->
                <div v-if="errorMessage" class="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p class="text-sm text-red-600">{{ errorMessage }}</p>
                </div>

                <!-- Success Message -->
                <div v-if="successMessage" class="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p class="text-sm text-green-600">{{ successMessage }}</p>
                </div>

                <!-- Action Buttons -->
                <div class="flex gap-3">
                  <button
                    type="button"
                    @click="closeModal"
                    class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    :disabled="submitting"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                    :disabled="submitting"
                  >
                    {{ submitting ? 'Processing...' : 'Place Order' }}
                  </button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { TransitionRoot, TransitionChild, Dialog, DialogPanel, DialogTitle } from '@headlessui/vue'
import { useStorefrontCart } from '@/composables/useStorefrontCart'
import apiService from '@/services/apiService'
import { paymentService, type BankDetails } from '@/services/payment'

interface Props {
  isOpen: boolean
}

interface Emits {
  (e: 'close'): void
  (e: 'success', orderId: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { cartItems, cartTotal, clearCart, getCartForCheckout } = useStorefrontCart()

// Computed properties for VAT breakdown
const cartSubtotal = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
})

const cartVAT = computed(() => {
  // VAT will be calculated by backend, for now show 0
  // This will be updated when order response includes VAT
  return 0
})

// State
const customerType = ref<'existing' | 'new'>('existing')
const assignedCustomers = ref<any[]>([])
const bankDetails = ref<BankDetails | undefined>()

const form = ref({
  existingCustomerId: '',
  newCustomer: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    isBusinessCustomer: false,
    businessName: '',
    vatNumber: '',
  },
  deliveryType: 'PICKUP' as 'PICKUP' | 'DELIVERY',
  deliveryAddress: '',
  deliveryCity: '',
  paymentMethod: ''
})

const submitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

const closeModal = () => {
  if (!submitting.value) {
    emit('close')
  }
}

const fetchAssignedCustomers = async () => {
  try {
    const response = await apiService.get('/marketers/my-customers')
    assignedCustomers.value = response as any[]
  } catch (error) {
    console.error('Error fetching assigned customers:', error)
  }
}

const fetchBankDetails = async () => {
  try {
    bankDetails.value = await paymentService.getBankDetails()
  } catch (error) {
    console.error('Error fetching bank details:', error)
  }
}

const handleCheckout = async () => {
  submitting.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const checkoutData: any = {
      deliveryType: form.value.deliveryType,
      deliveryAddress: form.value.deliveryType === 'DELIVERY' ? form.value.deliveryAddress : undefined,
      deliveryCity: form.value.deliveryType === 'DELIVERY' ? form.value.deliveryCity : undefined,
      paymentMethod: form.value.paymentMethod,
      items: getCartForCheckout()
    }

    if (customerType.value === 'existing') {
      checkoutData.existingCustomerId = form.value.existingCustomerId
    } else {
      checkoutData.newCustomer = form.value.newCustomer
    }

    const response = await apiService.post('/storefront/checkout/marketer', checkoutData)

    successMessage.value = `Order placed successfully! Order #${(response as any).orderNumber}`
    
    // Clear cart and close modal after success
    setTimeout(() => {
      clearCart()
      emit('success', (response as any).orderId)
      emit('close')
    }, 2000)
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Failed to place order. Please try again.'
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await fetchAssignedCustomers()
  await fetchBankDetails()
})
</script>
