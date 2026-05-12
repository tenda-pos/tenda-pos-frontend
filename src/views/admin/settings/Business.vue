<template>
  <DashboardLayout>
    <div class="p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Business Settings</h1>
        <p class="mt-1 text-sm text-gray-600">
          Configure your business information and VAT settings
        </p>
      </div>

      <div v-if="errorMessage" class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-sm text-red-600">{{ errorMessage }}</p>
      </div>

      <div v-if="successMessage" class="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
        <p class="text-sm text-green-600">{{ successMessage }}</p>
      </div>

      <div class="bg-white shadow rounded-lg">
        <form @submit.prevent="saveSettings" class="p-6 space-y-6">
          <!-- Business Information -->
          <div>
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Business Information</h2>
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Business Name <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="form.name"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter business name"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Tax ID
                </label>
                <input
                  v-model="form.taxId"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter tax ID"
                />
              </div>

              <div class="sm:col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Business Address
                </label>
                <textarea
                  v-model="form.address"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter business address"
                ></textarea>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  v-model="form.phone"
                  type="tel"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  v-model="form.email"
                  type="email"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter email address"
                />
              </div>

              <div class="sm:col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Receipt Footer
                </label>
                <textarea
                  v-model="form.receiptFooter"
                  rows="2"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Thank you for your business!"
                ></textarea>
              </div>

              <div class="sm:col-span-2">
                <label for="default-placeholder-upload" class="block text-sm font-medium text-gray-700 mb-2">
                  Default Product Placeholder Image
                </label>
                <div class="flex items-start gap-4">
                  <div class="flex-shrink-0">
                    <div class="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50">
                      <img
                        v-if="placeholderPreview || form.defaultProductPlaceholderUrl"
                        :src="placeholderPreview || form.defaultProductPlaceholderUrl || ''"
                        alt="Default Product Placeholder"
                        class="w-full h-full object-contain"
                      />
                      <i v-else class="ti ti-photo text-4xl text-gray-400"></i>
                    </div>
                  </div>
                  <div class="flex-1">
                    <input
                      id="default-placeholder-upload"
                      ref="placeholderInput"
                      type="file"
                      accept="image/*"
                      class="hidden"
                      @change="handlePlaceholderSelect"
                    />
                    <div class="flex flex-wrap gap-2">
                      <button
                        type="button"
                        @click="placeholderInput?.click()"
                        :disabled="uploadingPlaceholder"
                        class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                      >
                        <i v-if="uploadingPlaceholder" class="ti ti-loader animate-spin mr-2"></i>
                        {{ uploadingPlaceholder ? 'Uploading...' : 'Choose Image' }}
                      </button>
                      <button
                        v-if="form.defaultProductPlaceholderUrl"
                        type="button"
                        @click="clearPlaceholderImage"
                        class="px-4 py-2 border border-red-300 rounded-md text-sm font-medium text-red-600 bg-white hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                    <p class="mt-2 text-sm text-gray-500">
                      Optional: This image is used when a product has no uploaded photos.
                    </p>
                  </div>
                </div>
              </div>

              <div class="sm:col-span-2">
                <div class="flex items-start justify-between rounded-lg border border-gray-200 p-4">
                  <div class="pr-4">
                    <label for="allow-bulk-product-image-update" class="text-sm font-medium text-gray-900">
                      Enable Bulk Product Image Override
                    </label>
                    <p class="mt-1 text-sm text-gray-500">
                      Show the bulk image action in Product Inventory so Admin can apply one generic image to selected products.
                    </p>
                  </div>
                  <label for="allow-bulk-product-image-update" class="relative inline-flex items-center cursor-pointer">
                    <input
                      id="allow-bulk-product-image-update"
                      v-model="form.allowBulkProductImageUpdate"
                      type="checkbox"
                      class="sr-only peer"
                    />
                    <div class="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- VAT Configuration -->
          <div class="border-t pt-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">VAT Configuration</h2>
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div class="flex">
                <div class="flex-shrink-0">
                  <svg class="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
                  </svg>
                </div>
                <div class="ml-3">
                  <p class="text-sm text-blue-700">
                    This is the default VAT percentage applied to all products. You can override this for individual products in the product form.
                  </p>
                </div>
              </div>
            </div>

            <div class="max-w-md">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Default VAT Percentage (%)
              </label>
              <div class="relative">
                <input
                  v-model.number="form.vatPercentage"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  class="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <span class="text-gray-500 text-sm">%</span>
                </div>
              </div>
              <p class="mt-2 text-sm text-gray-500">
                Enter the VAT rate (e.g., 18 for 18% VAT). Set to 0 to disable VAT.
              </p>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              @click="loadSettings"
              :disabled="loading"
              class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Reset
            </button>
            <button
              type="submit"
              :disabled="loading"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {{ loading ? 'Saving...' : 'Save Settings' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import apiService from '@/services/apiService'
import { settingsService } from '@/services/settings'

const form = ref({
  name: '',
  address: '',
  phone: '',
  email: '',
  taxId: '',
  receiptFooter: '',
  defaultProductPlaceholderUrl: null as string | null,
  vatPercentage: 0,
  allowBulkProductImageUpdate: false,
})

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const placeholderPreview = ref<string | null>(null)
const uploadingPlaceholder = ref(false)
const placeholderInput = ref<HTMLInputElement | null>(null)

const normalizeImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null

  try {
    const parsed = new URL(url)
    parsed.search = ''
    parsed.hash = ''
    return parsed.toString()
  } catch {
    return url
  }
}

const loadSettings = async () => {
  try {
    const response = await apiService.get<typeof form.value>('/settings/business')
    Object.assign(form.value, response)
    form.value.defaultProductPlaceholderUrl = normalizeImageUrl(form.value.defaultProductPlaceholderUrl)
    placeholderPreview.value = form.value.defaultProductPlaceholderUrl
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Failed to load settings'
  }
}

const handlePlaceholderSelect = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files || !input.files[0]) return

  const file = input.files[0]

  const reader = new FileReader()
  reader.onload = (e) => {
    placeholderPreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)

  try {
    uploadingPlaceholder.value = true
    const result = await settingsService.uploadBusinessPlaceholder(file)
    const normalizedUrl = normalizeImageUrl(result.url)
    form.value.defaultProductPlaceholderUrl = normalizedUrl
    placeholderPreview.value = normalizedUrl
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || error?.message || 'Failed to upload placeholder image'
    placeholderPreview.value = form.value.defaultProductPlaceholderUrl
  } finally {
    uploadingPlaceholder.value = false
    input.value = ''
  }
}

const clearPlaceholderImage = () => {
  form.value.defaultProductPlaceholderUrl = null
  placeholderPreview.value = null
}

const saveSettings = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await apiService.post('/settings/business', form.value)
    successMessage.value = 'Settings saved successfully'
    
    // Clear success message after 3 seconds
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Failed to save settings'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadSettings()
})
</script>
