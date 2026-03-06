<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">POS Register</h1>
        </div>
        <div class="flex items-center gap-3">
          <button @click="clearCart" class="text-gray-500 hover:text-red-600 px-3 py-1.5 rounded-md text-sm font-medium transition-colors border border-transparent hover:bg-red-50">
            <i class="ti ti-trash mr-1"></i> Clear Cart
          </button>
          <router-link to="/cashier/dashboard" class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm">
            <i class="ti ti-arrow-left mr-2"></i> Dashboard
          </router-link>
        </div>
      </div>
    </template>

    <div class="flex flex-col lg:flex-row lg:h-[calc(100vh-140px)] gap-6 p-6 lg:overflow-hidden">
      
      <!-- Left Panel: Products Grid -->
      <div class="flex-1 flex flex-col bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden min-h-[400px] lg:h-full">
        <!-- Search & Filter Bar -->
        <div class="p-4 border-b border-gray-200 bg-gray-50 flex gap-4 items-center flex-wrap">
          <div class="relative flex-1 min-w-[200px]">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i class="ti ti-barcode text-gray-400"></i>
            </div>
            <input 
              v-model="searchQuery" 
              type="text" 
              class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="Scan barcode or search products..."
              @keyup.enter="handleBarcodeScan"
              ref="searchInput"
            >
          </div>
          <div class="w-full sm:w-auto">
            <select v-model="categoryFilter" class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
              <option value="">All Categories</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                {{ cat.name }}
              </option>
            </select>
          </div>
        </div>

        <!-- Products Grid -->
        <div class="flex-1 p-4 overflow-y-auto bg-gray-50">
          <div v-if="loading" class="flex justify-center items-center h-full">
            <i class="ti ti-loader animate-spin text-3xl text-primary-500"></i>
          </div>
          <div v-else-if="filteredProducts.length === 0" class="flex flex-col items-center justify-center h-full text-gray-500">
            <i class="ti ti-package text-5xl mb-4 text-gray-300"></i>
            <p>No products found</p>
          </div>
          <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            <div
              v-for="product in paginatedProducts" 
              :key="product.id"
              @click.prevent="addToCart(product)"
              :class="[
                'relative bg-white border border-gray-200 rounded-xl p-4 flex flex-col items-center text-center hover:border-primary-500 hover:shadow-md transition-all group',
                (product.trackStock && product.stockQuantity <= 0) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              ]"
            >
              <button
                class="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full text-gray-600 hover:text-primary-600 hover:bg-white transition-colors z-10"
                type="button"
                title="View image"
                @click.stop="openProductLightbox(product)"
                @keydown.enter.stop="openProductLightbox(product)"
                @keydown.space.prevent.stop="openProductLightbox(product)"
              >
                <i class="ti ti-eye text-sm"></i>
              </button>

              <div class="w-16 h-16 bg-gray-100 rounded-full overflow-hidden border border-gray-200 mb-3">
                <img
                  :src="product.images?.[0]?.thumbnailUrl || product.images?.[0]?.url || '/assets/placeholder.jpg'"
                  :alt="product.name"
                  class="w-full h-full object-contain"
                >
              </div>
              <h3 class="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{{ product.name }}</h3>
              <p class="text-sm font-bold text-primary-600 mt-auto">{{ formatCurrency(product.price) }}</p>
              
              <!-- Wholesale pricing indicator -->
              <div v-if="product.bulkPrices && product.bulkPrices.length > 0" class="mt-1">
                <p class="text-xs text-gray-500">
                  From {{ formatCurrency(Math.min(...product.bulkPrices.map((bp: any) => bp.price))) }}
                  <span class="text-gray-400">({{ product.bulkPrices.length }} tier{{ product.bulkPrices.length > 1 ? 's' : '' }})</span>
                </p>
              </div>
              
              <!-- Out of stock overlay -->
              <div v-if="product.trackStock && product.stockQuantity <= 0" class="absolute inset-0 bg-white/60 flex items-center justify-center rounded-xl backdrop-blur-[1px]">
                <span class="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded">Out of Stock</span>
              </div>
            </div>
          </div>
          
          <!-- Pagination Controls -->
          <div v-if="totalPages > 1" class="flex justify-center items-center gap-2 mt-4 pb-2">
            <button
              @click="currentPage = Math.max(1, currentPage - 1)"
              :disabled="currentPage === 1"
              class="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i class="ti ti-chevron-left"></i>
            </button>
            <span class="text-sm text-gray-600 px-3">
              Page {{ currentPage }} of {{ totalPages }}
            </span>
            <button
              @click="currentPage = Math.min(totalPages, currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i class="ti ti-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Right Panel: Cart & Checkout -->
      <div class="w-full lg:w-96 flex flex-col bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden min-h-[400px] lg:h-full">
        <!-- Cart Header -->
        <div class="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 class="font-bold text-gray-900 flex items-center">
            <i class="ti ti-shopping-cart text-lg mr-2 text-primary-600"></i>
            Current Order
          </h2>
          <span class="bg-primary-100 text-primary-800 text-xs font-bold px-2 py-1 rounded-full">
            {{ cart.length }} items
          </span>
        </div>

        <!-- Cart Items -->
        <div class="flex-1 overflow-y-auto p-4 bg-white max-h-[400px] lg:max-h-none">
          <div v-if="cart.length === 0" class="h-full flex flex-col items-center justify-center text-gray-400">
            <i class="ti ti-shopping-cart text-5xl mb-4 text-gray-200"></i>
            <p>Cart is empty</p>
            <p class="text-xs mt-2">Scan a barcode or select a product</p>
          </div>
          <ul v-else class="space-y-3">
            <li v-for="(item, index) in cart" :key="index" class="flex flex-col p-3 border border-gray-100 bg-gray-50 rounded-lg group">
              <div class="flex justify-between items-start mb-2">
                <div class="pr-2 flex-1">
                  <h4 class="text-sm font-medium text-gray-900 line-clamp-1">{{ item.product.name }}</h4>
                  
                  <!-- Pricing tier selector -->
                  <div v-if="item.product.bulkPrices && item.product.bulkPrices.length > 0" class="mt-1">
                    <select 
                      v-model="item.selectedBulkPrice" 
                      @change="updateCartItemPrice(index)"
                      class="text-xs px-2 py-1 border border-gray-200 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option :value="undefined">Retail ({{ formatCurrency(item.product.price) }})</option>
                      <option 
                        v-for="bp in getAvailableBulkPrices(item)" 
                        :key="bp.quantity"
                        :value="bp"
                      >
                        {{ bp.quantity }}+ ({{ formatCurrency(bp.price) }})
                      </option>
                    </select>
                    <p
                      v-if="getHiddenBulkTierCount(item) > 0"
                      class="mt-1 text-[11px] text-amber-700"
                    >
                      {{ getHiddenBulkTierCount(item) }} tier{{ getHiddenBulkTierCount(item) > 1 ? 's are' : ' is' }} hidden (insufficient stock).
                    </p>
                  </div>
                  <p v-else class="text-xs text-gray-500">{{ formatCurrency(item.unitPrice) }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-bold text-gray-900">{{ formatCurrency(item.quantity * item.unitPrice) }}</p>
                </div>
              </div>
              <div class="flex justify-between items-center mt-auto">
                <div class="flex items-center gap-2">
                  <div class="flex items-center bg-white border border-gray-200 rounded-md overflow-hidden">
                    <button @click="updateQuantity(index, -1)" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-primary-600">
                      <i class="ti ti-minus text-xs"></i>
                    </button>
                    <input type="number" v-model.number="item.quantity" @change="validateQuantity(index)" class="w-10 h-8 text-center text-sm font-medium border-x border-gray-200 focus:outline-none appearance-none p-0" min="1">
                    <button @click="updateQuantity(index, 1)" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-primary-600">
                      <i class="ti ti-plus text-xs"></i>
                    </button>
                  </div>
                  <button 
                    @click="openPriceEditModal(index)" 
                    class="lg:opacity-0 lg:group-hover:opacity-100 transition-opacity p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-md"
                    title="Edit Price"
                  >
                    <i class="ti ti-edit text-sm"></i>
                  </button>
                </div>
                <button @click="removeFromCart(index)" class="text-red-400 hover:text-red-600 p-1.5 rounded-md hover:bg-red-50 transition-colors">
                  <i class="ti ti-trash"></i>
                </button>
              </div>
            </li>
          </ul>
        </div>

        <!-- Totals & Checkout -->
        <div class="p-4 border-t border-gray-200 bg-gray-50">
          <!-- Apply Discount Button -->
          <button
            v-if="!appliedDiscount"
            @click="openDiscountModal"
            :disabled="cart.length === 0"
            class="w-full mb-3 px-3 py-2 border border-primary-300 text-primary-600 hover:bg-primary-50 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <i class="ti ti-discount-2 mr-1"></i>
            Apply Discount
          </button>
          
          <div class="space-y-2 mb-4">
            <div class="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>{{ formatCurrency(subtotal) }}</span>
            </div>
            
            <!-- Discount Line -->
            <div v-if="appliedDiscount" class="flex justify-between text-sm text-green-600">
              <span class="flex items-center gap-2">
                Discount ({{ appliedDiscount.type === 'percentage' ? `${appliedDiscount.value}%` : 'Fixed' }})
                <button @click="removeDiscount" class="text-red-500 hover:text-red-700">
                  <i class="ti ti-x text-xs"></i>
                </button>
              </span>
              <span>-{{ formatCurrency(discountAmount) }}</span>
            </div>
            
            <div class="flex justify-between text-sm text-gray-600">
              <span>VAT</span>
              <span>{{ formatCurrency(completedOrder?.tax || 0) }}</span>
            </div>
            <div class="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
              <span>Total</span>
              <span>{{ formatCurrency(total) }}</span>
            </div>
          </div>
          
          <button 
            @click="openCheckoutModal"
            :disabled="cart.length === 0"
            class="w-full bg-primary-600 text-white hover:bg-primary-700 py-3 rounded-lg text-base font-bold shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            <i class="ti ti-credit-card"></i> Charge {{ formatCurrency(total) }}
          </button>
        </div>
      </div>
    </div>

    <!-- Checkout Modal -->
    <div v-if="showCheckoutModal" class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 class="text-xl font-bold text-gray-900">Checkout</h3>
          <button @click="showCheckoutModal = false" class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div class="p-6">
          <div class="text-center mb-6">
            <p class="text-sm text-gray-500 mb-1">Total Amount Due</p>
            <p class="text-4xl font-black text-gray-900">{{ formatCurrency(total) }}</p>
          </div>

          <!-- Customer Selection -->
          <div class="mb-6">
            <div class="flex items-center justify-between mb-2">
              <span class="block text-sm font-medium text-gray-700">Customer</span>
              <button 
                type="button"
                @click="showCustomerSearchModal = true"
                class="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                {{ selectedCustomer ? 'Change' : 'Add' }} Customer
              </button>
            </div>
            <div v-if="selectedCustomer" class="bg-gray-50 rounded-lg p-3">
              <div class="flex items-start justify-between">
                <div>
                  <p class="font-medium text-gray-900">{{ selectedCustomer.firstName }} {{ selectedCustomer.lastName }}</p>
                  <p v-if="selectedCustomer.customerNumber" class="text-sm text-gray-500">No: {{ selectedCustomer.customerNumber }}</p>
                  <p v-if="selectedCustomer.email" class="text-sm text-gray-500">{{ selectedCustomer.email }}</p>
                  <p v-if="selectedCustomer.phone" class="text-sm text-gray-500">{{ selectedCustomer.phone }}</p>
                  <p v-if="selectedCustomer.tinNumber" class="text-sm text-gray-500">TIN: {{ selectedCustomer.tinNumber }}</p>
                </div>
                <button 
                  type="button"
                  @click="selectedCustomer = null"
                  class="text-gray-400 hover:text-red-600 p-1 rounded-full hover:bg-red-50 transition-colors"
                >
                  <i class="ti ti-x text-sm"></i>
                </button>
              </div>
            </div>
            <div v-else class="bg-gray-50 rounded-lg p-3 text-center text-gray-500 text-sm">
              No customer attached
            </div>
          </div>

          <div class="space-y-4">
            <span class="block text-sm font-medium text-gray-700 mb-2">Payment Method</span>
            <div class="grid grid-cols-2 gap-3">
              <button 
                v-for="method in enabledPaymentMethods"
                :key="method"
                @click="paymentMethod = method"
                class="flex flex-col items-center justify-center p-4 border rounded-xl transition-all"
                :class="paymentMethod === method ? 'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500' : 'border-gray-200 text-gray-600 hover:bg-gray-50'"
              >
                <i :class="paymentService.getPaymentMethodIcon(method)" class="text-2xl mb-2"></i>
                <span class="font-medium">{{ paymentService.getPaymentMethodName(method) }}</span>
              </button>
            </div>
          </div>

          <!-- Cash Payment Details -->
          <div v-if="paymentMethod === PaymentMethod.CASH" class="mt-6 space-y-4 animate-fade-in">
            <div>
              <label for="amount-tendered" class="block text-sm font-medium text-gray-700 mb-1">Amount Tendered</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span class="text-gray-500 font-medium">{{ currencySymbol }}</span>
                </div>
                <input
                  id="amount-tendered"
                  v-model.number="amountTendered" 
                  type="number" 
                  step="0.01"
                  class="block w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl leading-5 bg-white text-lg font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="0.00"
                  @focus="($event.target as HTMLInputElement)?.select()"
                >
              </div>
            </div>

            <!-- Quick Cash Buttons -->
            <div class="grid grid-cols-4 gap-2">
              <button @click="setAmountTendered(total)" class="py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition-colors">Exact</button>
              <button @click="addAmountTendered(5)" class="py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition-colors">+{{ currencySymbol }}5</button>
              <button @click="addAmountTendered(10)" class="py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition-colors">+{{ currencySymbol }}10</button>
              <button @click="addAmountTendered(20)" class="py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition-colors">+{{ currencySymbol }}20</button>
            </div>

            <div class="bg-gray-50 rounded-xl p-4 flex justify-between items-center border border-gray-100">
              <span class="text-sm font-medium text-gray-600">Change Due</span>
              <span class="text-xl font-bold" :class="changeDue >= 0 ? 'text-green-600' : 'text-red-500'">
                {{ formatCurrency(changeDue > 0 ? changeDue : 0) }}
              </span>
            </div>
          </div>

          <!-- Bank Transfer Details -->
          <div v-if="paymentMethod === PaymentMethod.BANK_TRANSFER && bankDetails" class="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4 animate-fade-in">
            <h4 class="font-medium text-blue-900 mb-3 flex items-center">
              <i class="ti ti-building-bank mr-2"></i>
              Bank Transfer Details
            </h4>
            <div class="space-y-2 text-sm text-blue-800">
              <div class="flex justify-between">
                <span class="font-medium">Bank Name:</span>
                <span>{{ bankDetails.bankName }}</span>
              </div>
              <div class="flex justify-between">
                <span class="font-medium">Account Name:</span>
                <span>{{ bankDetails.accountName }}</span>
              </div>
              <div class="flex justify-between">
                <span class="font-medium">Account Number:</span>
                <span class="font-mono">{{ bankDetails.accountNumber }}</span>
              </div>
              <div v-if="bankDetails.swiftCode" class="flex justify-between">
                <span class="font-medium">SWIFT Code:</span>
                <span class="font-mono">{{ bankDetails.swiftCode }}</span>
              </div>
              <div v-if="bankDetails.routingNumber" class="flex justify-between">
                <span class="font-medium">Routing Number:</span>
                <span class="font-mono">{{ bankDetails.routingNumber }}</span>
              </div>
              <div v-if="bankDetails.additionalInfo" class="mt-3 pt-3 border-t border-blue-200">
                <p class="text-xs">{{ bankDetails.additionalInfo }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6 pt-0">
          <div v-if="checkoutError" class="mb-4 text-red-600 text-sm font-medium text-center bg-red-50 py-2 rounded-lg">
            {{ checkoutError }}
          </div>
          <button 
            @click="confirmTransaction"
            :disabled="!canCompletePayment"
            class="w-full bg-primary-600 text-white hover:bg-primary-700 py-3.5 rounded-xl text-lg font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
          >
            Complete Transaction
          </button>
        </div>
      </div>
    </div>

    <!-- Confirmation Dialog -->
    <div v-if="showConfirmationDialog" class="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-lg max-w-sm w-full p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="p-2 bg-primary-100 rounded-full">
            <i class="ti ti-alert-circle text-primary-600 text-xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900">Confirm Transaction</h3>
        </div>

        <p class="text-gray-600 mb-6">
          Are you sure you want to complete this transaction for <strong>{{ formatCurrency(total) }}</strong>?
        </p>

        <div class="flex justify-end gap-3">
          <button
            @click="cancelTransaction"
            class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            @click="processOrder"
            :disabled="processing"
            class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-60 flex items-center gap-2"
          >
            <i v-if="processing" class="ti ti-loader-2 animate-spin"></i>
            {{ processing ? 'Processing...' : 'Confirm' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Customer Search Modal -->
    <div v-if="showCustomerSearchModal" class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 class="text-xl font-bold text-gray-900">Select Customer</h3>
          <button @click="showCustomerSearchModal = false" class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div class="p-6">
          <!-- Search Input -->
          <div class="relative mb-4">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i class="ti ti-search text-gray-400"></i>
            </div>
            <input 
              v-model="customerSearchQuery"
              type="text"
              class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="Search by name, email, phone, or customer number..."
              @input="searchCustomers"
            >
          </div>

          <!-- Create New Customer Button -->
          <button 
            type="button"
            @click="showCreateCustomerModal = true"
            class="w-full mb-4 bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100 py-2 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2"
          >
            <i class="ti ti-user-plus"></i>
            Create New Customer
          </button>

          <!-- Customer List -->
          <div class="max-h-80 overflow-y-auto">
            <div v-if="searchingCustomers" class="flex justify-center py-8">
              <i class="ti ti-loader animate-spin text-2xl text-primary-500"></i>
            </div>
            <div v-else-if="searchedCustomers.length === 0" class="text-center py-8 text-gray-500">
              <i class="ti ti-user-off text-4xl mb-2 text-gray-300"></i>
              <p>No customers found</p>
            </div>
            <div v-else class="space-y-2">
              <div
                v-for="customer in searchedCustomers"
                :key="customer.id"
                @click="selectCustomer(customer)"
                class="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <p class="font-medium text-gray-900">{{ customer.firstName }} {{ customer.lastName }}</p>
                    <p v-if="customer.customerNumber" class="text-sm text-gray-500">No: {{ customer.customerNumber }}</p>
                    <p v-if="customer.email" class="text-sm text-gray-500">{{ customer.email }}</p>
                    <p v-if="customer.phone" class="text-sm text-gray-500">{{ customer.phone }}</p>
                    <p v-if="customer.tinNumber" class="text-sm text-gray-500">TIN: {{ customer.tinNumber }}</p>
                  </div>
                  <i class="ti ti-chevron-right text-gray-400"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Customer Modal -->
    <div v-if="showCreateCustomerModal" class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 class="text-xl font-bold text-gray-900">Create New Customer</h3>
          <button @click="showCreateCustomerModal = false" class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <form @submit.prevent="createCustomer" class="p-6">
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="firstName" class="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input
                  id="firstName"
                  v-model="newCustomer.firstName"
                  type="text"
                  required
                  class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                >
              </div>
              <div>
                <label for="lastName" class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  id="lastName"
                  v-model="newCustomer.lastName"
                  type="text"
                  required
                  class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                >
              </div>
            </div>
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                id="email"
                v-model="newCustomer.email"
                type="email"
                required
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              >
            </div>
            <div>
              <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                id="phone"
                v-model="newCustomer.phone"
                type="tel"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              >
            </div>
            <div>
              <label for="tinNumber" class="block text-sm font-medium text-gray-700 mb-1">TIN Number</label>
              <input
                id="tinNumber"
                v-model="newCustomer.tinNumber"
                type="text"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              >
            </div>
          </div>

          <div v-if="createCustomerError" class="mt-4 text-red-600 text-sm font-medium bg-red-50 py-2 rounded-lg">
            {{ createCustomerError }}
          </div>

          <div class="mt-6 flex justify-end gap-3">
            <button
              type="button"
              @click="showCreateCustomerModal = false"
              class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="creatingCustomer"
              class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-60 flex items-center gap-2"
            >
              <i v-if="creatingCustomer" class="ti ti-loader-2 animate-spin"></i>
              {{ creatingCustomer ? 'Creating...' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Floating View Cart Button (Mobile/Tablet) -->
    <button
      v-if="cart.length > 0"
      @click="scrollToCart"
      class="lg:hidden fixed bottom-6 right-6 bg-primary-600 text-white px-4 py-3 rounded-full shadow-lg hover:bg-primary-700 transition-all z-40 flex items-center gap-2 font-medium"
    >
      <i class="ti ti-shopping-cart text-lg"></i>
      <span>View Cart ({{ cart.length }})</span>
    </button>

    <!-- Price Edit Modal -->
    <div v-if="showPriceEditModal" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-md rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Edit Price</h2>
        <div v-if="priceEditItemIndex !== null" class="space-y-4">
          <div>
            <p class="text-sm text-gray-600 mb-2">
              Product: <span class="font-medium">{{ cart[priceEditItemIndex].product.name }}</span>
            </p>
            <p class="text-sm text-gray-600 mb-4">
              Original Price: <span class="font-medium">{{ formatCurrency(cart[priceEditItemIndex].product.price) }}</span>
            </p>
          </div>
          <div>
            <label for="customPrice" class="block text-sm font-medium text-gray-700 mb-1">
              New Price <span class="text-red-500">*</span>
            </label>
            <input
              id="customPrice"
              v-model.number="customPriceInput"
              type="number"
              step="0.01"
              min="0.01"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter new price"
            />
          </div>
          <div class="bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <p class="text-xs text-yellow-800">
              <i class="ti ti-alert-triangle mr-1"></i>
              This price change only affects this checkout session
            </p>
          </div>
          <div class="flex gap-3 justify-end">
            <button
              type="button"
              @click="showPriceEditModal = false"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              @click="saveCustomPrice"
              :disabled="!customPriceInput || Number(customPriceInput) <= 0"
              class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Price
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Discount Modal -->
    <div v-if="showDiscountModal" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-md rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Apply Discount</h2>
        <div class="space-y-4">
          <!-- Discount Type Toggle -->
          <fieldset>
            <legend class="block text-sm font-medium text-gray-700 mb-2">Discount Type</legend>
            <div class="flex gap-2">
              <button
                @click="discountType = 'percentage'"
                :class="[
                  'flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                  discountType === 'percentage'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                ]"
              >
                Percentage
              </button>
              <button
                @click="discountType = 'fixed'"
                :class="[
                  'flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                  discountType === 'fixed'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                ]"
              >
                Fixed Amount
              </button>
            </div>
          </fieldset>

          <!-- Discount Value Input -->
          <div>
            <label for="discountValue" class="block text-sm font-medium text-gray-700 mb-1">
              {{ discountType === 'percentage' ? 'Percentage (%)' : 'Amount' }} <span class="text-red-500">*</span>
            </label>
            <input
              id="discountValue"
              v-model.number="discountValue"
              type="number"
              step="0.01"
              :min="0.01"
              :max="discountType === 'percentage' ? 100 : subtotal"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              :placeholder="discountType === 'percentage' ? 'Enter percentage (0-100)' : 'Enter amount'"
            />
          </div>

          <!-- Preview -->
          <div v-if="discountValue && Number(discountValue) > 0" class="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p class="text-sm text-blue-900 font-medium mb-1">Preview:</p>
            <div class="text-xs text-blue-800 space-y-1">
              <div class="flex justify-between">
                <span>Subtotal:</span>
                <span>{{ formatCurrency(subtotal) }}</span>
              </div>
              <div class="flex justify-between">
                <span>Discount:</span>
                <span>-{{ formatCurrency(
                  discountType === 'percentage' 
                    ? (subtotal * Number(discountValue)) / 100 
                    : Number(discountValue)
                ) }}</span>
              </div>
              <div class="flex justify-between font-bold border-t border-blue-300 pt-1">
                <span>Final Total:</span>
                <span>{{ formatCurrency(
                  Math.max(0, subtotal - (
                    discountType === 'percentage' 
                      ? (subtotal * Number(discountValue)) / 100 
                      : Number(discountValue)
                  ))
                ) }}</span>
              </div>
            </div>
          </div>

          <div class="flex gap-3 justify-end">
            <button
              type="button"
              @click="showDiscountModal = false"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              @click="applyDiscount"
              :disabled="!discountValue || Number(discountValue) <= 0"
              class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Apply Discount
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Success Receipt Modal -->
    <div v-if="showSuccessModal" class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden text-center transform scale-100 transition-transform">
        <div class="bg-green-500 p-6 flex justify-center">
          <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-inner">
            <i class="ti ti-check text-3xl text-green-500"></i>
          </div>
        </div>
        <div class="p-6">
          <h3 class="text-2xl font-black text-gray-900 mb-1">Payment Successful!</h3>
          <p class="text-gray-500 mb-6">Order #{{ completedOrderNumber }}</p>

          <div v-if="queuedOrder" class="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl p-3 mb-4">
            Saved offline. This order will sync automatically when the connection is restored.
          </div>
          
          <div v-if="paymentMethod === PaymentMethod.CASH" class="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
            <p class="text-sm text-gray-500 mb-1">Change to return</p>
            <p class="text-3xl font-bold text-green-600">{{ formatCurrency(changeDue) }}</p>
          </div>

          <div class="space-y-3">
            <button @click="printReceipt" class="w-full bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 py-3 rounded-xl font-bold transition-colors flex justify-center items-center gap-2">
              <i class="ti ti-printer text-lg"></i> Print Receipt
            </button>
            <button @click="startNewOrder" class="w-full bg-primary-600 text-white hover:bg-primary-700 py-3 rounded-xl font-bold shadow-sm transition-colors">
              Start New Order
            </button>
          </div>
        </div>
      </div>
    </div>

    <ProductLightbox
      v-model="showProductLightbox"
      :images="lightboxImages"
      :initial-index="lightboxIndex"
    />

  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { productsService } from '@/services/products'
import type { Product, Category, ProductImage } from '@/types/product'
import ProductLightbox from '@/components/ProductLightbox.vue'
import { ordersService, type Order } from '@/services/orders'
import { usersService } from '@/services/users'
import { useBarcodeScanner } from '@/composables/useBarcodeScanner'
import { generateReceiptNumber } from '@/utils/formatting'
import { useCurrency } from '@/composables/useCurrency'
import { paymentService, PaymentMethod } from '@/services/payment'
import { useBusinessSettingsStore } from '@/stores/businessSettings'

// State
const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const loading = ref(true)
const showProductLightbox = ref(false)
const lightboxImages = ref<ProductImage[]>([])
const lightboxIndex = ref(0)
const searchQuery = ref('')
const categoryFilter = ref('')
const searchInput = ref<HTMLInputElement | null>(null)

// Cart State
interface CartItem {
  product: Product
  quantity: number
  unitPrice: number
  selectedBulkPrice?: { quantity: number; price: number }
  customPrice?: number
}

const POS_CART_STORAGE_KEY = 'pos_cart'
const POS_CART_EXPIRY_KEY = 'pos_cart_expiry'
const POS_CART_EXPIRY_TIME = 24 * 60 * 60 * 1000 // 24 hours in milliseconds

// Load cart from localStorage
const loadPOSCart = (): CartItem[] => {
  try {
    const expiryTime = localStorage.getItem(POS_CART_EXPIRY_KEY)
    
    if (expiryTime && Date.now() > Number.parseInt(expiryTime)) {
      // Cart expired, clear it
      localStorage.removeItem(POS_CART_STORAGE_KEY)
      localStorage.removeItem(POS_CART_EXPIRY_KEY)
      return []
    }

    const savedCart = localStorage.getItem(POS_CART_STORAGE_KEY)
    if (savedCart) {
      return JSON.parse(savedCart)
    }
  } catch (error) {
    console.error('Error loading POS cart from localStorage:', error)
  }
  return []
}

// Save cart to localStorage
const savePOSCart = (cartData: CartItem[]) => {
  try {
    localStorage.setItem(POS_CART_STORAGE_KEY, JSON.stringify(cartData))
    
    // Set expiry time
    const expiryTime = Date.now() + POS_CART_EXPIRY_TIME
    localStorage.setItem(POS_CART_EXPIRY_KEY, expiryTime.toString())
  } catch (error) {
    console.error('Error saving POS cart to localStorage:', error)
  }
}

const cart = ref<CartItem[]>(loadPOSCart())

// Checkout State
const showCheckoutModal = ref(false)
const showConfirmationDialog = ref(false)
const processing = ref(false)
const paymentMethod = ref<PaymentMethod>(PaymentMethod.CASH)
const amountTendered = ref<number | ''>('')
const checkoutError = ref('')
const enabledPaymentMethods = ref<PaymentMethod[]>([])
const bankDetails = ref<any>(undefined)

// Price Edit Modal State
const showPriceEditModal = ref(false)
const priceEditItemIndex = ref<number | null>(null)
const customPriceInput = ref<number | ''>('')

// Discount State
const showDiscountModal = ref(false)
const discountType = ref<'percentage' | 'fixed'>('percentage')
const discountValue = ref<number | ''>('')
const appliedDiscount = ref<{ type: 'percentage' | 'fixed'; value: number } | null>(null)

// Customer State
const showCustomerSearchModal = ref(false)
const showCreateCustomerModal = ref(false)
const selectedCustomer = ref<any>(null)
const customerSearchQuery = ref('')
const searchedCustomers = ref<any[]>([])
const searchingCustomers = ref(false)
const newCustomer = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  tinNumber: ''
})
const creatingCustomer = ref(false)
const createCustomerError = ref('')

// Pagination State
const currentPage = ref(1)
const itemsPerPage = ref(25)

// Success State
const showSuccessModal = ref(false)
const completedOrderNumber = ref('')
const completedOrder = ref<Order | null>(null)
const queuedOrder = ref(false)

// Barcode scanner integration
const { enable: enableScanner, disable: disableScanner } = useBarcodeScanner({
  minLength: 4,
  bufferTimeout: 30,
  onScan: (barcode) => {
    // Find product by barcode or SKU
    const match = products.value.find(p => 
      (p.barcode && p.barcode.toLowerCase() === barcode.toLowerCase()) || 
      p.sku.toLowerCase() === barcode.toLowerCase()
    )
    
    if (match) {
      addToCart(match)
      searchQuery.value = '' // Clear search after successful scan
    } else {
      // Show brief feedback for unknown barcode
      searchQuery.value = barcode
      setTimeout(() => {
        searchQuery.value = ''
      }, 1500)
    }
  }
})

// Currency formatting
const { formatCurrency, currencySymbol } = useCurrency()

// Business settings
const settingsStore = useBusinessSettingsStore()

// Computed
const filteredProducts = computed(() => {
  let result = products.value

  if (categoryFilter.value) {
    result = result.filter(p => p.categoryId === categoryFilter.value)
  }

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.sku.toLowerCase().includes(q) || 
      (p.barcode && p.barcode.toLowerCase().includes(q))
    )
  }

  return result
})

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredProducts.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredProducts.value.length / itemsPerPage.value)
})

