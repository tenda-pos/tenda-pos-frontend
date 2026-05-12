<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { productsService, type CsvFieldMapping, type CsvPreviewData, type CsvImportResult } from '@/services/products'
import { useToast } from '@/composables/useToast'
import ToastContainer from '@/components/ToastContainer.vue'

const router = useRouter()
const { success, error: showError } = useToast()

// Available product fields for mapping
const productFields = [
  { value: 'id', label: 'Product ID', required: false },
  { value: 'name', label: 'Product Name *', required: true },
  { value: 'description', label: 'Description', required: false },
  { value: 'sku', label: 'SKU', required: false },
  { value: 'barcode', label: 'Barcode', required: false },
  { value: 'price', label: 'Price *', required: true },
  { value: 'unitPrice', label: 'Unit Price', required: false },
  { value: 'boxPrice', label: 'Box Price', required: false },
  { value: 'costPrice', label: 'Cost Price', required: false },
  { value: 'markupType', label: 'Markup Type', required: false },
  { value: 'markupValue', label: 'Markup Value', required: false },
  { value: 'quantityType', label: 'Quantity Type', required: false },
  { value: 'stockQuantity', label: 'Primary Stock Quantity', required: false },
  { value: 'unitStockQuantity', label: 'Unit Stock Quantity', required: false },
  { value: 'boxStockQuantity', label: 'Box Stock Quantity', required: false },
  { value: 'lowStockThreshold', label: 'Low Stock Threshold', required: false },
  { value: 'trackStock', label: 'Track Stock', required: false },
  { value: 'isActive', label: 'Is Active', required: false },
  { value: 'vatPercentage', label: 'VAT Percentage', required: false },
  { value: 'vatExempt', label: 'VAT Exempt', required: false },
  { value: 'vatRateType', label: 'VAT Rate Type', required: false },
  { value: 'categoryName', label: 'Category Name', required: false },
  { value: 'categoryId', label: 'Category ID', required: false },
  { value: 'categoryIds', label: 'Category IDs', required: false },
  { value: 'bulkPricesJson', label: 'Bulk Prices JSON', required: false },
  { value: 'imagesJson', label: 'Images JSON', required: false },
  { value: 'createdAt', label: 'Created At', required: false },
  { value: 'updatedAt', label: 'Updated At', required: false },
]

// State
const csvFile = ref<File | null>(null)
const csvContent = ref('')
const previewData = ref<CsvPreviewData | null>(null)
const fieldMapping = ref<CsvFieldMapping[]>([])
const isUploading = ref(false)
const isImporting = ref(false)
const importResult = ref<CsvImportResult | null>(null)
const currentStep = ref<'upload' | 'mapping' | 'result'>('upload')
const dragActive = ref(false)

// Computed
const requiredFieldsMapped = computed(() => {
  const requiredFields = ['name', 'price']
  const mappedFields = new Set(
    fieldMapping.value
      .filter(m => m.productField !== null)
      .map(m => m.productField)
  )
  return requiredFields.every(f => mappedFields.has(f))
})

const canImport = computed(() => {
  return requiredFieldsMapped.value && !isImporting.value
})

const fileInputRef = ref<HTMLInputElement | null>(null)

// Methods
const triggerFileInput = () => {
  fileInputRef.value?.click()
}
const handleFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files[0]) {
    processFile(input.files[0])
  }
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  dragActive.value = false
  if (event.dataTransfer?.files[0]) {
    processFile(event.dataTransfer.files[0])
  }
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  dragActive.value = true
}

const handleDragLeave = () => {
  dragActive.value = false
}

const processFile = (file: File) => {
  if (!file.name.endsWith('.csv')) {
    showError('Please upload a CSV file')
    return
  }

  csvFile.value = file
  const reader = new FileReader()

  reader.onload = async (e) => {
    const content = e.target?.result as string
    csvContent.value = content
    await uploadForPreview(content)
  }

  reader.onerror = () => {
    showError('Failed to read file')
  }

  reader.readAsText(file)
}

const uploadForPreview = async (content: string) => {
  isUploading.value = true
  try {
    const preview = await productsService.previewCsv(content)
    previewData.value = preview
    fieldMapping.value = preview.suggestedMapping
    currentStep.value = 'mapping'
    success('CSV file uploaded. Please review the field mapping.')
  } catch (err: any) {
    showError(err?.response?.data?.message || 'Failed to parse CSV file')
  } finally {
    isUploading.value = false
  }
}

