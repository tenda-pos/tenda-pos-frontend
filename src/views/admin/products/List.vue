<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Products & Inventory</h1>
          <p class="mt-1 text-sm text-gray-500">
            Manage your store's products, categories, and stock levels.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <router-link to="/admin/categories" class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm">
            <i class="ti ti-folder mr-2"></i> Categories
          </router-link>
          <button @click="downloadExport" class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm" type="button">
            <i class="ti ti-file-export mr-2"></i> Export
          </button>
          <router-link to="/admin/products/bulk-import" class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm">
            <i class="ti ti-file-import mr-2"></i> Import
          </router-link>
          <router-link to="/admin/products/new" class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm">
            <i class="ti ti-plus mr-2"></i> Add Product
          </router-link>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Filters & Search -->
      <div class="bg-white p-4 rounded-t-xl border border-gray-200 border-b-0 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div class="relative w-full sm:max-w-xs">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <i class="ti ti-search text-gray-400"></i>
          </div>
          <input
            v-model="searchQuery"
            type="text"
            class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            placeholder="Search by name, SKU, or barcode..."
            @input="debounceSearch"
          >
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <select v-model="categoryFilter" @change="fetchProducts" class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
            <option value="">All Categories</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
          <select v-model="stockFilter" @change="fetchProducts" class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
            <option value="">All Stock Levels</option>
            <option value="true">In Stock</option>
            <option value="false">Out of Stock</option>
          </select>
        </div>
      </div>

      <!-- Bulk Actions Toolbar -->
      <div v-if="selectedProductIds.size > 0" class="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="text-sm font-medium text-primary-900">
            {{ selectedProductIds.size }} product(s) selected
          </span>
          <button @click="clearSelection" class="text-sm text-primary-600 hover:text-primary-800 font-medium">
            Clear selection
          </button>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="openBulkStockModal"
            class="px-3 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 inline-flex items-center gap-2"
          >
            <i class="ti ti-package"></i>
            Adjust Stock
          </button>
          <button
            v-if="businessSettingsStore.allowBulkProductImageUpdate"
            @click="openBulkImageModal"
            class="px-3 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 inline-flex items-center gap-2"
          >
            <i class="ti ti-photo-up"></i>
            Update Image
          </button>
          <button
            @click="showBulkPriceModal = true"
            class="px-3 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 inline-flex items-center gap-2"
          >
            <i class="ti ti-currency-dollar"></i>
            Adjust Price
          </button>
          <button
            @click="showBulkCategoryModal = true"
            class="px-3 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 inline-flex items-center gap-2"
          >
            <i class="ti ti-folder"></i>
            Change Category
          </button>
          <button
            @click="showBulkDeleteModal = true"
            class="px-3 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 inline-flex items-center gap-2"
          >
            <i class="ti ti-trash"></i>
            Delete
          </button>
        </div>
      </div>

      <!-- Products Table -->
      <div class="bg-white border border-gray-200 rounded-b-xl shadow-sm overflow-hidden">
        <!-- Stock Value Summary -->
        <div class="bg-gradient-to-r from-primary-50 to-blue-50 px-6 py-4 border-b border-gray-200">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <!-- Total Inventory Value -->
            <div class="flex items-center gap-3">
              <div class="bg-white rounded-lg p-2 shadow-sm">
                <i class="ti ti-cash text-2xl text-primary-600"></i>
              </div>
              <div>
                <p class="text-sm text-gray-600">Total Inventory Value</p>
                <p v-if="loadingStockValue" class="text-lg font-bold text-gray-400">Loading...</p>
                <p v-else-if="stockValue" class="text-xl font-bold text-gray-900">
                  {{ formatCurrency(stockValue.totalValue) }}
                </p>
                <p v-else class="text-lg font-bold text-gray-400">—</p>
              </div>
            </div>

            <!-- Unit Value -->
            <div class="flex items-center gap-3" v-if="stockValue && stockValue.unitValue > 0">
              <div class="bg-white rounded-lg p-2 shadow-sm">
                <i class="ti ti-box-seam text-xl text-blue-600"></i>
              </div>
              <div>
                <p class="text-sm text-gray-600">Unit Value</p>
                <p class="text-lg font-semibold text-gray-700">{{ formatCurrency(stockValue.unitValue) }}</p>
              </div>
            </div>

            <!-- Box Value -->
            <div class="flex items-center gap-3" v-if="stockValue && stockValue.boxValue > 0">
              <div class="bg-white rounded-lg p-2 shadow-sm">
                <i class="ti ti-package text-xl text-green-600"></i>
              </div>
              <div>
                <p class="text-sm text-gray-600">Box Value</p>
                <p class="text-lg font-semibold text-gray-700">{{ formatCurrency(stockValue.boxValue) }}</p>
              </div>
            </div>

            <!-- Cost Basis -->
            <div v-if="stockValue && stockValue.totalCost > 0" class="flex items-center gap-3">
              <div class="bg-white rounded-lg p-2 shadow-sm">
                <i class="ti ti-calculator text-xl text-orange-600"></i>
              </div>
              <div>
                <p class="text-sm text-gray-600">Cost Basis</p>
                <p class="text-lg font-semibold text-gray-700">{{ formatCurrency(stockValue.totalCost) }}</p>
                <div class="flex gap-2 text-xs text-gray-500 mt-1">
                  <span>Units: {{ formatCurrency(stockValue.unitCost) }}</span>
                  <span>Boxes: {{ formatCurrency(stockValue.boxCost) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto overflow-y-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    :checked="selectedProductIds.size === products.length && products.length > 0"
                    @change="toggleSelectAll"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" class="relative px-6 py-3 text-right">
                  <span class="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading" class="animate-pulse">
                <td colspan="6" class="px-6 py-4 text-center text-sm text-gray-500">
                  Loading products...
                </td>
              </tr>
              <tr v-else-if="products.length === 0">
                <td colspan="6" class="px-6 py-12 text-center">
                  <i class="ti ti-package text-4xl text-gray-300 mb-3"></i>
                  <p class="text-sm font-medium text-gray-900">No products found</p>
                  <p class="text-sm text-gray-500">Try adjusting your search or add a new product.</p>
                </td>
              </tr>
              <tr v-for="product in products" :key="product.id" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap">
                  <input
                    type="checkbox"
                    :checked="selectedProductIds.has(product.id)"
                    @change="toggleProductSelection(product.id)"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                      <img
                        :src="resolveAssetUrl(product.images?.[0]?.thumbnailUrl || product.images?.[0]?.url) || getProductPlaceholder(product.name, defaultProductPlaceholderUrl)"
                        :alt="product.name"
                        class="w-full h-full object-contain"
                      >
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900">
                        {{ product.name }}
                      </div>
                      <div class="text-xs text-gray-500">
                        SKU: {{ product.sku }}
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ product.category?.name || 'Uncategorized' }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <div v-if="product.unitPrice != null || product.boxPrice != null" class="space-y-0.5">
                    <div v-if="product.unitPrice != null" class="flex items-center gap-1">
                      <span class="text-[10px] px-1 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">Unit</span>
                      <span class="font-medium text-gray-900">{{ formatCurrency(product.unitPrice) }}</span>
                    </div>
                    <div v-if="product.boxPrice != null" class="flex items-center gap-1">
                      <span class="text-[10px] px-1 py-0.5 bg-green-100 text-green-700 rounded font-medium">Box</span>
                      <span class="font-medium text-gray-900">{{ formatCurrency(product.boxPrice) }}</span>
                    </div>
                    <div class="text-[10px] text-gray-400 mt-1">
                      Legacy: {{ formatCurrency(product.price) }}
                    </div>
                  </div>
                  <div v-else class="font-medium text-gray-900">
                    {{ formatCurrency(product.price) }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div v-if="product.trackStock" class="flex flex-col gap-1">
                    <span class="text-sm text-gray-900 font-medium" :class="{'text-red-600': product.stockQuantity <= product.lowStockThreshold}">
                      Primary: {{ product.stockQuantity }} {{ product.quantityType === 'BOX' ? 'boxes' : 'units' }}
                    </span>
                    <span class="text-xs text-gray-500">Units: {{ product.unitStockQuantity ?? product.stockQuantity ?? 0 }}</span>
                    <span class="text-xs text-gray-500">Boxes: {{ product.boxStockQuantity ?? 0 }}</span>
                    <span v-if="product.stockQuantity <= product.lowStockThreshold && product.stockQuantity > 0" class="text-xs text-amber-600">
                      Low stock
                    </span>
                    <span v-else-if="product.stockQuantity <= 0" class="text-xs text-red-600">
                      Out of stock
                    </span>
                  </div>
                  <span v-else class="text-sm text-gray-500">
                    Not tracked
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span v-if="product.isActive" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                  <span v-else class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    Inactive
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div class="flex justify-end gap-2">
                    <button @click="openStockModal(product)" class="group relative text-blue-600 hover:text-blue-900 p-1" type="button">
                      <i class="ti ti-box text-lg"></i>
                      <span class="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow transition-opacity group-hover:opacity-100">
                        Adjust Stock
                      </span>
                    </button>
                    <router-link :to="`/admin/products/${product.id}/edit`" class="group relative text-primary-600 hover:text-primary-900 p-1">
                      <i class="ti ti-edit text-lg"></i>
                      <span class="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow transition-opacity group-hover:opacity-100">
                        Edit
                      </span>
                    </router-link>
                    <button @click="confirmDelete(product)" class="group relative text-red-400 hover:text-red-600 p-1" type="button">
                      <i class="ti ti-trash text-lg"></i>
                      <span class="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow transition-opacity group-hover:opacity-100">
                        Delete
                      </span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination -->
        <div class="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between sm:px-6">
          <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-gray-700">
                Showing <span class="font-medium">{{ (currentPage - 1) * limit + 1 }}</span> to <span class="font-medium">{{ Math.min(currentPage * limit, totalProducts) }}</span> of <span class="font-medium">{{ totalProducts }}</span> results
              </p>
            </div>
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-2">
                <label for="page-size" class="text-sm text-gray-600">Rows</label>
                <select
                  id="page-size"
                  v-model.number="limit"
                  @change="changePageSize"
                  class="px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option :value="25">25</option>
                  <option :value="50">50</option>
                  <option :value="75">75</option>
                  <option :value="100">100</option>
                </select>
              </div>

              <nav v-if="totalPages > 1" class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  @click="changePage(currentPage - 1)"
                  :disabled="currentPage === 1"
                  class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <i class="ti ti-chevron-left text-lg"></i>
                </button>
                <button
                  v-for="page in totalPages"
                  :key="page"
                  @click="changePage(page)"
                  class="relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                  :class="[currentPage === page ? 'z-10 bg-primary-50 border-primary-500 text-primary-600' : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50']"
                >
                  {{ page }}
                </button>
                <button
                  @click="changePage(currentPage + 1)"
                  :disabled="currentPage === totalPages"
                  class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <i class="ti ti-chevron-right text-lg"></i>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Quick Stock Adjustment Modal Placeholder -->
    <div v-if="showStockModal" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Adjust Stock: {{ selectedProduct?.name }}</h3>
        <p class="text-sm text-gray-500 mb-2">Primary Stock: <strong>{{ selectedProduct?.stockQuantity }}</strong> {{ selectedProduct?.quantityType === 'BOX' ? 'boxes' : 'units' }}</p>
        <p class="text-xs text-gray-500 mb-4">Units: {{ selectedProduct?.unitStockQuantity ?? selectedProduct?.stockQuantity ?? 0 }} | Boxes: {{ selectedProduct?.boxStockQuantity ?? 0 }}</p>
        
        <div class="mb-4">
          <label for="stock-adjustment" class="block text-sm font-medium text-gray-700 mb-1">Adjustment (+/- primary quantity)</label>
          <input id="stock-adjustment" type="number" v-model="stockAdjustment" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500">
        </div>
        
        <div class="mb-4">
          <label for="stock-reason" class="block text-sm font-medium text-gray-700 mb-1">Reason</label>
          <select id="stock-reason" v-model="stockReason" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500">
            <option value="RESTOCK">Restock Delivery</option>
            <option value="CORRECTION">Inventory Correction</option>
            <option value="DAMAGE">Damaged Goods</option>
            <option value="RETURN">Customer Return</option>
          </select>
        </div>
        
        <div class="flex justify-end gap-3 mt-6">
          <button @click="closeStockModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
          <button @click="submitStockAdjustment" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700">Save</button>
        </div>
      </div>
    </div>
    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="p-2 bg-red-100 rounded-full">
            <i class="ti ti-alert-triangle text-red-600 text-xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900">Delete Product</h3>
        </div>

        <p class="text-gray-600 mb-6">
          Are you sure you want to delete <strong>{{ productToDelete?.name }}</strong>? This action cannot be undone.
        </p>

        <div class="flex justify-end gap-3">
          <button
            @click="showDeleteModal = false; productToDelete = null;"
            class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            @click="submitDelete"
            :disabled="deleting"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-60 flex items-center gap-2"
          >
            <i v-if="deleting" class="ti ti-loader-2 animate-spin"></i>
            {{ deleting ? 'Deleting...' : 'Delete Product' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Bulk Stock Adjustment Modal -->
    <div v-if="showBulkStockModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Bulk Stock Adjustment</h3>
        <p class="text-sm text-gray-600 mb-4">Adjust stock for {{ selectedProductIds.size }} selected product(s)</p>
        
        <div class="space-y-4">
          <div>
            <label for="bulk-stock-mode" class="block text-sm font-medium text-gray-700 mb-1">Mode</label>
            <select
              id="bulk-stock-mode"
              v-model="bulkStockMode"
              class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="ADJUST">Adjust (+/-)</option>
              <option value="RESET">Reset to zero</option>
            </select>
          </div>

          <template v-if="bulkStockMode === 'ADJUST'">
            <div>
              <label for="bulk-unit-adjustment" class="block text-sm font-medium text-gray-700 mb-1">Unit Adjustment (+/-)</label>
              <input
                id="bulk-unit-adjustment"
                v-model.number="bulkUnitAdjustment"
                type="number"
                class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="e.g., +10 or -5"
              />
            </div>

            <div>
              <label for="bulk-box-adjustment" class="block text-sm font-medium text-gray-700 mb-1">Box Adjustment (+/-)</label>
              <input
                id="bulk-box-adjustment"
                v-model.number="bulkBoxAdjustment"
                type="number"
                class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="e.g., +3 or -2"
              />
            </div>
            <p class="text-xs text-gray-500">You can adjust Unit only, Box only, or both.</p>
          </template>

          <template v-else>
            <div class="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p class="block text-sm font-medium text-gray-700">Reset targets</p>
              <label class="flex items-center gap-2 text-sm text-gray-700">
                <input
                  v-model="bulkResetUnit"
                  type="checkbox"
                  class="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                Reset Unit stock to 0
              </label>
              <label class="flex items-center gap-2 text-sm text-gray-700">
                <input
                  v-model="bulkResetBox"
                  type="checkbox"
                  class="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                Reset Box stock to 0
              </label>
              <p class="text-xs text-gray-500">Select one or both stock types to reset.</p>
            </div>
          </template>
          
          <div>
            <label for="bulk-stock-reason" class="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
            <input
              id="bulk-stock-reason"
              v-model="bulkStockReason"
              type="text"
              class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              placeholder="e.g., Restock, Inventory correction"
            />
          </div>
        </div>
        
        <div class="flex justify-end gap-3 mt-6">
          <button
            @click="closeBulkStockModal"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            @click="executeBulkStockAdjustment"
            :disabled="bulkActionProcessing || !canSubmitBulkStockAction"
            class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2"
          >
            <i v-if="bulkActionProcessing" class="ti ti-loader-2 animate-spin"></i>
            {{ bulkActionProcessing ? 'Processing...' : 'Apply Adjustment' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Bulk Price Adjustment Modal -->
    <div v-if="showBulkPriceModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Bulk Price Adjustment</h3>
        <p class="text-sm text-gray-600 mb-4">Adjust price for {{ selectedProductIds.size }} selected product(s)</p>
        
        <div class="space-y-4">
          <div>
            <label for="bulk-price-operation" class="block text-sm font-medium text-gray-700 mb-1">Operation</label>
            <select
              id="bulk-price-operation"
              v-model="bulkPriceOperation"
              class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="increase">Increase</option>
              <option value="decrease">Decrease</option>
            </select>
          </div>
          
          <div>
            <label for="bulk-price-type" class="block text-sm font-medium text-gray-700 mb-1">Adjustment Type</label>
            <select
              id="bulk-price-type"
              v-model="bulkPriceType"
              class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </div>
          
          <div>
            <label for="bulk-price-value" class="block text-sm font-medium text-gray-700 mb-1">Value</label>
            <input
              id="bulk-price-value"
              v-model.number="bulkPriceValue"
              type="number"
              step="0.01"
              min="0"
              class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              :placeholder="bulkPriceType === 'percentage' ? 'e.g., 10 for 10%' : 'e.g., 5.00'"
            />
          </div>
        </div>
        
        <div class="flex justify-end gap-3 mt-6">
          <button
            @click="showBulkPriceModal = false"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            @click="executeBulkPriceAdjustment"
            :disabled="bulkActionProcessing || bulkPriceValue === 0"
            class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2"
          >
            <i v-if="bulkActionProcessing" class="ti ti-loader-2 animate-spin"></i>
            {{ bulkActionProcessing ? 'Processing...' : 'Apply Adjustment' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Bulk Category Change Modal -->
    <div v-if="showBulkCategoryModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Change Category</h3>
        <p class="text-sm text-gray-600 mb-4">Change category for {{ selectedProductIds.size }} selected product(s)</p>
        
        <div>
          <label for="bulk-category" class="block text-sm font-medium text-gray-700 mb-1">New Category</label>
          <select
            id="bulk-category"
            v-model="bulkCategoryId"
            class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
          >
            <option :value="null">No Category</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </div>
        
        <div class="flex justify-end gap-3 mt-6">
          <button
            @click="showBulkCategoryModal = false"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            @click="executeBulkCategoryChange"
            :disabled="bulkActionProcessing"
            class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2"
          >
            <i v-if="bulkActionProcessing" class="ti ti-loader-2 animate-spin"></i>
            {{ bulkActionProcessing ? 'Processing...' : 'Change Category' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Bulk Delete Confirmation Modal -->
    <div v-if="showBulkDeleteModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="p-2 bg-red-100 rounded-full">
            <i class="ti ti-alert-triangle text-red-600 text-xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900">Delete Products</h3>
        </div>

        <p class="text-gray-600 mb-6">
          Are you sure you want to delete <strong>{{ selectedProductIds.size }} product(s)</strong>? This action cannot be undone.
        </p>

        <div class="flex justify-end gap-3">
          <button
            @click="showBulkDeleteModal = false"
            class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            @click="executeBulkDelete"
            :disabled="bulkActionProcessing"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-60 flex items-center gap-2"
          >
            <i v-if="bulkActionProcessing" class="ti ti-loader-2 animate-spin"></i>
            {{ bulkActionProcessing ? 'Deleting...' : 'Delete Products' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Bulk Image Update Modal -->
    <div v-if="showBulkImageModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Bulk Image Update</h3>
        <p class="text-sm text-gray-600 mb-4">
          Apply one generic image to {{ selectedProductIds.size }} selected product(s)
        </p>

        <div class="space-y-4">
          <div>
            <label for="bulk-image-file" class="block text-sm font-medium text-gray-700 mb-1">Image</label>
            <input
              id="bulk-image-file"
              ref="bulkImageInputRef"
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              @change="onBulkImageSelected"
            />
            <p class="mt-1 text-xs text-gray-500">Supported: JPG, PNG, WebP (max 5MB)</p>
          </div>

          <div v-if="bulkImagePreviewUrl" class="rounded-lg border border-gray-200 p-3 bg-gray-50">
            <img
              :src="bulkImagePreviewUrl"
              alt="Bulk preview"
              class="w-full h-40 object-contain rounded"
            />
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-6">
          <button
            @click="closeBulkImageModal"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            @click="executeBulkImageUpdate"
            :disabled="bulkActionProcessing || !bulkImageFile"
            class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2"
          >
            <i v-if="bulkActionProcessing" class="ti ti-loader-2 animate-spin"></i>
            {{ bulkActionProcessing ? 'Applying...' : 'Apply Image' }}
          </button>
        </div>
      </div>
    </div>

    <ToastContainer />
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { getProductPlaceholder, resolveAssetUrl } from '@/utils/placeholder'
import { productsService } from '@/services/products'
import { settingsService } from '@/services/settings'
import type { Product, Category } from '@/types/product'
import { useToast } from '@/composables/useToast'
import ToastContainer from '@/components/ToastContainer.vue'
import { useCurrency } from '@/composables/useCurrency'
import { useBusinessSettingsStore } from '@/stores/businessSettings'

const { success, error: showError } = useToast()
const { formatCurrency } = useCurrency()
const businessSettingsStore = useBusinessSettingsStore()
const defaultProductPlaceholderUrl = computed(
  () => businessSettingsStore.defaultProductPlaceholderUrl,
)

const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const loading = ref(true)
const stockValue = ref<{
  totalValue: number;
  totalCost: number;
  unitValue: number;
  boxValue: number;
  unitCost: number;
  boxCost: number;
} | null>(null)
const loadingStockValue = ref(false)

// Pagination & Filters
const currentPage = ref(1)
const limit = ref(25)
const totalPages = ref(1)
const totalProducts = ref(0)
const searchQuery = ref('')
const categoryFilter = ref('')
const stockFilter = ref('')

let searchTimeout: any

// Stock Modal State
const showStockModal = ref(false)
const selectedProduct = ref<Product | null>(null)
const stockAdjustment = ref(0)
const stockReason = ref('RESTOCK')

// Bulk Actions State
const selectedProductIds = ref<Set<string>>(new Set())
const showBulkStockModal = ref(false)
const showBulkPriceModal = ref(false)
const showBulkDeleteModal = ref(false)
const showBulkCategoryModal = ref(false)
const showBulkImageModal = ref(false)

// Bulk action form data
const bulkStockMode = ref<'ADJUST' | 'RESET'>('ADJUST')
const bulkUnitAdjustment = ref(0)
const bulkBoxAdjustment = ref(0)
const bulkResetUnit = ref(false)
const bulkResetBox = ref(false)
const bulkStockReason = ref('')
const bulkPriceType = ref<'fixed' | 'percentage'>('percentage')
const bulkPriceOperation = ref<'increase' | 'decrease'>('increase')
const bulkPriceValue = ref(0)
const bulkCategoryId = ref<string | null>(null)
const bulkActionProcessing = ref(false)
const bulkImageInputRef = ref<HTMLInputElement | null>(null)
const bulkImageFile = ref<File | null>(null)
const bulkImagePreviewUrl = ref<string | null>(null)

const canSubmitBulkStockAction = computed(() => {
  if (bulkStockMode.value === 'ADJUST') {
    return bulkUnitAdjustment.value !== 0 || bulkBoxAdjustment.value !== 0
  }

  return bulkResetUnit.value || bulkResetBox.value
})

const openBulkStockModal = () => {
  bulkStockMode.value = 'ADJUST'
  bulkUnitAdjustment.value = 0
  bulkBoxAdjustment.value = 0
  bulkResetUnit.value = false
  bulkResetBox.value = false
  bulkStockReason.value = ''
  showBulkStockModal.value = true
}

const closeBulkStockModal = () => {
  showBulkStockModal.value = false
}

const openBulkImageModal = () => {
  bulkImageFile.value = null
  bulkImagePreviewUrl.value = null
  if (bulkImageInputRef.value) {
    bulkImageInputRef.value.value = ''
  }
  showBulkImageModal.value = true
}

const closeBulkImageModal = () => {
  showBulkImageModal.value = false
  bulkImageFile.value = null
  bulkImagePreviewUrl.value = null
  if (bulkImageInputRef.value) {
    bulkImageInputRef.value.value = ''
  }
}

const onBulkImageSelected = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  bulkImageFile.value = file

  if (!file) {
    bulkImagePreviewUrl.value = null
    return
  }

  bulkImagePreviewUrl.value = URL.createObjectURL(file)
}

const debounceSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    fetchProducts()
  }, 300)
}

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    fetchProducts()
  }
}

const changePageSize = () => {
  currentPage.value = 1
  fetchProducts()
}

const fetchCategories = async () => {
  try {
    categories.value = await productsService.getCategories()
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

const fetchStockValue = async () => {
  try {
    loadingStockValue.value = true
    // Use the same base URL resolution as ApiService
    const apiBaseUrl = import.meta.env.VITE_API_URL || (() => {
      const { protocol, hostname } = globalThis.location
      if (hostname.startsWith('store.')) {
        return `${protocol}//${hostname.replace('store.', 'api.')}/api/v1`
      }
      return `${protocol}//${hostname}:4000/api/v1`
    })()
    const response = await fetch(`${apiBaseUrl}/reports/inventory/value`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
      },
    })
    if (response.ok) {
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json()
        stockValue.value = data
      } else {
        const text = await response.text()
        console.warn('Stock value endpoint returned non-JSON response:', {
          status: response.status,
          contentType,
          body: text.substring(0, 200)
        })
      }
    } else {
      const text = await response.text()
      console.warn('Stock value endpoint failed:', {
        status: response.status,
        statusText: response.statusText,
        body: text.substring(0, 200)
      })
    }
  } catch (error) {
    console.error('Failed to fetch stock value:', error)
  } finally {
    loadingStockValue.value = false
  }
}

const buildProductQuery = () => {
  const query: any = {
    page: currentPage.value,
    limit: limit.value,
    isActive: true,
  }

  if (searchQuery.value) query.search = searchQuery.value
  if (categoryFilter.value) query.categoryId = categoryFilter.value
  if (stockFilter.value !== '') query.inStock = stockFilter.value

  return query
}

const fetchProducts = async () => {
  try {
    loading.value = true
    const query = buildProductQuery()

    const response = await productsService.getProducts(query)
    products.value = response.data
    totalPages.value = response.meta.totalPages
    totalProducts.value = response.meta.total
  } catch (error) {
    console.error('Failed to fetch products:', error)
  } finally {
    loading.value = false
  }
}

const downloadExport = async () => {
  try {
    await productsService.downloadExportCsv(buildProductQuery())
    success('Product CSV export started')
  } catch (error) {
    console.error('Failed to export products:', error)
    showError('Failed to export products')
  }
}

const confirmDelete = async (product: Product) => {
  productToDelete.value = product
  showDeleteModal.value = true
}

const productToDelete = ref<Product | null>(null)
const showDeleteModal = ref(false)
const deleting = ref(false)

const submitDelete = async () => {
  if (!productToDelete.value) return
  
  deleting.value = true
  try {
    await productsService.deleteProduct(productToDelete.value.id)
    success('Product deleted successfully')
    await fetchProducts()
    showDeleteModal.value = false
    productToDelete.value = null
  } catch (error) {
    console.error('Failed to delete product:', error)
    showError('Failed to delete product. It may be linked to existing orders.')
  } finally {
    deleting.value = false
  }
}

const openStockModal = (product: Product) => {
  selectedProduct.value = product
  stockAdjustment.value = 0
  stockReason.value = 'RESTOCK'
  showStockModal.value = true
}

const closeStockModal = () => {
  showStockModal.value = false
  selectedProduct.value = null
}

const submitStockAdjustment = async () => {
  if (!selectedProduct.value || stockAdjustment.value === 0) return
  
  try {
    await productsService.updateStock(selectedProduct.value.id, {
      quantity: stockAdjustment.value,
      reason: stockReason.value
    })
    success('Stock updated successfully')
    closeStockModal()
    await fetchProducts()
  } catch (error) {
    console.error('Failed to update stock level:', error)
    showError('Failed to update stock level.')
  }
}

// Bulk Actions Functions
const toggleProductSelection = (productId: string) => {
  if (selectedProductIds.value.has(productId)) {
    selectedProductIds.value.delete(productId)
  } else {
    selectedProductIds.value.add(productId)
  }
}

const toggleSelectAll = () => {
  if (selectedProductIds.value.size === products.value.length) {
    selectedProductIds.value.clear()
  } else {
    products.value.forEach(p => selectedProductIds.value.add(p.id))
  }
}

const clearSelection = () => {
  selectedProductIds.value.clear()
}

const executeBulkStockAdjustment = async () => {
  if (selectedProductIds.value.size === 0 || !canSubmitBulkStockAction.value) return
  
  bulkActionProcessing.value = true
  try {
    const result = await productsService.bulkAdjustStock({
      productIds: Array.from(selectedProductIds.value),
      mode: bulkStockMode.value,
      unitAdjustment: bulkStockMode.value === 'ADJUST' ? bulkUnitAdjustment.value : undefined,
      boxAdjustment: bulkStockMode.value === 'ADJUST' ? bulkBoxAdjustment.value : undefined,
      resetUnit: bulkStockMode.value === 'RESET' ? bulkResetUnit.value : undefined,
      resetBox: bulkStockMode.value === 'RESET' ? bulkResetBox.value : undefined,
      reason: bulkStockReason.value
    })
    
    success(`Stock adjusted for ${result.success} product(s)`)
    if (result.failed > 0) {
      showError(`Failed to adjust ${result.failed} product(s)`)
    }
    
    closeBulkStockModal()
    clearSelection()
    await fetchProducts()
  } catch (error) {
    console.error('Failed to adjust stock:', error)
    showError('Failed to adjust stock')
  } finally {
    bulkActionProcessing.value = false
  }
}

const executeBulkPriceAdjustment = async () => {
  if (selectedProductIds.value.size === 0 || bulkPriceValue.value === 0) return
  
  bulkActionProcessing.value = true
  try {
    const result = await productsService.bulkAdjustPrice({
      productIds: Array.from(selectedProductIds.value),
      adjustmentType: bulkPriceType.value,
      adjustmentValue: bulkPriceValue.value,
      operation: bulkPriceOperation.value
    })
    
    success(`Price adjusted for ${result.success} product(s)`)
    if (result.failed > 0) {
      showError(`Failed to adjust ${result.failed} product(s)`)
    }
    
    showBulkPriceModal.value = false
    clearSelection()
    await fetchProducts()
  } catch (error) {
    console.error('Failed to adjust prices:', error)
    showError('Failed to adjust prices')
  } finally {
    bulkActionProcessing.value = false
  }
}

const executeBulkImageUpdate = async () => {
  if (selectedProductIds.value.size === 0 || !bulkImageFile.value) return

  bulkActionProcessing.value = true
  try {
    const uploaded = await settingsService.uploadSingleImage(bulkImageFile.value)
    const result = await productsService.bulkUpdateImage({
      productIds: Array.from(selectedProductIds.value),
      image: {
        url: uploaded.url,
        filename: bulkImageFile.value.name,
        mimeType: bulkImageFile.value.type || 'image/jpeg',
        size: bulkImageFile.value.size,
      },
    })

    success(`Image updated for ${result.success} product(s)`)
    if (result.failed > 0) {
      showError(`Failed to update image for ${result.failed} product(s)`)
    }

    closeBulkImageModal()
    clearSelection()
    await fetchProducts()
  } catch (error) {
    console.error('Failed to apply bulk image update:', error)
    showError('Failed to apply bulk image update')
  } finally {
    bulkActionProcessing.value = false
  }
}

const executeBulkDelete = async () => {
  if (selectedProductIds.value.size === 0) return
  
  bulkActionProcessing.value = true
  try {
    const result = await productsService.bulkDelete({
      productIds: Array.from(selectedProductIds.value)
    })
    
    success(`Deleted ${result.success} product(s)`)
    if (result.failed > 0) {
      showError(`Failed to delete ${result.failed} product(s)`)
    }
    
    showBulkDeleteModal.value = false
    clearSelection()
    await fetchProducts()
  } catch (error) {
    console.error('Failed to delete products:', error)
    showError('Failed to delete products')
  } finally {
    bulkActionProcessing.value = false
  }
}

const executeBulkCategoryChange = async () => {
  if (selectedProductIds.value.size === 0) return
  
  bulkActionProcessing.value = true
  try {
    const result = await productsService.bulkChangeCategory({
      productIds: Array.from(selectedProductIds.value),
      categoryId: bulkCategoryId.value
    })
    
    success(`Category changed for ${result.success} product(s)`)
    if (result.failed > 0) {
      showError(`Failed to change category for ${result.failed} product(s)`)
    }
    
    showBulkCategoryModal.value = false
    clearSelection()
    await fetchProducts()
  } catch (error) {
    console.error('Failed to change category:', error)
    showError('Failed to change category')
  } finally {
    bulkActionProcessing.value = false
  }
}

onMounted(() => {
  businessSettingsStore.fetchBusinessSettings()
  fetchCategories()
  fetchProducts()
  fetchStockValue()
})
</script>