const subtotal = computed(() => {
  return cart.value.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
})

const discountAmount = computed(() => {
  if (!appliedDiscount.value) return 0
  
  if (appliedDiscount.value.type === 'percentage') {
    return (subtotal.value * appliedDiscount.value.value) / 100
  } else {
    return appliedDiscount.value.value
  }
})

const total = computed(() => Math.max(0, subtotal.value - discountAmount.value))

const changeDue = computed(() => {
  if (paymentMethod.value !== PaymentMethod.CASH || amountTendered.value === '') return 0
  return Number(amountTendered.value) - total.value
})

const canCompletePayment = computed(() => {
  if (paymentMethod.value === PaymentMethod.BANK_TRANSFER) return true
  if (paymentMethod.value === PaymentMethod.CASH) {
    if (amountTendered.value === '' || Number(amountTendered.value) < total.value) return false
  }
  return true
})

const openProductLightbox = (product: Product) => {
  const images = product.images && product.images.length > 0
    ? product.images
    : [{
        url: '/assets/placeholder.jpg',
        filename: 'placeholder.jpg',
        mimeType: 'image/jpeg',
        size: 0,
      }]

  lightboxImages.value = images
  lightboxIndex.value = 0
  showProductLightbox.value = true
}

const fetchData = async () => {
  try {
    loading.value = true
    const [catsRes, prodsRes] = await Promise.all([
      productsService.getCategories(),
      productsService.getProducts({ limit: 100, isActive: true })
    ])
    categories.value = catsRes
    products.value = prodsRes.data
  } catch (error) {
    console.error('Failed to load POS data', error)
  } finally {
    loading.value = false
    // Focus search input after loading
    setTimeout(() => searchInput.value?.focus(), 100)
  }
}