const downloadSample = () => {
  productsService.downloadSampleCsv()
}

const resetUpload = () => {
  csvFile.value = null
  csvContent.value = ''
  previewData.value = null
  fieldMapping.value = []
  currentStep.value = 'upload'
  importResult.value = null
}

const goBack = () => {
  if (currentStep.value === 'mapping') {
    resetUpload()
  } else if (currentStep.value === 'result') {
    currentStep.value = 'mapping'
    importResult.value = null
  }
}

const executeImport = async () => {
  if (!canImport.value) return

  isImporting.value = true
  try {
    const result = await productsService.importCsv({
      csvContent: csvContent.value,
      fieldMapping: fieldMapping.value,
    })
    importResult.value = result
    currentStep.value = 'result'

    const total = result.created + (result.updated || 0) + result.failed
    if (result.failed === 0) {
      const message = result.updated 
        ? `Successfully processed ${total} products: ${result.created} created, ${result.updated} updated!`
        : `Successfully imported ${result.created} products!`
      success(message)
    } else {
      showError(`Import completed with ${result.failed} errors out of ${total} products`)
    }
  } catch (err: any) {
    showError(err?.response?.data?.message || 'Import failed')
  } finally {
    isImporting.value = false
  }
}

const downloadFailedItems = async () => {
  if (!csvContent.value || !fieldMapping.value) return
  
  try {
    const response = await fetch('/api/v1/products/import-csv/download-failed', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
      },
      body: JSON.stringify({
        csvContent: csvContent.value,
        fieldMapping: fieldMapping.value,
      }),
    })
    
    if (response.ok) {
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'failed-products.csv'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      success('Downloaded failed items CSV')
    } else {
      throw new Error('Failed to download failed items')
    }
  } catch (err: any) {
    showError(err?.message || 'Failed to download failed items')
  }
}

const finishImport = () => {
  router.push('/admin/products')
}
</script>

