<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { productsService, type CreateProductDto } from '@/services/products'
import type { Category, ProductImage } from '@/types/product'
import { useToast } from '@/composables/useToast'
import ToastContainer from '@/components/ToastContainer.vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import ImageUpload from '@/components/ImageUpload.vue'
import { useBusinessSettingsStore, MarkupCalculationMode } from '@/stores/businessSettings'

const route = useRoute()
const router = useRouter()
const { success, error: showError } = useToast()
const settingsStore = useBusinessSettingsStore()

// State
const loading = ref(false)
const submitting = ref(false)
const categories = ref<Category[]>([])
const isNewCategoryModalOpen = ref(false)
const newCategoryName = ref('')
const newCategoryDescription = ref('')
const categoryToAssign = ref<string | null>(null)

// Determine if editing or creating
const productId = computed(() => route.params.id as string | undefined)
const isEditMode = computed(() => !!productId.value)

// Form state
const form = reactive<CreateProductDto & { images: ProductImage[]; categoryIds: string[]; bulkPrices: Array<{ quantity: number; price: number }> }>({
  name: '',
  description: '',
  sku: '',
  barcode: '',
  price: 0,
  unitPrice: undefined, // Price for individual units
  boxPrice: undefined,   // Price for boxes
  costPrice: undefined,
  categoryId: null,
  isActive: true,
  trackStock: true,
  stockQuantity: 0,
  unitStockQuantity: 0,
  boxStockQuantity: 0,
  lowStockThreshold: 10,
  vatPercentage: undefined,
  vatExempt: false,
  vatRateType: 'STANDARD',
  images: [],
  categoryIds: [],
  bulkPrices: [],
  quantityType: 'BOX',
})

const selectedCategories = computed(() =>
  categories.value.filter((category) => form.categoryIds.includes(category.id)),
)

const unassignedCategories = computed(() =>
  categories.value.filter((category) => !form.categoryIds.includes(category.id)),
)

const errors = reactive<Record<string, string>>({})

// Markup calculation
const markupType = ref<'percentage' | 'fixed'>('percentage')
const markupValue = ref<number>(0)

// Load categories
const loadCategories = async () => {
  try {
    categories.value = await productsService.getCategories()
  } catch (err) {
    console.error('Failed to load categories:', err)
  }
}

// Load product if editing
const loadProduct = async () => {
  if (!productId.value) return

  loading.value = true
  try {
    const product = await productsService.getProduct(productId.value)
    form.name = product.name
    form.description = product.description || ''
    form.sku = product.sku
    form.barcode = product.barcode || ''
    form.price = product.price
    form.unitPrice = product.unitPrice ?? undefined
    form.boxPrice = product.boxPrice ?? undefined
    form.costPrice = product.costPrice
    form.categoryId = product.categoryId || null
    form.categoryIds = product.categories?.map((category) => category.id)
      || (product.categoryId ? [product.categoryId] : [])
    form.isActive = product.isActive
    form.trackStock = product.trackStock
    form.stockQuantity = product.stockQuantity
    form.unitStockQuantity = product.unitStockQuantity ?? product.stockQuantity ?? 0
    form.boxStockQuantity = product.boxStockQuantity ?? 0
    form.lowStockThreshold = product.lowStockThreshold
    form.vatPercentage = product.vatPercentage
    form.vatExempt = product.vatExempt || false
    form.vatRateType = product.vatRateType || 'STANDARD'
    form.images = product.images || []
    form.bulkPrices = product.bulkPrices || []
    form.quantityType = product.quantityType || 'BOX'

    // Prefer persisted markup values, fallback to computed value for legacy records
    if (product.markupType && product.markupValue !== undefined) {
      markupType.value = product.markupType
      markupValue.value = product.markupValue
    } else if (product.costPrice && product.price > product.costPrice) {
      const diff = product.price - product.costPrice
      const percentage = (diff / product.costPrice) * 100
      markupType.value = 'percentage'
      markupValue.value = Math.round(percentage * 100) / 100
    } else {
      markupType.value = 'percentage'
      markupValue.value = 0
    }
  } catch (err: any) {
    showError(err?.response?.data?.message || 'Failed to load product')
    router.push('/admin/products')
  } finally {
    loading.value = false
  }
}