const handleBarcodeScan = () => {
  if (!searchQuery.value) return
  
  // Exact barcode or SKU match
  const match = products.value.find(p => 
    (p.barcode && p.barcode.toLowerCase() === searchQuery.value.toLowerCase()) || 
    p.sku.toLowerCase() === searchQuery.value.toLowerCase()
  )
  
  if (match) {
    addToCart(match)
    searchQuery.value = '' // clear after scan
  }
}

const getMaxAllowedQuantity = (product: Product): number => {
  if (!product.trackStock) {
    return Number.MAX_SAFE_INTEGER
  }

  return Math.max(product.stockQuantity, 0)
}

const getAvailableBulkPrices = (item: CartItem) => {
  const maxQuantity = getMaxAllowedQuantity(item.product)
  return (item.product.bulkPrices ?? [])
    .filter((bp) => bp.quantity <= maxQuantity)
    .slice()
    .sort((a, b) => a.quantity - b.quantity)
}

const getHiddenBulkTierCount = (item: CartItem): number => {
  const totalTiers = item.product.bulkPrices?.length ?? 0
  return Math.max(totalTiers - getAvailableBulkPrices(item).length, 0)
}

const applyCartItemPricing = (item: CartItem) => {
  const selectedTier = item.selectedBulkPrice
  if (selectedTier && item.quantity >= selectedTier.quantity) {
    item.unitPrice = selectedTier.price
    return
  }

  item.unitPrice = item.product.price
}

