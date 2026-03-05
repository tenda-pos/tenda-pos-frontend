<template>
  <div class="max-w-2xl mx-auto">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Payment Settings</h1>
      <p class="mt-2 text-gray-600">Configure which payment methods are available in your store</p>
    </div>

    <div class="bg-white shadow rounded-lg">
      <div class="px-6 py-5 sm:p-6">
        <div class="space-y-6">
          <!-- Payment Methods -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 mb-4">Payment Methods</h3>
            <p class="text-sm text-gray-500 mb-4">
              Select the payment methods you want to support in your store
            </p>

            <div class="space-y-3">
              <label
                v-for="method in availablePaymentMethods"
                :key="method.value"
                class="relative flex items-start p-4 border rounded-lg cursor-pointer transition-colors"
                :class="{
                  'border-primary-500 bg-primary-50': enabledMethods.includes(method.value),
                  'border-gray-200 hover:bg-gray-50': !enabledMethods.includes(method.value),
                }"
              >
                <input
                  type="checkbox"
                  :value="method.value"
                  v-model="enabledMethods"
                  class="mt-0.5 h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  :disabled="loading || updating"
                />
                <div class="ml-3 flex items-center">
                  <i :class="method.icon" class="text-xl text-gray-600 mr-3"></i>
                  <div>
                    <span class="block font-medium text-gray-900">
                      {{ method.name }}
                    </span>
                    <span class="block text-sm text-gray-500">
                      {{ method.description }}
                    </span>
                  </div>
                </div>
              </label>
            </div>
          </div>

          <!-- Warning Message -->
          <div v-if="enabledMethods.length === 0" class="rounded-md bg-yellow-50 p-4">
            <div class="flex">
              <i class="ti ti-alert-triangle text-yellow-400"></i>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-yellow-800">
                  At least one payment method is required
                </h3>
                <p class="mt-2 text-sm text-yellow-700">
                  You must select at least one payment method to continue.
                </p>
              </div>
            </div>
          </div>

          <!-- Save Button -->
          <div class="pt-4">
            <button
              @click="saveSettings"
              :disabled="loading || updating || enabledMethods.length === 0 || !hasChanges"
              class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <i v-if="updating" class="ti ti-loader-2 animate-spin mr-2"></i>
              {{ updating ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Bank Details Section -->
    <div v-if="enabledMethods.includes(PaymentMethod.BANK_TRANSFER)" class="mt-8 bg-white shadow rounded-lg">
      <div class="px-6 py-5 sm:p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Bank Transfer Details</h3>
        <p class="text-sm text-gray-500 mb-4">
          These details will be displayed to customers and cashiers when Bank Transfer is selected
        </p>
        
        <div class="space-y-4">
          <div>
            <label for="bank-name" class="block text-sm font-medium text-gray-700 mb-1">Bank Name *</label>
            <input
              id="bank-name"
              v-model="bankDetails.bankName"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., First National Bank"
            />
          </div>
          
          <div>
            <label for="account-name" class="block text-sm font-medium text-gray-700 mb-1">Account Name *</label>
            <input
              id="account-name"
              v-model="bankDetails.accountName"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Business Name Ltd"
            />
          </div>
          
          <div>
            <label for="account-number" class="block text-sm font-medium text-gray-700 mb-1">Account Number *</label>
            <input
              id="account-number"
              v-model="bankDetails.accountNumber"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., 1234567890"
            />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label for="swift-code" class="block text-sm font-medium text-gray-700 mb-1">SWIFT Code (Optional)</label>
              <input
                id="swift-code"
                v-model="bankDetails.swiftCode"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., ABCDUS33"
              />
            </div>
            
            <div>
              <label for="routing-number" class="block text-sm font-medium text-gray-700 mb-1">Routing Number (Optional)</label>
              <input
                id="routing-number"
                v-model="bankDetails.routingNumber"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., 123456789"
              />
            </div>
          </div>
          
          <div>
            <label for="additional-info" class="block text-sm font-medium text-gray-700 mb-1">Additional Information (Optional)</label>
            <textarea
              id="additional-info"
              v-model="bankDetails.additionalInfo"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Any additional instructions for bank transfers..."
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- Info Section -->
    <div class="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div class="flex">
        <i class="ti ti-info-circle text-blue-400 text-lg"></i>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-blue-800">About Payment Methods</h3>
          <div class="mt-2 text-sm text-blue-700">
            <p class="mb-2">
              <strong>Cash:</strong> Traditional cash payments handled at the register
            </p>
            <p>
              <strong>Bank Transfer:</strong> Direct bank transfers - configure your bank details above
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToast } from '@/composables/useToast'
import { paymentService, type PaymentSettings, PaymentMethod } from '@/services/payment'

const { success, error } = useToast()

// State
const loading = ref(true)
const updating = ref(false)
const settings = ref<PaymentSettings>({ enabledMethods: [] })
const enabledMethods = ref<PaymentMethod[]>([])

// Bank details state
const bankDetails = ref({
  bankName: '',
  accountName: '',
  accountNumber: '',
  swiftCode: '',
  routingNumber: '',
  additionalInfo: ''
})

// Available payment methods with their details
const availablePaymentMethods = [
  {
    value: PaymentMethod.CASH,
    name: 'Cash',
    description: 'Physical cash payments',
    icon: 'ti ti-coin',
  },
  {
    value: PaymentMethod.BANK_TRANSFER,
    name: 'Bank Transfer',
    description: 'Direct bank transfers',
    icon: 'ti ti-building-bank',
  },
]

// Computed
const hasChanges = computed(() => {
  return (
    JSON.stringify(enabledMethods.value.sort()) !==
    JSON.stringify(settings.value.enabledMethods.sort())
  )
})

// Methods
const loadSettings = async () => {
  try {
    loading.value = true
    settings.value = await paymentService.getSettings()
    enabledMethods.value = [...settings.value.enabledMethods]
    if (settings.value.bankDetails) {
      bankDetails.value = {
        bankName: settings.value.bankDetails.bankName || '',
        accountName: settings.value.bankDetails.accountName || '',
        accountNumber: settings.value.bankDetails.accountNumber || '',
        swiftCode: settings.value.bankDetails.swiftCode || '',
        routingNumber: settings.value.bankDetails.routingNumber || '',
        additionalInfo: settings.value.bankDetails.additionalInfo || ''
      }
    }
  } catch (err) {
    console.error('Failed to load payment settings:', err)
    error('Failed to load payment settings')
  } finally {
    loading.value = false
  }
}

const saveSettings = async () => {
  if (enabledMethods.value.length === 0) {
    error('At least one payment method must be enabled')
    return
  }

  // Validate bank details if bank transfer is enabled
  if (enabledMethods.value.includes(PaymentMethod.BANK_TRANSFER)) {
    if (!bankDetails.value.bankName || !bankDetails.value.accountName || !bankDetails.value.accountNumber) {
      error('Bank details are required when Bank Transfer is enabled')
      return
    }
  }

  try {
    updating.value = true
    const settingsToSave = {
      enabledMethods: enabledMethods.value,
      bankDetails: enabledMethods.value.includes(PaymentMethod.BANK_TRANSFER) ? bankDetails.value : undefined
    }
    await paymentService.updateSettings(settingsToSave)
    settings.value = settingsToSave
    success('Payment settings updated successfully')
  } catch (err) {
    console.error('Failed to save payment settings:', err)
    error('Failed to save payment settings')
  } finally {
    updating.value = false
  }
}

// Lifecycle
onMounted(() => {
  loadSettings()
})
</script>