<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Bulk Import Products</h1>
          <p class="mt-1 text-sm text-gray-500">
            Import multiple products from a CSV file with field mapping validation.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <button
            v-if="currentStep !== 'upload'"
            @click="goBack"
            class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
          >
            <i class="ti ti-arrow-left mr-2"></i> Back
          </button>
          <router-link
            to="/admin/products"
            class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
          >
            <i class="ti ti-x mr-2"></i> Cancel
          </router-link>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Step 1: Upload -->
      <div v-if="currentStep === 'upload'" class="max-w-2xl mx-auto">
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div class="text-center mb-8">
            <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="ti ti-file-upload text-3xl text-primary-600"></i>
            </div>
            <h2 class="text-xl font-semibold text-gray-900 mb-2">Upload CSV File</h2>
            <p class="text-gray-600">
              Upload a CSV file containing your product data. Download our sample file to see the expected format.
            </p>
          </div>

          <!-- Sample Download -->
          <div class="bg-gray-50 rounded-lg p-4 mb-6">
            <div class="flex items-start gap-3">
              <i class="ti ti-info-circle text-primary-600 text-xl mt-0.5"></i>
              <div class="flex-1">
                <h3 class="font-medium text-gray-900 mb-1">Need a template?</h3>
                <p class="text-sm text-gray-600 mb-3">
                  Download the latest sample CSV file to see the full round-trip format, including pricing, VAT, stock, categories, images, and bulk-price metadata.
                </p>
                <button
                  @click="downloadSample"
                  class="text-primary-600 hover:text-primary-700 font-medium text-sm inline-flex items-center"
                >
                  <i class="ti ti-download mr-1"></i> Download Sample CSV
                </button>
              </div>
            </div>
          </div>

          <!-- Upload Area -->
          <div
            :class="[
              'border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer',
              dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'
            ]"
            @dragover="handleDragOver"
            @dragleave="handleDragLeave"
            @drop="handleDrop"
            @click="triggerFileInput"
          >
            <input
              ref="fileInputRef"
              type="file"
              accept=".csv"
              class="hidden"
              @change="handleFileSelect"
            />
            <i class="ti ti-upload text-4xl text-gray-400 mb-4"></i>
            <p class="text-lg font-medium text-gray-700 mb-1">
              Drop your CSV file here or click to browse
            </p>
            <p class="text-sm text-gray-500">
              Supports CSV files up to 10MB
            </p>
          </div>

          <!-- Loading State -->
          <div v-if="isUploading" class="mt-6 text-center">
            <i class="ti ti-loader-2 animate-spin text-2xl text-primary-600 mb-2"></i>
            <p class="text-gray-600">Parsing CSV file...</p>
          </div>
        </div>
      </div>

      <!-- Step 2: Field Mapping -->
      <div v-if="currentStep === 'mapping' && previewData" class="max-w-6xl mx-auto">
        <div class="bg-white rounded-xl shadow-sm border border-gray-200">
          <!-- Header -->
          <div class="p-6 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-xl font-semibold text-gray-900">Review Field Mapping</h2>
                <p class="text-gray-600 mt-1">
                  Review and adjust how CSV columns map to product fields. Preview shows the first row of data.
                </p>
              </div>
              <div class="text-right">
                <p class="text-sm text-gray-600">Total rows to import</p>
                <p class="text-2xl font-bold text-primary-600">{{ previewData.totalRows }}</p>
              </div>
            </div>
          </div>

          <div class="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <!-- Field Mapping -->
            <div>
              <h3 class="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <i class="ti ti-map"></i> Field Mapping
                <span
                  v-if="!requiredFieldsMapped"
                  class="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full"
                >
                  Missing required fields
                </span>
              </h3>

              <div class="space-y-3">
                <div
                  v-for="(mapping, index) in fieldMapping"
                  :key="index"
                  class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div class="flex-1">
                    <span class="text-xs font-medium text-gray-500 uppercase block">CSV Column</span>
                    <p class="text-sm font-medium text-gray-900">{{ mapping.csvField }}</p>
                  </div>
                  <div class="text-gray-400">
                    <i class="ti ti-arrow-right"></i>
                  </div>
                  <div class="flex-1">
                    <label :for="`field-mapping-${index}`" class="text-xs font-medium text-gray-500 uppercase block">Maps To</label>
                    <select
                      :id="`field-mapping-${index}`"
                      v-model="fieldMapping[index].productField"
                      class="block w-full mt-1 text-sm border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option :value="null">-- Ignore --</option>
                      <option
                        v-for="field in productFields"
                        :key="field.value"
                        :value="field.value"
                        :disabled="fieldMapping.some(m => m !== mapping && m.productField === field.value)"
                      >
                        {{ field.label }}
                        <span v-if="field.required" class="text-red-500">*</span>
                      </option>
                    </select>
                  </div>
                  <div class="w-8">
                    <i
                      v-if="mapping.productField"
                      class="ti ti-check text-green-500"
                    ></i>
                    <i
                      v-else
                      class="ti ti-minus text-gray-300"
                    ></i>
                  </div>
                </div>
              </div>

              <!-- Legend -->
              <div class="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 class="text-sm font-medium text-blue-900 mb-2">Required Fields</h4>
                <p class="text-sm text-blue-700">
                  <i class="ti ti-asterisk text-red-500 mr-1"></i>
                  Product Name and Price are required for all products.
                </p>
              </div>
            </div>

            <!-- Data Preview -->
            <div>
              <h3 class="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <i class="ti ti-eye"></i> Data Preview (First Row)
              </h3>

              <div class="border border-gray-200 rounded-lg overflow-hidden">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Field</th>
                      <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr
                      v-for="(value, key) in previewData.firstRow"
                      :key="key"
                      class="hover:bg-gray-50"
                    >
                      <td class="px-4 py-2 text-sm font-medium text-gray-900">{{ key }}</td>
                      <td class="px-4 py-2 text-sm text-gray-600">
                        <span v-if="value" class="font-mono">{{ value }}</span>
                        <span v-else class="text-gray-400 italic">empty</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="mt-4 p-4 bg-yellow-50 rounded-lg">
                <h4 class="text-sm font-medium text-yellow-900 mb-2 flex items-center gap-2">
                  <i class="ti ti-alert-triangle"></i> Preview Note
                </h4>
                <p class="text-sm text-yellow-700">
                  This preview shows raw CSV data. Values will be converted during import (e.g., "true" → true, "10.99" → 10.99).
                </p>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
            <div class="flex justify-between items-center">
              <button
                @click="resetUpload"
                class="text-gray-600 hover:text-gray-900 font-medium"
              >
                <i class="ti ti-refresh mr-1"></i> Start Over
              </button>
              <div class="flex gap-3">
                <button
                  @click="goBack"
                  class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  @click="executeImport"
                  :disabled="!canImport"
                  :class="[
                    'px-6 py-2 rounded-lg font-medium inline-flex items-center',
                    canImport
                      ? 'bg-primary-600 text-white hover:bg-primary-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  ]"
                >
                  <i v-if="isImporting" class="ti ti-loader-2 animate-spin mr-2"></i>
                  <i v-else class="ti ti-check mr-2"></i>
                  {{ isImporting ? 'Importing...' : `Import ${previewData.totalRows} Products` }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Import Results -->
      <div v-if="currentStep === 'result' && importResult" class="max-w-3xl mx-auto">
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div class="text-center mb-8">
            <div
              :class="[
                'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4',
                importResult.failed === 0 ? 'bg-green-100' : importResult.created > 0 ? 'bg-yellow-100' : 'bg-red-100'
              ]"
            >
              <i
                :class="[
                  'text-3xl',
                  importResult.failed === 0 ? 'ti ti-check text-green-600' : importResult.created > 0 ? 'ti ti-alert-triangle text-yellow-600' : 'ti ti-x text-red-600'
                ]"
              ></i>
            </div>
            <h2 class="text-xl font-semibold text-gray-900 mb-2">
              Import {{ importResult.failed === 0 ? 'Successful' : importResult.created > 0 ? 'Partially Successful' : 'Failed' }}
            </h2>
            <p class="text-gray-600">
              {{ importResult.created }} created
              <span v-if="importResult.updated">
                , {{ importResult.updated }} updated
              </span>
              <span v-if="importResult.failed > 0">
                , {{ importResult.failed }} failed
              </span>
            </p>
          </div>

          <!-- Summary Stats -->
          <div class="grid grid-cols-3 gap-4 mb-6">
            <div class="bg-green-50 rounded-lg p-4 text-center">
              <p class="text-3xl font-bold text-green-600">{{ importResult.created }}</p>
              <p class="text-sm text-green-700">Created</p>
            </div>
            <div class="bg-blue-50 rounded-lg p-4 text-center">
              <p class="text-3xl font-bold text-blue-600">{{ importResult.updated || 0 }}</p>
              <p class="text-sm text-blue-700">Updated</p>
            </div>
            <div
              :class="[
                'rounded-lg p-4 text-center',
                importResult.failed === 0 ? 'bg-gray-50' : 'bg-red-50'
              ]"
            >
              <p :class="['text-3xl font-bold', importResult.failed === 0 ? 'text-gray-600' : 'text-red-600']">
                {{ importResult.failed }}
              </p>
              <p :class="['text-sm', importResult.failed === 0 ? 'text-gray-700' : 'text-red-700']">Failed</p>
            </div>
          </div>

          <!-- Error Details -->
          <div v-if="importResult.errors.length > 0" class="mb-6">
            <h3 class="text-sm font-medium text-gray-900 mb-3">Error Details</h3>
            <div class="bg-red-50 rounded-lg p-4 max-h-64 overflow-y-auto">
              <ul class="space-y-2">
                <li
                  v-for="(error, index) in importResult.errors.slice(0, 10)"
                  :key="index"
                  class="text-sm text-red-700"
                >
                  <span class="font-medium">Row {{ error.row }}:</span>
                  {{ error.message }}
                  <span v-if="error.field !== 'general'" class="text-red-500">
                    ({{ error.field }}: {{ error.value || 'empty' }})
                  </span>
                </li>
                <li v-if="importResult.errors.length > 10" class="text-sm text-red-600 italic">
                  ... and {{ importResult.errors.length - 10 }} more errors
                </li>
              </ul>
            </div>
          </div>

          <!-- Warnings -->
          <div v-if="importResult.warnings.length > 0" class="mb-6">
            <h3 class="text-sm font-medium text-gray-900 mb-3">Warnings</h3>
            <div class="bg-yellow-50 rounded-lg p-4">
              <ul class="space-y-1">
                <li
                  v-for="(warning, index) in importResult.warnings"
                  :key="index"
                  class="text-sm text-yellow-700"
                >
                  <i class="ti ti-alert-circle mr-1"></i> {{ warning }}
                </li>
              </ul>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-center gap-3">
            <button
              v-if="importResult.failed > 0"
              @click="downloadFailedItems"
              class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium"
            >
              <i class="ti ti-download mr-1"></i> Download Failed Items
            </button>
            <button
              v-if="importResult.failed > 0"
              @click="currentStep = 'mapping'"
              class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              <i class="ti ti-arrow-left mr-1"></i> Back to Mapping
            </button>
            <button
              @click="finishImport"
              class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
            >
              <i class="ti ti-list mr-1"></i> View Products
            </button>
          </div>
        </div>
      </div>
    </div>

    <ToastContainer />
  </DashboardLayout>
</template>