const syncCartItemState = (item: CartItem) => {
  const maxQuantity = getMaxAllowedQuantity(item.product)

  if (item.quantity > maxQuantity) {
    item.quantity = maxQuantity
  }

  if (item.quantity <= 0 || Number.isNaN(item.quantity)) {
    item.quantity = 1
  }

  if (item.selectedBulkPrice) {
    const tierStillAvailable = getAvailableBulkPrices(item).some(
      (bp) => bp.quantity === item.selectedBulkPrice?.quantity && bp.price === item.selectedBulkPrice?.price,
    )

    if (!tierStillAvailable || item.quantity < item.selectedBulkPrice.quantity) {
      item.selectedBulkPrice = undefined
    }
  }

  applyCartItemPricing(item)
}

const validateCartStockConstraints = (): string | null => {
  for (const item of cart.value) {
    if (item.product.trackStock && item.quantity > item.product.stockQuantity) {
      return `${item.product.name} only has ${item.product.stockQuantity} in stock.`
    }

    if (
      item.selectedBulkPrice &&
      item.product.trackStock &&
      item.selectedBulkPrice.quantity > item.product.stockQuantity
    ) {
      return `Selected wholesale tier for ${item.product.name} exceeds available stock.`
    }
  }

  return null
}

const addToCart = (product: Product) => {
  if (product.trackStock && product.stockQuantity <= 0) {
    return
  }

  const existing = cart.value.find(item => item.product.id === product.id)
  
  if (existing) {
    const maxQuantity = getMaxAllowedQuantity(existing.product)
    if (existing.quantity < maxQuantity) {
      existing.quantity++
      syncCartItemState(existing)
    }
  } else {
    const newItem: CartItem = {
      product,
      quantity: 1,
      unitPrice: product.price
    }
    syncCartItemState(newItem)
    cart.value.push(newItem)
  }
  
  // Refocus search for barcode scanner continuity (desktop only)
  // On mobile/tablet, this causes unwanted focus/highlighting
  if (globalThis.matchMedia('(min-width: 1024px)').matches) {
    searchInput.value?.focus()
  }
}