// Calculate selling price from cost price and markup
const calculatePriceFromMarkup = () => {
  if (!markupValue.value) return

  const mode = settingsStore.markupCalculationMode
  let basePrice: number

  // Determine base price based on markup calculation mode
  if (mode === MarkupCalculationMode.COST_BASED) {
    // Cost-based: require cost price
    if (!form.costPrice) return
    basePrice = form.costPrice
  } else if (mode === MarkupCalculationMode.PRICE_BASED) {
    // Price-based: always use current selling price
    basePrice = form.price || 0
  } else {
    // Flexible: use cost price if available, otherwise use selling price
    basePrice = form.costPrice || form.price || 0
  }

  if (!basePrice) return

  if (markupType.value === 'percentage') {
    form.price = basePrice * (1 + markupValue.value / 100)
  } else {
    form.price = basePrice + markupValue.value
  }

  // Round to 2 decimal places
  form.price = Math.round(form.price * 100) / 100
}

// Calculate markup from cost and selling price
const calculateMarkupFromPrice = () => {
  const mode = settingsStore.markupCalculationMode

  // Price-based mode doesn't auto-calculate markup from cost
  if (mode === MarkupCalculationMode.PRICE_BASED) {
    return
  }

  // Only calculate markup if both cost price and selling price exist
  if (!form.costPrice || !form.price || form.costPrice >= form.price) {
    // Don't reset markup value if user is manually entering it
    return
  }

  // Auto-calculate markup for cost-based and flexible modes
  if (markupType.value === 'percentage') {
    const diff = form.price - form.costPrice
    markupValue.value = Math.round(((diff / form.costPrice) * 100) * 100) / 100
  } else {
    markupValue.value = Math.round((form.price - form.costPrice) * 100) / 100
  }
}

// Validation
const validateForm = (): boolean => {
  Object.keys(errors).forEach((key) => delete errors[key])

  if (!form.name.trim()) {
    errors.name = 'Product name is required'
  }

  if (form.price === undefined || form.price === null || form.price < 0) {
    errors.price = 'Selling price must be 0 or greater'
  }

  if (form.costPrice !== undefined && form.costPrice !== null && form.costPrice < 0) {
    errors.costPrice = 'Cost price cannot be negative'
  }

  if (form.costPrice !== undefined && form.costPrice !== null && form.costPrice > form.price) {
    errors.costPrice = 'Cost price cannot be higher than selling price'
  }

  // Validate unit and box prices
  if (form.unitPrice !== undefined && form.unitPrice !== null && form.unitPrice < 0) {
    errors.unitPrice = 'Unit price cannot be negative'
  }
  
  if (form.boxPrice !== undefined && form.boxPrice !== null && form.boxPrice < 0) {
    errors.boxPrice = 'Box price cannot be negative'
  }

  if (form.unitStockQuantity !== undefined && form.unitStockQuantity < 0) {
    errors.unitStockQuantity = 'Unit stock quantity cannot be negative'
  }

  if (form.boxStockQuantity !== undefined && form.boxStockQuantity < 0) {
    errors.boxStockQuantity = 'Box stock quantity cannot be negative'
  }

  if (form.lowStockThreshold !== undefined && form.lowStockThreshold < 0) {
    errors.lowStockThreshold = 'Low stock alert cannot be negative'
  }

  // Validate bulk prices
  form.bulkPrices.forEach((bulkPrice, index) => {
    if (bulkPrice.quantity <= 0) {
      errors[`bulkPriceQuantity_${index}`] = 'Quantity must be greater than 0'
    }
    
    if (bulkPrice.price < 0) {
      errors[`bulkPricePrice_${index}`] = 'Price cannot be negative'
    } else if (bulkPrice.price > form.price) {
      errors[`bulkPricePrice_${index}`] = 'Wholesale price cannot be higher than retail price'
    }
  })

  // Check for duplicate quantities
  const quantities = form.bulkPrices.map(bp => bp.quantity)
  const uniqueQuantities = new Set(quantities)
  if (quantities.length !== uniqueQuantities.size) {
    errors.bulkPrices = 'Bulk price quantities must be unique'
  }

  return Object.keys(errors).length === 0
}

