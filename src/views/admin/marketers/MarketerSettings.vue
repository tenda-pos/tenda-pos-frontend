<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Marketer Settings</h1>
      <p class="mt-1 text-sm text-gray-600">Configure marketer application and approval settings</p>
    </div>

    <div class="max-w-3xl">
      <!-- Approval Settings Card -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-lg font-semibold mb-4">Application Approval</h2>
        
        <div class="space-y-4">
          <div class="flex items-start">
            <div class="flex items-center h-5">
              <input
                id="auto-approve"
                v-model="settings.autoApprove"
                type="checkbox"
                class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
            <div class="ml-3">
              <label for="auto-approve" class="font-medium text-gray-700">
                Automatic Approval
              </label>
              <p class="text-sm text-gray-600">
                Automatically approve all marketer applications without manual review
              </p>
            </div>
          </div>

          <div class="flex items-start">
            <div class="flex items-center h-5">
              <input
                id="require-experience"
                v-model="settings.requireExperience"
                type="checkbox"
                class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
            <div class="ml-3">
              <label for="require-experience" class="font-medium text-gray-700">
                Require Experience
              </label>
              <p class="text-sm text-gray-600">
                Require applicants to have sales or customer service experience
              </p>
            </div>
          </div>

          <div class="flex items-start">
            <div class="flex items-center h-5">
              <input
                id="email-notifications"
                v-model="settings.emailNotifications"
                type="checkbox"
                class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
            <div class="ml-3">
              <label for="email-notifications" class="font-medium text-gray-700">
                Email Notifications
              </label>
              <p class="text-sm text-gray-600">
                Send email notifications when new applications are submitted
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Commission Settings Card -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-lg font-semibold mb-4">Global Commission Settings</h2>
        <p class="text-sm text-gray-500 mb-4">Default commission applied to all marketers unless overridden individually.</p>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Commission Type
            </label>
            <select
              v-model="settings.commissionType"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="PERCENTAGE">Percentage of order total</option>
              <option value="FIXED">Fixed amount per order</option>
              <option value="PERCENTAGE_AND_FIXED">Percentage + Fixed amount</option>
            </select>
            <p class="mt-1 text-sm text-gray-600">
              How commission is calculated for each order
            </p>
          </div>

          <div v-if="settings.commissionType === 'PERCENTAGE' || settings.commissionType === 'PERCENTAGE_AND_FIXED'">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Commission Rate (%)
            </label>
            <input
              v-model.number="settings.commissionPercentage"
              type="number"
              min="0"
              max="100"
              step="0.1"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="5.0"
            />
            <p class="mt-1 text-sm text-gray-600">
              Percentage of order total that marketers earn as commission
            </p>
          </div>

          <div v-if="settings.commissionType === 'FIXED' || settings.commissionType === 'PERCENTAGE_AND_FIXED'">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Fixed Amount
            </label>
            <input
              v-model.number="settings.commissionFixedAmount"
              type="number"
              min="0"
              step="0.01"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="0.00"
            />
            <p class="mt-1 text-sm text-gray-600">
              Fixed amount earned per order
            </p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Commission Cap (optional)
            </label>
            <input
              v-model.number="settings.commissionCapAmount"
              type="number"
              min="0"
              step="0.01"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="No cap"
            />
            <p class="mt-1 text-sm text-gray-600">
              Maximum commission per order (leave empty for no cap)
            </p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Minimum Order for Commission
            </label>
            <input
              v-model.number="settings.minOrderForCommission"
              type="number"
              min="0"
              step="0.01"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="0.00"
            />
            <p class="mt-1 text-sm text-gray-600">
              Minimum order amount required to earn commission
            </p>
          </div>
        </div>
      </div>

      <!-- Customer Assignment Settings Card -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-lg font-semibold mb-4">Customer Assignment</h2>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Maximum Customers per Marketer
            </label>
            <input
              v-model.number="settings.maxCustomersPerMarketer"
              type="number"
              min="0"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="0 for unlimited"
            />
            <p class="mt-1 text-sm text-gray-600">
              Maximum number of customers that can be assigned to a single marketer (0 for unlimited)
            </p>
          </div>

          <div class="flex items-start">
            <div class="flex items-center h-5">
              <input
                id="auto-assign"
                v-model="settings.autoAssignNewCustomers"
                type="checkbox"
                class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
            <div class="ml-3">
              <label for="auto-assign" class="font-medium text-gray-700">
                Auto-assign New Customers
              </label>
              <p class="text-sm text-gray-600">
                Automatically assign new customers created by marketers to those marketers
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Application Requirements Card -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-lg font-semibold mb-4">Application Requirements</h2>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Minimum Age
            </label>
            <input
              v-model.number="settings.minimumAge"
              type="number"
              min="0"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="18"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Application Message
            </label>
            <textarea
              v-model="settings.applicationMessage"
              rows="4"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter a message to display to applicants..."
            ></textarea>
            <p class="mt-1 text-sm text-gray-600">
              Message displayed to users when they apply to become marketers
            </p>
          </div>
        </div>
      </div>

      <!-- Error/Success Messages -->
      <div v-if="errorMessage" class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-sm text-red-600">{{ errorMessage }}</p>
      </div>

      <div v-if="successMessage" class="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
        <p class="text-sm text-green-600">{{ successMessage }}</p>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-3">
        <button
          @click="resetSettings"
          class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          :disabled="saving"
        >
          Reset to Defaults
        </button>
        <button
          @click="saveSettings"
          class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
          :disabled="saving"
        >
          {{ saving ? 'Saving...' : 'Save Settings' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import apiService from '@/services/apiService'

const settings = ref({
  autoApprove: false,
  requireExperience: false,
  emailNotifications: true,
  commissionType: 'PERCENTAGE' as string,
  commissionPercentage: 5.0,
  commissionFixedAmount: 0,
  commissionCapAmount: null as number | null,
  minOrderForCommission: 0,
  maxCustomersPerMarketer: 0,
  autoAssignNewCustomers: true,
  minimumAge: 18,
  applicationMessage: ''
})

const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const defaultSettings = {
  autoApprove: false,
  requireExperience: false,
  emailNotifications: true,
  commissionType: 'PERCENTAGE' as string,
  commissionPercentage: 5.0,
  commissionFixedAmount: 0,
  commissionCapAmount: null as number | null,
  minOrderForCommission: 0,
  maxCustomersPerMarketer: 0,
  autoAssignNewCustomers: true,
  minimumAge: 18,
  applicationMessage: ''
}

const fetchSettings = async () => {
  try {
    const response = await apiService.get('/settings/marketer')
    if (response) {
      settings.value = { ...defaultSettings, ...response }
    }
  } catch (error) {
    console.error('Error fetching marketer settings:', error)
  }
}

const saveSettings = async () => {
  saving.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await apiService.put('/settings/marketer', settings.value)
    successMessage.value = 'Settings saved successfully!'
    
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Failed to save settings'
  } finally {
    saving.value = false
  }
}

const resetSettings = () => {
  if (confirm('Are you sure you want to reset all settings to defaults?')) {
    settings.value = { ...defaultSettings }
  }
}

onMounted(() => {
  fetchSettings()
})
</script>