const updateQuantity = (index: number, delta: number) => {
  const item = cart.value[index]
  const maxQuantity = getMaxAllowedQuantity(item.product)
  const newQ = item.quantity + delta

  if (newQ > maxQuantity) {
    item.quantity = maxQuantity
    syncCartItemState(item)
    return
  }

  if (newQ > 0) {
    item.quantity = newQ
    syncCartItemState(item)
  } else if (newQ === 0) {
    removeFromCart(index)
  }
}

const updateCartItemPrice = (index: number) => {
  const item = cart.value[index]
  syncCartItemState(item)
}

const validateQuantity = (index: number) => {
  syncCartItemState(cart.value[index])
}

const removeFromCart = (index: number) => {
  cart.value.splice(index, 1)
}

// Price Edit Functions
const openPriceEditModal = (index: number) => {
  priceEditItemIndex.value = index
  const item = cart.value[index]
  customPriceInput.value = item.customPrice || item.unitPrice
  showPriceEditModal.value = true
}

const saveCustomPrice = () => {
  if (priceEditItemIndex.value === null || customPriceInput.value === '' || Number(customPriceInput.value) <= 0) return
  
  const item = cart.value[priceEditItemIndex.value]
  item.customPrice = Number(customPriceInput.value)
  item.unitPrice = Number(customPriceInput.value)
  
  showPriceEditModal.value = false
  priceEditItemIndex.value = null
  customPriceInput.value = ''
}