// Save product
const saveProduct = async () => {
  if (!validateForm()) {
    showError('Please fix the errors before saving')
    return
  }

  submitting.value = true
  try {
    const data: CreateProductDto & { images: ProductImage[]; categoryIds: string[]; bulkPrices: Array<{ quantity: number; price: number }> } = {
      name: form.name.trim(),
      description: form.description?.trim() || undefined,
      sku: form.sku?.trim() || undefined,
      barcode: form.barcode?.trim() || undefined,
      price: Number(form.price),
      unitPrice: form.unitPrice === undefined ? undefined : Number(form.unitPrice),
      boxPrice: form.boxPrice === undefined ? undefined : Number(form.boxPrice),
      costPrice: form.costPrice === undefined ? undefined : Number(form.costPrice),
      markupType: markupType.value,
      markupValue: Number((markupValue.value || 0).toFixed(2)),
      categoryId: form.categoryIds[0] || null,
      categoryIds: [...form.categoryIds],
      isActive: form.isActive,
      trackStock: form.trackStock,
      stockQuantity: Number(form.quantityType === 'BOX' ? form.boxStockQuantity || 0 : form.unitStockQuantity || 0),
      unitStockQuantity: Number(form.unitStockQuantity || 0),
      boxStockQuantity: Number(form.boxStockQuantity || 0),
      lowStockThreshold: Number(form.lowStockThreshold || 10),
      vatPercentage: form.vatPercentage === undefined ? undefined : Number(form.vatPercentage),
      vatExempt: form.vatExempt,
      vatRateType: form.vatRateType,
      images: form.images,
      bulkPrices: form.bulkPrices,
      quantityType: form.quantityType,
    }

    if (isEditMode.value && productId.value) {
      await productsService.updateProduct(productId.value, data)
      success('Product updated successfully')
    } else {
      await productsService.createProduct(data)
      success('Product created successfully')
    }

    router.push('/admin/products')
  } catch (err: any) {
    const message = err?.response?.data?.message || 'Failed to save product'
    showError(message)
    console.error('Save error:', err)
  } finally {
    submitting.value = false
  }
}

const assignCategory = () => {
  if (!categoryToAssign.value) return
  if (!form.categoryIds.includes(categoryToAssign.value)) {
    form.categoryIds.push(categoryToAssign.value)
  }
  categoryToAssign.value = null
}

const removeAssignedCategory = (categoryId: string) => {
  form.categoryIds = form.categoryIds.filter((id) => id !== categoryId)
}

// Create new category
const createCategory = async () => {
  if (!newCategoryName.value.trim()) {
    showError('Category name is required')
    return
  }

  try {
    const category = await productsService.createCategory({
      name: newCategoryName.value.trim(),
      description: newCategoryDescription.value?.trim() || undefined,
    })
    categories.value.push(category)
    if (!form.categoryIds.includes(category.id)) {
      form.categoryIds.push(category.id)
    }
    form.categoryId = form.categoryIds[0] || null
    newCategoryName.value = ''
    newCategoryDescription.value = ''
    isNewCategoryModalOpen.value = false
    success('Category created successfully')
  } catch (err: any) {
    showError(err?.response?.data?.message || 'Failed to create category')
  }
}

// Cancel and go back
const cancel = () => {
  router.push('/admin/products')
}

// Bulk price management
const addBulkPrice = () => {
  form.bulkPrices.push({ quantity: 0, price: 0 })
}

const removeBulkPrice = (index: number) => {
  form.bulkPrices.splice(index, 1)
}

const validateBulkPrice = (index: number) => {
  const bulkPrice = form.bulkPrices[index]
  if (bulkPrice.quantity <= 0) {
    errors[`bulkPriceQuantity_${index}`] = 'Quantity must be greater than 0'
  } else {
    delete errors[`bulkPriceQuantity_${index}`]
  }
  
  if (bulkPrice.price < 0) {
    errors[`bulkPricePrice_${index}`] = 'Price cannot be negative'
  } else if (bulkPrice.price > form.price) {
    errors[`bulkPricePrice_${index}`] = 'Wholesale price cannot be higher than retail price'
  } else {
    delete errors[`bulkPricePrice_${index}`]
  }
}

onMounted(() => {
  loadCategories()
  loadProduct()
})
</script>