// Discount Functions
const openDiscountModal = () => {
  if (appliedDiscount.value) {
    discountType.value = appliedDiscount.value.type
    discountValue.value = appliedDiscount.value.value
  }
  showDiscountModal.value = true
}

const applyDiscount = () => {
  if (discountValue.value === '' || Number(discountValue.value) <= 0) return
  
  const value = Number(discountValue.value)
  
  // Validate percentage
  if (discountType.value === 'percentage' && value > 100) {
    alert('Percentage discount cannot exceed 100%')
    return
  }
  
  // Validate fixed amount
  if (discountType.value === 'fixed' && value >= subtotal.value) {
    alert('Fixed discount cannot be greater than or equal to subtotal')
    return
  }
  
  appliedDiscount.value = {
    type: discountType.value,
    value: value
  }
  
  showDiscountModal.value = false
}

const removeDiscount = () => {
  appliedDiscount.value = null
  discountValue.value = ''
  showDiscountModal.value = false
}

const clearCart = () => {
  if (cart.value.length === 0) return
  if (confirm('Are you sure you want to clear the cart?')) {
    cart.value = []
    appliedDiscount.value = null
    localStorage.removeItem(POS_CART_STORAGE_KEY)
    localStorage.removeItem(POS_CART_EXPIRY_KEY)
  }
}

const openCheckoutModal = () => {
  if (cart.value.length === 0) return
  paymentMethod.value = enabledPaymentMethods.value.includes(PaymentMethod.CASH) ? PaymentMethod.CASH : enabledPaymentMethods.value[0]
  // Auto-fill amount tendered with total for cash payments
  amountTendered.value = paymentMethod.value === PaymentMethod.CASH ? total.value : ''
  checkoutError.value = ''
  showCheckoutModal.value = true
  // Disable scanner during checkout
  disableScanner()
}

const scrollToCart = () => {
  const cartElement = document.querySelector(String.raw`.lg\:w-96`)
  if (cartElement) {
    cartElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const setAmountTendered = (amt: number) => {
  amountTendered.value = amt
}

const addAmountTendered = (amt: number) => {
  const current = amountTendered.value === '' ? 0 : Number(amountTendered.value)
  amountTendered.value = current + amt
}

const confirmTransaction = () => {
  showConfirmationDialog.value = true
}

const cancelTransaction = () => {
  showConfirmationDialog.value = false
}

// Customer methods
const searchCustomers = async () => {
  if (!customerSearchQuery.value.trim()) {
    searchedCustomers.value = []
    return
  }

  searchingCustomers.value = true
  try {
    const result = await usersService.searchShoppers({
      query: customerSearchQuery.value,
      limit: 20
    })
    searchedCustomers.value = result.data
  } catch (error) {
    console.error('Failed to search customers:', error)
    searchedCustomers.value = []
  } finally {
    searchingCustomers.value = false
  }
}

const selectCustomer = (customer: any) => {
  selectedCustomer.value = customer
  showCustomerSearchModal.value = false
  customerSearchQuery.value = ''
  searchedCustomers.value = []
}

const createCustomer = async () => {
  creatingCustomer.value = true
  createCustomerError.value = ''
  
  try {
    const customer = await usersService.createShopperByAdmin(newCustomer.value)
    selectedCustomer.value = customer
    showCreateCustomerModal.value = false
    showCustomerSearchModal.value = false
    // Reset form
    newCustomer.value = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      tinNumber: ''
    }
  } catch (error: any) {
    console.error('Failed to create customer:', error)
    createCustomerError.value = error.response?.data?.message || 'Failed to create customer'
  } finally {
    creatingCustomer.value = false
  }
}

const processOrder = async () => {
  try {
    processing.value = true
    checkoutError.value = ''
    showConfirmationDialog.value = false

    const stockValidationError = validateCartStockConstraints()
    if (stockValidationError) {
      checkoutError.value = stockValidationError
      return
    }

    // Map cart items to API dto
    const orderItems = cart.value.map(item => ({
      productId: item.product.id,
      quantity: item.quantity,
      bulkPriceApplied: item.selectedBulkPrice ? {
        quantity: item.selectedBulkPrice.quantity,
        price: item.selectedBulkPrice.price
      } : undefined
    }))

    const payload = {
      items: orderItems,
      customerId: selectedCustomer.value?.id,
      customerEmail: selectedCustomer.value?.email,
      customerName: selectedCustomer.value ? `${selectedCustomer.value.firstName} ${selectedCustomer.value.lastName}` : undefined,
      customerFirstName: selectedCustomer.value?.firstName,
      customerLastName: selectedCustomer.value?.lastName,
      customerPhone: selectedCustomer.value?.phone,
      customerTin: selectedCustomer.value?.tinNumber,
      paymentMethod: paymentMethod.value,
      idempotencyKey: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }

    const result = await ordersService.createOrderWithOfflineFallback(payload)
    
    // Show success
    showCheckoutModal.value = false
    queuedOrder.value = result.queued
    if (result.order) {
      completedOrderNumber.value = result.order.id.slice(0, 8).toUpperCase()
      completedOrder.value = result.order
    } else {
      completedOrderNumber.value = `OFFLINE-${Date.now().toString().slice(-6)}`
      completedOrder.value = null
    }
    showSuccessModal.value = true
    
  } catch (error: any) {
    console.error('Failed to create order', error)
    checkoutError.value = error.response?.data?.message || 'Transaction failed. Please try again.'
  } finally {
    processing.value = false
  }
}

const startNewOrder = () => {
  cart.value = []
  localStorage.removeItem(POS_CART_STORAGE_KEY)
  localStorage.removeItem(POS_CART_EXPIRY_KEY)
  showSuccessModal.value = false
  amountTendered.value = ''
  completedOrder.value = null
  queuedOrder.value = false
  selectedCustomer.value = null
  searchInput.value?.focus()
  // Re-enable scanner for new order
  enableScanner()
  // Refresh products to get updated stock levels in background
  productsService.getProducts({ limit: 100, isActive: true }).then(res => {
    products.value = res.data
  })
}

const RECEIPT_PAPER_SIZES: Record<string, { width: string; fontSize: string; logoSize: string }> = {
  '58mm': { width: '58mm', fontSize: '11px', logoSize: '50px' },
  '80mm': { width: '80mm', fontSize: '13px', logoSize: '60px' },
  A4: { width: '210mm', fontSize: '14px', logoSize: '80px' },
  Letter: { width: '8.5in', fontSize: '14px', logoSize: '80px' },
}

const getPageType = (paperSize: string, width: string) => {
  if (paperSize === 'A4') return 'A4'
  if (paperSize === 'Letter') return 'letter'
  return `${width} auto`
}

const buildCustomerSection = (order: Order, smallInfoFontSize: string) => {
  if (!order.customerName) return ''

  const extraLines: string[] = []
  if (order.customerNumber) {
    extraLines.push(`<div style="font-size: ${smallInfoFontSize}; color: #333;">Customer #: ${order.customerNumber}</div>`)
  }
  if (order.customerEmail) {
    extraLines.push(`<div style="font-size: ${smallInfoFontSize}; color: #333;">${order.customerEmail}</div>`)
  }
  if (order.customerPhone) {
    extraLines.push(`<div style="font-size: ${smallInfoFontSize}; color: #333;">${order.customerPhone}</div>`)
  }
  if (order.customerTin) {
    extraLines.push(`<div style="font-size: ${smallInfoFontSize}; color: #333;">TIN: ${order.customerTin}</div>`)
  }

  return `
    <div class="customer" style="margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px dashed #000;">
      <div style="font-weight: bold; margin-bottom: 4px;">Customer:</div>
      <div>${order.customerName}</div>
      ${extraLines.join('')}
    </div>
  `
}

const buildBankTransferSection = (isBankTransfer: boolean, bankDetailsInfo: any) => {
  if (!isBankTransfer || !bankDetailsInfo) return ''

  const detailLines: string[] = []
  if (bankDetailsInfo.accountName) detailLines.push(`<div>Account Name: ${bankDetailsInfo.accountName}</div>`)
  if (bankDetailsInfo.accountNumber) detailLines.push(`<div>Account Number: ${bankDetailsInfo.accountNumber}</div>`)
  if (bankDetailsInfo.bankName) detailLines.push(`<div>Bank: ${bankDetailsInfo.bankName}</div>`)
  if (bankDetailsInfo.swiftCode) detailLines.push(`<div>SWIFT: ${bankDetailsInfo.swiftCode}</div>`)
  if (bankDetailsInfo.routingNumber) detailLines.push(`<div>Routing: ${bankDetailsInfo.routingNumber}</div>`)

  return `
    <div class="bank-transfer" style="margin-top: 10px; padding: 8px; background: #f5f5f5; border: 1px solid #ddd;">
      <div style="font-weight: bold; margin-bottom: 4px;">Bank Transfer Details:</div>
      ${detailLines.join('')}
    </div>
  `
}

const buildDiscountRow = () => {
  if (!appliedDiscount.value) return ''

  const discountLabel = appliedDiscount.value.type === 'percentage'
    ? `${appliedDiscount.value.value}%`
    : 'Fixed'

  return `<div class="row discount" style="color: #059669;"><span>Discount (${discountLabel})</span><span>-${formatCurrency(discountAmount.value)}</span></div>`
}

const buildCashPaymentRows = () => {
  const shouldShowCashRows = paymentMethod.value === 'CASH' && changeDue.value > 0
  if (!shouldShowCashRows) return ''

  return `
    <div class="row payment-info"><span>Amount Tendered</span><span>${formatCurrency(Number(amountTendered.value))}</span></div>
    <div class="row change"><span>Change</span><span>${formatCurrency(changeDue.value)}</span></div>
  `
}

const buildReceiptHtml = (params: {
  receiptNumber: string
  pageType: string
  isLargePaper: boolean
  config: { width: string; fontSize: string; logoSize: string }
  headerFontSize: string
  addressFontSize: string
  receiptNumberFontSize: string
  metaFontSize: string
  subtotalFontSize: string
  totalFontSize: string
  footerFontSize: string
  businessLogo?: string | null
  businessName: string
  businessAddress?: string
  orderId: string
  printedAt: string
  paymentMethodName: string
  salespersonSection: string
  customerSection: string
  itemsHtml: string
  subtotal: number
  tax: number
  totalAmount: number
  discountRow: string
  cashPaymentRows: string
  bankTransferSection: string
  receiptFooter?: string
}) => {
  const taxRow = params.tax > 0
    ? `<div class="row tax"><span>VAT/Tax</span><span>${formatCurrency(params.tax)}</span></div>`
    : ''

  return `
    <html>
      <head>
        <title>Receipt ${params.receiptNumber}</title>
        <style>
          @media print {
            @page {
              size: ${params.pageType};
              margin: ${params.isLargePaper ? '10mm' : '2mm'};
            }
            body { margin: 0; }
          }
          body {
            font-family: 'Courier New', monospace;
            margin: ${params.isLargePaper ? '20px' : '8px'};
            color: #000;
            width: ${params.config.width};
            max-width: ${params.config.width};
            font-size: ${params.config.fontSize};
          }
          .receipt-container {
            width: 100%;
            max-width: ${params.config.width};
          }
          .header { text-align: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #000; }
          .logo { margin: 0 auto 8px; }
          .logo img { max-height: ${params.config.logoSize}; width: auto; }
          .business-name { margin: 4px 0; font-size: ${params.headerFontSize}; font-weight: bold; }
          .business-address { margin: 2px 0; font-size: ${params.addressFontSize}; color: #333; }
          .receipt-number { margin: 6px 0 0; font-size: ${params.receiptNumberFontSize}; font-weight: bold; }
          .meta { font-size: ${params.metaFontSize}; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px dashed #000; }
          .meta div { margin: 2px 0; }
          table { width: 100%; border-collapse: collapse; font-size: ${params.config.fontSize}; margin-bottom: 8px; }
          th, td { padding: 4px 2px; text-align: left; }
          th { border-bottom: 1px solid #000; font-weight: bold; }
          td { border-bottom: 1px dashed #ccc; }
          .totals { margin-top: 10px; font-size: ${params.config.fontSize}; border-top: 1px solid #000; padding-top: 8px; }
          .row { display: flex; justify-content: space-between; margin: 4px 0; }
          .row.subtotal, .row.tax { font-size: ${params.subtotalFontSize}; }
          .row.total { font-weight: bold; font-size: ${params.totalFontSize}; border-top: 2px solid #000; padding-top: 6px; margin-top: 6px; }
          .row.payment-info { margin-top: 8px; padding-top: 6px; border-top: 1px dashed #000; }
          .row.change { color: #000; font-weight: 600; }
          .footer { margin-top: 16px; text-align: center; font-size: ${params.footerFontSize}; padding-top: 10px; border-top: 2px solid #000; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="header">
            ${params.businessLogo ? `<div class="logo"><img src="${params.businessLogo}" alt="${params.businessName}" /></div>` : ''}
            <div class="business-name">${params.businessName}</div>
            ${params.businessAddress ? `<div class="business-address">${params.businessAddress.split('\n').join('<br>')}</div>` : ''}
            <div class="receipt-number">Receipt #${params.receiptNumber}</div>
          </div>
          <div class="meta">
            <div>Order: ${params.orderId.slice(0, 8).toUpperCase()}</div>
            <div>Date: ${params.printedAt}</div>
            <div>Payment: ${params.paymentMethodName}</div>
            ${params.salespersonSection}
          </div>
          ${params.customerSection}
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th class="text-center">Qty</th>
                <th class="text-right">Price</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>${params.itemsHtml}</tbody>
          </table>
          <div class="totals">
            <div class="row subtotal"><span>Subtotal</span><span>${formatCurrency(params.subtotal)}</span></div>
            ${params.discountRow}
            ${taxRow}
            <div class="row total"><span>TOTAL</span><span>${formatCurrency(params.totalAmount)}</span></div>
            ${params.cashPaymentRows}
          </div>
          ${params.bankTransferSection}
          <div class="footer">${params.receiptFooter ?? ''}</div>
        </div>
      </body>
    </html>
  `
}

const printReceipt = () => {
  if (!completedOrder.value) {
    return
  }

  const receiptNumber = generateReceiptNumber(completedOrder.value.id)
  const printedAt = new Date().toLocaleString()
  const itemsHtml = completedOrder.value.items
    .map(
      (item) => `
        <tr>
          <td>${item.productName}</td>
          <td style="text-align:center;">${item.quantity}</td>
          <td style="text-align:right;">${formatCurrency(item.unitPrice)}</td>
          <td style="text-align:right;">${formatCurrency(item.totalPrice)}</td>
        </tr>`,
    )
    .join('')

  const businessName = settingsStore.businessName
  const receiptFooter = settingsStore.receiptFooter
  const businessAddress = settingsStore.businessAddress
  const businessLogo = settingsStore.businessLogoUrl
  const paperSize = settingsStore.receiptPaperSize || '80mm'

  const config = RECEIPT_PAPER_SIZES[paperSize] || RECEIPT_PAPER_SIZES['80mm']
  const popupWidth = paperSize === 'A4' || paperSize === 'Letter' ? 800 : 420
  const pageType = getPageType(paperSize, config.width)
  
  const isLargePaper = paperSize === 'A4' || paperSize === 'Letter'
  const headerFontSize = isLargePaper ? '18px' : '16px'
  const addressFontSize = isLargePaper ? '11px' : '10px'
  const receiptNumberFontSize = isLargePaper ? '12px' : '11px'
  const metaFontSize = isLargePaper ? '11px' : '10px'
  const subtotalFontSize = isLargePaper ? '13px' : '12px'
  const totalFontSize = isLargePaper ? '16px' : '14px'
  const footerFontSize = isLargePaper ? '11px' : '10px'
  const smallInfoFontSize = isLargePaper ? '11px' : '10px'
  const customerSection = buildCustomerSection(completedOrder.value, smallInfoFontSize)
  const isBankTransfer = completedOrder.value.paymentMethod === 'BANK_TRANSFER'
  const bankTransferSection = buildBankTransferSection(isBankTransfer, bankDetails.value)
  const salespersonSection = completedOrder.value.fulfilledByName
    ? `<div style="font-size: ${smallInfoFontSize}; color: #333;">Served by: ${completedOrder.value.fulfilledByName}</div>`
    : ''
  const discountRow = buildDiscountRow()
  const cashPaymentRows = buildCashPaymentRows()
  const paymentMethodName = paymentService.getPaymentMethodName(completedOrder.value.paymentMethod as any)

  const popup = globalThis.open('', '_blank', `width=${popupWidth},height=700`)
  if (!popup) return

  const receiptHtml = buildReceiptHtml({
    receiptNumber,
    pageType,
    isLargePaper,
    config,
    headerFontSize,
    addressFontSize,
    receiptNumberFontSize,
    metaFontSize,
    subtotalFontSize,
    totalFontSize,
    footerFontSize,
    businessLogo,
    businessName,
    businessAddress,
    orderId: completedOrder.value.id,
    printedAt,
    paymentMethodName,
    salespersonSection,
    customerSection,
    itemsHtml,
    subtotal: completedOrder.value.subtotal,
    tax: completedOrder.value.tax,
    totalAmount: completedOrder.value.totalAmount,
    discountRow,
    cashPaymentRows,
    bankTransferSection,
    receiptFooter,
  })

  popup.document.write(receiptHtml)
  popup.document.close()
  popup.focus()
  popup.print()
  popup.close()
}

// Auto-fill amount tendered when payment method changes
watch(paymentMethod, (newMethod) => {
  if (newMethod === PaymentMethod.CASH && showCheckoutModal.value) {
    amountTendered.value = total.value
  }
})

// Save cart to localStorage whenever it changes
watch(cart, (newCart) => {
  savePOSCart(newCart)
}, { deep: true })

// Reset pagination when filters change
watch([searchQuery, categoryFilter], () => {
  currentPage.value = 1
})

// Focus trap logic for amounts
watch(showCheckoutModal, (newVal) => {
  if (newVal && paymentMethod.value === PaymentMethod.CASH) {
    // wait for DOM to render the input
    setTimeout(() => {
      document.querySelector<HTMLInputElement>('input[type="number"]')?.focus()
    }, 100)
  }
})

onMounted(async () => {
  await fetchData()
  // Load enabled payment methods
  try {
    enabledPaymentMethods.value = await paymentService.getEnabledPaymentMethods()
    bankDetails.value = await paymentService.getBankDetails()
  } catch (error) {
    console.error('Failed to load payment methods:', error)
    // Fallback to cash only
    enabledPaymentMethods.value = [PaymentMethod.CASH]
  }

  // Check for preselected customer from sessionStorage
  const preselectedCustomer = sessionStorage.getItem('posSelectedCustomer')
  if (preselectedCustomer) {
    try {
      selectedCustomer.value = JSON.parse(preselectedCustomer)
      sessionStorage.removeItem('posSelectedCustomer') // Clean up
    } catch (error) {
      console.error('Failed to parse preselected customer:', error)
    }
  }
})
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

</style>