<template>
  <DashboardLayout>
  <div class="p-4 md:p-6">
    <ToastContainer />

    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">
          {{ isEditMode ? 'Edit Product' : 'New Product' }}
        </h1>
        <p class="text-sm text-gray-600 mt-1">
          {{ isEditMode ? 'Update product details' : 'Create a new product for your store' }}
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>

      <!-- Form -->
      <div v-else class="bg-white rounded-xl shadow-sm border border-gray-200">
        <div class="p-6 md:p-8 space-y-8">
          <!-- Basic Information -->
          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <i class="ti ti-package text-primary-600"></i>
              Basic Information
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Product Name -->
              <div class="md:col-span-2">
                <label for="product-name" class="block text-sm font-medium text-gray-700 mb-1">
                  Product Name <span class="text-red-500">*</span>
                </label>
                <input
                  id="product-name"
                  v-model="form.name"
                  type="text"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  :class="{ 'border-red-300': errors.name }"
                  placeholder="Enter product name"
                />
                <p v-if="errors.name" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
              </div>

              <!-- Description -->
              <div class="md:col-span-2">
                <label for="product-description" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  id="product-description"
                  v-model="form.description"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter product description"
                ></textarea>
              </div>

              <!-- SKU -->
              <div>
                <label for="product-sku" class="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                <input
                  id="product-sku"
                  v-model="form.sku"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Auto-generated if empty"
                />
                <p class="mt-1 text-xs text-gray-500">11-digit code. Auto-generated if left blank.</p>
              </div>

              <!-- Barcode -->
              <div>
                <label for="product-barcode" class="block text-sm font-medium text-gray-700 mb-1">Barcode</label>
                <input
                  id="product-barcode"
                  v-model="form.barcode"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter barcode"
                />
              </div>
            </div>
          </section>

          <hr class="border-gray-200" />

          <!-- Pricing -->
          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <i class="ti ti-currency-dollar text-primary-600"></i>
              Pricing
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <!-- Selling Price -->
              <div>
                <label for="selling-price" class="block text-sm font-medium text-gray-700 mb-1">
                  Selling Price <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    id="selling-price"
                    v-model.number="form.price"
                    type="number"
                    min="0"
                    step="0.01"
                    class="w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    :class="{ 'border-red-300': errors.price }"
                    placeholder="0.00"
                    @input="calculateMarkupFromPrice"
                  />
                </div>
                <p v-if="errors.price" class="mt-1 text-sm text-red-600">{{ errors.price }}</p>
              </div>

              <!-- Cost Price -->
              <div>
                <label for="cost-price" class="block text-sm font-medium text-gray-700 mb-1">Cost Price</label>
                <div class="relative">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    id="cost-price"
                    v-model.number="form.costPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    class="w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    :class="{ 'border-red-300': errors.costPrice }"
                    placeholder="0.00"
                    @input="calculatePriceFromMarkup"
                  />
                </div>
                <p v-if="errors.costPrice" class="mt-1 text-sm text-red-600">{{ errors.costPrice }}</p>
              </div>

               <!-- Markup -->
               <div>
                 <label for="markup-value" class="block text-sm font-medium text-gray-700 mb-1">Markup</label>
                 <div class="flex gap-2">
                   <select v-model="markupType" class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                     <option value="percentage">%</option>
                     <option value="fixed">$</option>
                   </select>
                   <input
                     id="markup-value"
                     v-model.number="markupValue"
                     type="number"
                     min="0"
                     :step="0.01"
                     class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                     placeholder="0"
                     @input="calculatePriceFromMarkup"
                   />
                 </div>
                 <div class="mt-2 flex items-start gap-2">
                   <i class="ti ti-info-circle text-blue-500 text-sm mt-0.5"></i>
                   <div class="text-xs text-gray-600">
                     <span v-if="settingsStore.markupCalculationMode === 'cost_based'" class="font-medium text-blue-600">Cost-Based Mode:</span>
                     <span v-else-if="settingsStore.markupCalculationMode === 'price_based'" class="font-medium text-purple-600">Price-Based Mode:</span>
                     <span v-else class="font-medium text-green-600">Flexible Mode:</span>
                     
                     <span v-if="settingsStore.markupCalculationMode === 'cost_based'"> Markup requires cost price. Calculated from cost.</span>
                     <span v-else-if="settingsStore.markupCalculationMode === 'price_based'"> Markup calculated from current selling price.</span>
                     <span v-else> Uses cost price when available, otherwise uses selling price.</span>
                   </div>
                 </div>
               </div>

               <!-- Unit & Box Prices -->
               <div class="md:col-span-3">
                 <label for="unit-box-prices" class="block text-sm font-medium text-gray-700 mb-2">
                   Dual Pricing (Unit/Box)
                 </label>
                 <p class="text-xs text-gray-500 mb-3">
                   Enter separate prices for individual units and boxes. Leave empty to use the main selling price.
                 </p>
                 <div class="grid grid-cols-2 gap-4">
                   <!-- Unit Price -->
                   <div>
                     <label for="unit-price" class="block text-xs font-medium text-gray-600 mb-1">
                       Unit Price
                     </label>
                     <div class="relative">
                       <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs">$</span>
                       <input
                         id="unit-price"
                         v-model.number="form.unitPrice"
                         type="number"
                         min="0"
                         step="0.01"
                         class="w-full pl-7 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                         :class="{ 'border-red-300': errors.unitPrice }"
                         placeholder="Same as selling price"
                       />
                     </div>
                     <p v-if="errors.unitPrice" class="mt-1 text-xs text-red-600">{{ errors.unitPrice }}</p>
                   </div>

                   <!-- Box Price -->
                   <div>
                     <label for="box-price" class="block text-xs font-medium text-gray-600 mb-1">
                       Box Price
                     </label>
                     <div class="relative">
                       <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs">$</span>
                       <input
                         id="box-price"
                         v-model.number="form.boxPrice"
                         type="number"
                         min="0"
                         step="0.01"
                         class="w-full pl-7 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                         :class="{ 'border-red-300': errors.boxPrice }"
                         placeholder="Same as selling price"
                       />
                     </div>
                     <p v-if="errors.boxPrice" class="mt-1 text-xs text-red-600">{{ errors.boxPrice }}</p>
                   </div>
                 </div>
               </div>
            </div>

            <!-- VAT Configuration -->
            <div class="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-4">
              <h3 class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <i class="ti ti-receipt-tax text-blue-600"></i>
                VAT Configuration
              </h3>
              
              <!-- VAT Exempt Checkbox -->
              <div class="flex items-start">
                <input
                  id="vat-exempt"
                  v-model="form.vatExempt"
                  type="checkbox"
                  class="h-4 w-4 mt-0.5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label for="vat-exempt" class="ml-2 block text-sm">
                  <span class="font-medium text-gray-900">VAT Exempt Product</span>
                  <p class="text-xs text-gray-600 mt-0.5">Check this if the product is exempt from VAT (e.g., basic foods, medical supplies)</p>
                </label>
              </div>

              <!-- VAT Rate Type (shown when not exempt) -->
              <div v-if="!form.vatExempt">
                <label for="vat-rate-type" class="block text-sm font-medium text-gray-700 mb-2">
                  VAT Rate Type
                </label>
                <select
                  id="vat-rate-type"
                  v-model="form.vatRateType"
                  class="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="STANDARD">Standard Rate (Most goods and services)</option>
                  <option value="REDUCED">Reduced Rate (Essential goods)</option>
                  <option value="ZERO_RATED">Zero-Rated (Basic foods, exports)</option>
                </select>
                <p class="mt-1 text-xs text-gray-600">
                  Select the appropriate VAT rate classification for this product
                </p>
              </div>

              <!-- VAT Percentage (shown when not exempt) -->
              <div v-if="!form.vatExempt">
                <label for="vat-percentage" class="block text-sm font-medium text-gray-700 mb-2">
                  VAT Percentage (%)
                </label>
                <div class="relative">
                  <input
                    id="vat-percentage"
                    v-model.number="form.vatPercentage"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    class="w-full pr-10 py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Leave empty to use global VAT"
                  />
                  <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">%</span>
                </div>
                <p class="mt-2 text-xs text-gray-600">
                  Leave empty to use the global VAT rate from business settings. Set a specific rate to override for this product only.
                </p>
              </div>
            </div>
          </section>

          <hr class="border-gray-200" />

          <!-- Wholesale Pricing -->
          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <i class="ti ti-box text-primary-600"></i>
              Wholesale Pricing
            </h2>
            <p class="text-sm text-gray-600 mb-4">
              Set wholesale pricing tiers for bulk purchases. Cashiers can select these options at checkout.
            </p>
            
            <div class="space-y-3">
              <!-- Bulk Price Headers -->
              <div class="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700">
                <div class="col-span-5">Minimum Quantity</div>
                <div class="col-span-5">Wholesale Price</div>
                <div class="col-span-2">Actions</div>
              </div>
              
              <!-- Bulk Price Items -->
              <div v-for="(bulkPrice, index) in form.bulkPrices" :key="index" class="grid grid-cols-12 gap-4">
                <div class="col-span-5">
                  <input
                    v-model.number="bulkPrice.quantity"
                    type="number"
                    min="1"
                    class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    :class="{ 'border-red-300': errors[`bulkPriceQuantity_${index}`] }"
                    placeholder="Min quantity"
                    @input="validateBulkPrice(index)"
                  />
                  <p v-if="errors[`bulkPriceQuantity_${index}`]" class="mt-1 text-sm text-red-600">
                    {{ errors[`bulkPriceQuantity_${index}`] }}
                  </p>
                </div>
                
                <div class="col-span-5">
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                    <input
                      v-model.number="bulkPrice.price"
                      type="number"
                      min="0"
                      step="0.01"
                      class="w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      :class="{ 'border-red-300': errors[`bulkPricePrice_${index}`] }"
                      placeholder="0.00"
                      @input="validateBulkPrice(index)"
                    />
                  </div>
                  <p v-if="errors[`bulkPricePrice_${index}`]" class="mt-1 text-sm text-red-600">
                    {{ errors[`bulkPricePrice_${index}`] }}
                  </p>
                </div>
                
                <div class="col-span-2">
                  <button
                    @click="removeBulkPrice(index)"
                    type="button"
                    class="w-full px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                  >
                    <i class="ti ti-trash"></i>
                    Remove
                  </button>
                </div>
              </div>
              
              <!-- Add Bulk Price Button -->
              <button
                @click="addBulkPrice"
                type="button"
                class="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
              >
                <i class="ti ti-plus"></i>
                Add Wholesale Tier
              </button>
              
              <!-- Empty State -->
              <div v-if="form.bulkPrices.length === 0" class="text-center py-8 bg-gray-50 rounded-lg">
                <i class="ti ti-box text-3xl text-gray-400"></i>
                <p class="mt-2 text-sm text-gray-600">No wholesale pricing tiers added</p>
                <p class="text-xs text-gray-500 mt-1">Add tiers to offer discounts for bulk purchases</p>
              </div>
            </div>
          </section>

          <hr class="border-gray-200" />

          <!-- Product Images -->
          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <i class="ti ti-photo text-primary-600"></i>
              Product Images
            </h2>
            <p class="text-sm text-gray-600 mb-4">
              Upload up to 10 images. First image will be used as the primary image.
            </p>
            <ImageUpload v-model="form.images" :max-images="10" :max-file-size="5" />
          </section>

          <hr class="border-gray-200" />

          <!-- Category -->
          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <i class="ti ti-category text-primary-600"></i>
              Category
            </h2>
            <div class="flex flex-col sm:flex-row gap-4">
              <div class="flex-1">
                <label for="product-category" class="block text-sm font-medium text-gray-700 mb-1">Assign Category</label>
                <div class="flex gap-2">
                  <select
                    id="product-category"
                    v-model="categoryToAssign"
                    class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option :value="null">Select category</option>
                    <option v-for="category in unassignedCategories" :key="category.id" :value="category.id">
                      {{ category.name }}
                    </option>
                  </select>
                  <button
                    @click="assignCategory"
                    type="button"
                    class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Add
                  </button>
                  <button
                    @click="isNewCategoryModalOpen = true"
                    type="button"
                    class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                  >
                    <i class="ti ti-plus"></i>
                    <span class="hidden sm:inline">New</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="mt-4">
              <p class="text-sm font-medium text-gray-700 mb-2">Assigned Categories:</p>
              <p v-if="selectedCategories.length === 0" class="text-sm text-gray-500">No categories assigned</p>
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="category in selectedCategories"
                  :key="category.id"
                  class="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full text-sm"
                >
                  <span>{{ category.name }}</span>
                  <button
                    @click="removeAssignedCategory(category.id)"
                    type="button"
                    class="text-gray-500 hover:text-red-600 transition-colors"
                  >
                    <i class="ti ti-x"></i>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <hr class="border-gray-200" />

          <!-- Inventory -->
          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <i class="ti ti-building-warehouse text-primary-600"></i>
              Inventory
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Track Stock Toggle -->
              <div class="md:col-span-2">
                <label class="flex items-center gap-3 cursor-pointer">
                  <input v-model="form.trackStock" type="checkbox" class="w-5 h-5 text-primary-600 rounded focus:ring-primary-500" />
                  <span class="text-sm font-medium text-gray-700">Track stock levels</span>
                </label>
              </div>

              <!-- Quantity Type -->
              <div>
                <label for="quantity-type" class="block text-sm font-medium text-gray-700 mb-1">Quantity Type</label>
                <select
                  id="quantity-type"
                  v-model="form.quantityType"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="UNIT">Unit (Individual items)</option>
                  <option value="BOX">Box (Packaged items)</option>
                </select>
                <p class="mt-1 text-xs text-gray-500">
                  {{ form.quantityType === 'BOX' ? 'Primary tracked selling quantity is boxes, but you can still store unit stock separately.' : 'Primary tracked selling quantity is units, but you can still store box stock separately.' }}
                </p>
              </div>

              <!-- Unit Stock Quantity -->
              <div>
                <label for="unit-stock" class="block text-sm font-medium text-gray-700 mb-1">Unit Stock</label>
                <input
                  id="unit-stock"
                  v-model.number="form.unitStockQuantity"
                  type="number"
                  min="0"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  :class="{ 'border-red-300': errors.unitStockQuantity, 'bg-gray-100': !form.trackStock }"
                  :disabled="!form.trackStock"
                  placeholder="0"
                />
                <p v-if="errors.unitStockQuantity" class="mt-1 text-sm text-red-600">{{ errors.unitStockQuantity }}</p>
              </div>

              <!-- Box Stock Quantity -->
              <div>
                <label for="box-stock" class="block text-sm font-medium text-gray-700 mb-1">Box Stock</label>
                <input
                  id="box-stock"
                  v-model.number="form.boxStockQuantity"
                  type="number"
                  min="0"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  :class="{ 'border-red-300': errors.boxStockQuantity, 'bg-gray-100': !form.trackStock }"
                  :disabled="!form.trackStock"
                  placeholder="0"
                />
                <p v-if="errors.boxStockQuantity" class="mt-1 text-sm text-red-600">{{ errors.boxStockQuantity }}</p>
              </div>

              <!-- Low Stock Alert -->
              <div>
                <label for="low-stock-alert" class="block text-sm font-medium text-gray-700 mb-1">Low Stock Alert Level</label>
                <input
                  id="low-stock-alert"
                  v-model.number="form.lowStockThreshold"
                  type="number"
                  min="0"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  :class="{ 'border-red-300': errors.lowStockThreshold, 'bg-gray-100': !form.trackStock }"
                  :disabled="!form.trackStock"
                  placeholder="10"
                />
                <p v-if="errors.lowStockThreshold" class="mt-1 text-sm text-red-600">{{ errors.lowStockThreshold }}</p>
              </div>
            </div>
          </section>

          <hr class="border-gray-200" />

          <!-- Availability -->
          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <i class="ti ti-toggle-right text-primary-600"></i>
              Availability
            </h2>
            <label class="flex items-center gap-3 cursor-pointer">
              <input v-model="form.isActive" type="checkbox" class="w-5 h-5 text-primary-600 rounded focus:ring-primary-500" />
              <div>
                <span class="text-sm font-medium text-gray-700">Available on POS</span>
                <p class="text-xs text-gray-500">When enabled, this product will appear in the cashier's POS view</p>
              </div>
            </label>
          </section>

          <!-- Actions -->
          <div class="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              @click="cancel"
              class="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              @click="saveProduct"
              :disabled="submitting"
              class="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <i v-if="submitting" class="ti ti-loader-2 animate-spin"></i>
              <i v-else class="ti ti-device-floppy"></i>
              {{ submitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create Product') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- New Category Modal -->
    <div v-if="isNewCategoryModalOpen" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Create New Category</h3>
        <div class="space-y-4">
          <div>
            <label for="category-name" class="block text-sm font-medium text-gray-700 mb-1">Category Name <span class="text-red-500">*</span></label>
            <input
              id="category-name"
              v-model="newCategoryName"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              placeholder="Enter category name"
            />
          </div>
          <div>
            <label for="category-description" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              id="category-description"
              v-model="newCategoryDescription"
              rows="2"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              placeholder="Enter category description (optional)"
            ></textarea>
          </div>
          <div class="flex justify-end gap-3 pt-2">
            <button
              @click="isNewCategoryModalOpen = false"
              class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              @click="createCategory"
              class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Create Category
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  </DashboardLayout>
</template>
