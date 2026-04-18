<template>
  <DashboardLayout>
    <template #header>
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 class="text-2xl font-bold text-gray-900">POS Register</h1>
        </div>
        <div class="flex items-center gap-3">
          <button
            @click="clearCart"
            class="text-gray-500 hover:text-red-600 px-3 py-1.5 rounded-md text-sm font-medium transition-colors border border-transparent hover:bg-red-50"
          >
            <i class="ti ti-trash mr-1"></i> Clear Cart
          </button>
          <router-link
            :to="dashboardPath"
            class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
          >
            <i class="ti ti-arrow-left mr-2"></i> Dashboard
          </router-link>
        </div>
      </div>
    </template>

    <div
      class="flex flex-col lg:flex-row lg:h-[calc(100vh-140px)] gap-6 p-6 lg:overflow-hidden"
    >
      <!-- Left Panel: Products Grid -->
      <div
        class="flex-1 flex flex-col bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden min-h-[400px] lg:h-full"
      >
        <!-- Search & Filter Bar -->
        <div
          class="p-4 border-b border-gray-200 bg-gray-50 flex gap-4 items-center flex-wrap"
        >
          <div class="relative flex-1 min-w-[200px]">
            <div
              class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
            >
              <i class="ti ti-barcode text-gray-400"></i>
            </div>
            <input
              v-model="searchQuery"
              type="text"
              class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="Scan barcode or search products..."
              @keyup.enter="handleBarcodeScan"
              ref="searchInput"
            />
          </div>
          <div class="w-full sm:w-auto">
            <select
              v-model="categoryFilter"
              class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
            >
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
          <div
            v-else-if="filteredProducts.length === 0"
            class="flex flex-col items-center justify-center h-full text-gray-500"
          >
            <i class="ti ti-package text-5xl mb-4 text-gray-300"></i>
            <p>No products found</p>
          </div>
          <div
            v-else
            class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
          >
            <div
              v-for="product in paginatedProducts"
              :key="product.id"
              @click.prevent="addToCart(product)"
              :class="[
                'relative bg-white border border-gray-200 rounded-xl p-4 flex flex-col items-center text-center hover:border-primary-500 hover:shadow-md transition-all group',
                product.trackStock &&
                getAvailableStockForType(
                  product,
                  resolveInitialQuantityType(product),
                ) <= 0
                  ? 'opacity-50 cursor-not-allowed'
                  : 'cursor-pointer',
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

              <div
                class="w-16 h-16 bg-gray-100 rounded-full overflow-hidden border border-gray-200 mb-3"
              >
                <img
                  :src="
                    product.images?.[0]?.thumbnailUrl ||
                    product.images?.[0]?.url ||
                    '/assets/placeholder.jpg'
                  "
                  :alt="product.name"
                  class="w-full h-full object-contain"
                />
              </div>
              <h3 class="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
                {{ product.name }}
              </h3>
              <!-- Dual pricing display -->
              <div class="mt-auto w-full">
                <div
                  v-if="product.unitPrice != null || product.boxPrice != null"
                  class="space-y-0.5"
                >
                  <p
                    v-if="product.unitPrice != null"
                    class="text-xs text-gray-600"
                  >
                    Unit:
                    <span class="font-bold text-primary-600">{{
                      formatCurrency(product.unitPrice)
                    }}</span>
                  </p>
                  <p
                    v-if="product.boxPrice != null"
                    class="text-xs text-gray-600"
                  >
                    Box:
                    <span class="font-bold text-primary-600">{{
                      formatCurrency(product.boxPrice)
                    }}</span>
                  </p>
                </div>
                <p v-else class="text-sm font-bold text-primary-600">
                  {{ formatCurrency(product.price) }}
                </p>
              </div>

              <!-- Wholesale pricing indicator -->
              <div
                v-if="product.bulkPrices && product.bulkPrices.length > 0"
                class="mt-1"
              >
                <p class="text-xs text-gray-500">
                  From
                  {{
                    formatCurrency(
                      Math.min(
                        ...product.bulkPrices.map((bp: any) => bp.price),
                      ),
                    )
                  }}
                  <span class="text-gray-400"
                    >({{ product.bulkPrices.length }} tier{{
                      product.bulkPrices.length > 1 ? "s" : ""
                    }})</span
                  >
                </p>
              </div>

              <!-- Out of stock overlay -->
              <div
                v-if="
                  product.trackStock &&
                  getAvailableStockForType(
                    product,
                    resolveInitialQuantityType(product),
                  ) <= 0
                "
                class="absolute inset-0 bg-white/60 flex items-center justify-center rounded-xl backdrop-blur-[1px]"
              >
                <span
                  class="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded"
                  >Out of Stock</span
                >
              </div>
            </div>
          </div>

          <!-- Pagination Controls -->
          <div
            v-if="totalPages > 1"
            class="flex justify-center items-center gap-2 mt-4 pb-2"
          >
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
      <div
        class="w-full lg:w-96 flex flex-col bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden min-h-[400px] lg:h-full"
      >
        <!-- Cart Header -->
        <div
          class="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center"
        >
          <h2 class="font-bold text-gray-900 flex items-center">
            <i class="ti ti-shopping-cart text-lg mr-2 text-primary-600"></i>
            Current Order
          </h2>
          <span
            class="bg-primary-100 text-primary-800 text-xs font-bold px-2 py-1 rounded-full"
          >
            {{ cart.length }} items
          </span>
        </div>

        <!-- Cart Items -->
        <div
          class="flex-1 overflow-y-auto p-4 bg-white max-h-[400px] lg:max-h-none"
        >
          <div
            v-if="cart.length === 0"
            class="h-full flex flex-col items-center justify-center text-gray-400"
          >
            <i class="ti ti-shopping-cart text-5xl mb-4 text-gray-200"></i>
            <p>Cart is empty</p>
            <p class="text-xs mt-2">Scan a barcode or select a product</p>
          </div>
          <ul v-else class="space-y-3">
            <li
              v-for="(item, index) in cart"
              :key="`${item.product.id}-${item.quantityType}-${index}`"
              :class="[
                'flex flex-col p-3 border rounded-lg group',
                isCartItemStockInvalid(item)
                  ? 'bg-red-50 border-red-300 shadow-[0_0_0_1px_rgba(239,68,68,0.15)]'
                  : 'bg-gray-50 border-gray-100',
              ]"
            >
              <div class="flex justify-between items-start mb-2">
                <div class="pr-2 flex-1">
                  <h4 class="text-sm font-medium text-gray-900 line-clamp-1">
                    {{ item.product.name }}
                  </h4>

                  <!-- Pricing tier selector -->
                  <div
                    v-if="
                      item.product.bulkPrices &&
                      item.product.bulkPrices.length > 0
                    "
                    class="mt-1"
                  >
                    <select
                      v-model="item.selectedBulkPrice"
                      @change="updateCartItemPrice(index)"
                      class="text-xs px-2 py-1 border border-gray-200 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option :value="undefined">
                        {{ item.quantityType === "BOX" ? "Box" : "Unit" }} Price
                        ({{
                          formatCurrency(
                            item.quantityType === "BOX" &&
                              item.product.boxPrice != null
                              ? item.product.boxPrice
                              : item.quantityType === "UNIT" &&
                                  item.product.unitPrice != null
                                ? item.product.unitPrice
                                : item.product.price,
                          )
                        }})
                      </option>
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
                      {{ getHiddenBulkTierCount(item) }} tier{{
                        getHiddenBulkTierCount(item) > 1 ? "s are" : " is"
                      }}
                      hidden (insufficient stock).
                    </p>
                  </div>
                  <div v-else class="text-xs text-gray-500">
                    <span
                      class="inline-block px-1.5 py-0.5 bg-gray-200 rounded mr-1 text-[10px] font-medium"
                    >
                      {{ item.quantityType === "BOX" ? "Box" : "Unit" }}
                    </span>
                    {{ formatCurrency(item.unitPrice) }}
                  </div>
                  <p class="text-xs text-gray-500 mt-1">
                    In stock:
                    {{
                      getAvailableStockForType(item.product, item.quantityType)
                    }}
                    {{ item.quantityType === "BOX" ? "boxes" : "units" }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-bold text-gray-900">
                    {{ formatCurrency(item.quantity * item.unitPrice) }}
                  </p>
                </div>
              </div>
              <div class="flex justify-between items-center mt-auto">
                <div class="flex items-center gap-2">
                  <select
                    v-model="item.quantityType"
                    @change="syncCartItemState(item)"
                    class="h-8 px-2 text-xs border border-gray-200 rounded-md bg-white"
                  >
                    <option value="UNIT">Units</option>
                    <option value="BOX">Boxes</option>
                  </select>
                  <div
                    class="flex items-center bg-white border border-gray-200 rounded-md overflow-hidden"
                  >
                    <button
                      @click="updateQuantity(index, -1)"
                      class="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-primary-600"
                    >
                      <i class="ti ti-minus text-xs"></i>
                    </button>
                    <input
                      type="number"
                      v-model.number="item.quantity"
                      @change="validateQuantity(index)"
                      class="w-10 h-8 text-center text-sm font-medium border-x border-gray-200 focus:outline-none appearance-none p-0"
                      min="1"
                    />
                    <button
                      @click="updateQuantity(index, 1)"
                      class="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-primary-600"
                    >
                      <i class="ti ti-plus text-xs"></i>
                    </button>
                  </div>
                  <button
                    @click="openPriceEditModal(index)"
                    class="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-md"
                    title="Edit Price"
                  >
                    <i class="ti ti-edit text-sm"></i>
                  </button>
                </div>
                <button
                  @click="removeFromCart(index)"
                  class="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove item"
                >
                  <i class="ti ti-trash text-sm"></i>
                </button>
              </div>
              <p
                v-if="getCartItemStockError(item)"
                class="mt-2 rounded-md border border-red-200 bg-red-100 px-2 py-1 text-xs font-medium text-red-700"
              >
                {{ getCartItemStockError(item) }}
              </p>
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
            <div
              v-if="appliedDiscount"
              class="flex justify-between text-sm text-green-600"
            >
              <span class="flex items-center gap-2">
                Discount ({{
                  appliedDiscount.type === "percentage"
                    ? `${appliedDiscount.value}%`
                    : "Fixed"
                }})
                <button
                  @click="removeDiscount"
                  class="text-red-500 hover:text-red-700"
                >
                  <i class="ti ti-x text-xs"></i>
                </button>
              </span>
              <span>-{{ formatCurrency(discountAmount) }}</span>
            </div>

            <div class="flex justify-between text-sm text-gray-600">
              <span>VAT</span>
              <span>{{ formatCurrency(completedOrder?.tax || 0) }}</span>
            </div>
            <div
              class="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200"
            >
              <span>Total</span>
              <span>{{ formatCurrency(total) }}</span>
            </div>
          </div>

          <button
            @click="openCheckoutModal"
            :disabled="cart.length === 0 || !!cartStockValidationError"
            class="w-full bg-primary-600 text-white hover:bg-primary-700 py-3 rounded-lg text-base font-bold shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            <i class="ti ti-credit-card"></i> Charge {{ formatCurrency(total) }}
          </button>
          <p
            v-if="cartStockValidationError"
            class="mt-2 text-xs font-medium text-red-600"
          >
            {{ cartStockValidationError }}
          </p>
        </div>
      </div>
    </div>

    <!-- Checkout Modal -->
    <div
      v-if="showCheckoutModal"
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        class="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
      >
        <div
          class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"
        >
          <h3 class="text-xl font-bold text-gray-900">Checkout</h3>
          <button
            @click="showCheckoutModal = false"
            class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
          >
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div class="p-6">
          <div class="text-center mb-6">
            <p class="text-sm text-gray-500 mb-1">Total Amount Due</p>
            <p class="text-4xl font-black text-gray-900">
              {{ formatCurrency(total) }}
            </p>
          </div>

          <!-- Customer Selection -->
          <div class="mb-6">
            <div class="flex items-center justify-between mb-2">
              <span class="block text-sm font-medium text-gray-700"
                >Customer</span
              >
              <button
                type="button"
                @click="showCustomerSearchModal = true"
                class="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                {{ selectedCustomer ? "Change" : "Add" }} Customer
              </button>
            </div>
            <div v-if="selectedCustomer" class="bg-gray-50 rounded-lg p-3">
              <div class="flex items-start justify-between">
                <div>
                  <p class="font-medium text-gray-900">
                    {{ selectedCustomer.firstName }}
                    {{ selectedCustomer.lastName }}
                  </p>
                  <p
                    v-if="selectedCustomer.customerNumber"
                    class="text-sm text-gray-500"
                  >
                    No: {{ selectedCustomer.customerNumber }}
                  </p>
                  <p
                    v-if="selectedCustomer.email"
                    class="text-sm text-gray-500"
                  >
                    {{ selectedCustomer.email }}
                  </p>
                  <p
                    v-if="selectedCustomer.phone"
                    class="text-sm text-gray-500"
                  >
                    {{ selectedCustomer.phone }}
                  </p>
                  <p
                    v-if="selectedCustomer.tinNumber"
                    class="text-sm text-gray-500"
                  >
                    TIN: {{ selectedCustomer.tinNumber }}
                  </p>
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
            <div
              v-else
              class="bg-gray-50 rounded-lg p-3 text-center text-gray-500 text-sm"
            >
              No customer attached
            </div>
          </div>

          <!-- Marketer Selection (Admin/Cashier only) -->
          <div v-if="canAssignMarketer" class="mb-6">
            <div class="flex items-center justify-between mb-2">
              <span class="block text-sm font-medium text-gray-700"
                >Marketer</span
              >
              <button
                type="button"
                @click="showMarketerSearchModal = true"
                class="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                {{ selectedMarketer ? "Change" : "Attach" }} Marketer
              </button>
            </div>
            <div
              v-if="selectedMarketer"
              class="bg-amber-50 rounded-lg p-3 border border-amber-100"
            >
              <div class="flex items-start justify-between">
                <div>
                  <p class="font-medium text-gray-900">
                    {{ selectedMarketer.firstName }}
                    {{ selectedMarketer.lastName }}
                  </p>
                  <p
                    v-if="selectedMarketer.email"
                    class="text-sm text-gray-500"
                  >
                    {{ selectedMarketer.email }}
                  </p>
                  <p
                    v-if="selectedMarketer.phone"
                    class="text-sm text-gray-500"
                  >
                    {{ selectedMarketer.phone }}
                  </p>
                </div>
                <button
                  type="button"
                  @click="selectedMarketer = null"
                  class="text-gray-400 hover:text-red-600 p-1 rounded-full hover:bg-red-50 transition-colors"
                >
                  <i class="ti ti-x text-sm"></i>
                </button>
              </div>
            </div>
            <div
              v-else
              class="bg-gray-50 rounded-lg p-3 text-center text-gray-500 text-sm"
            >
              No marketer attached
            </div>
          </div>

          <div class="space-y-4">
            <span class="block text-sm font-medium text-gray-700 mb-2"
              >Payment Method</span
            >
            <div class="grid grid-cols-2 gap-3">
              <button
                v-for="method in enabledPaymentMethods"
                :key="method"
                @click="paymentMethod = method"
                class="flex flex-col items-center justify-center p-4 border rounded-xl transition-all"
                :class="
                  paymentMethod === method
                    ? 'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                "
              >
                <i
                  :class="paymentService.getPaymentMethodIcon(method)"
                  class="text-2xl mb-2"
                ></i>
                <span class="font-medium">{{
                  paymentService.getPaymentMethodName(method)
                }}</span>
              </button>
            </div>
          </div>

          <!-- Cash Payment Details -->
          <div
            v-if="paymentMethod === PaymentMethod.CASH"
            class="mt-6 space-y-4 animate-fade-in"
          >
            <div>
              <label
                for="amount-tendered"
                class="block text-sm font-medium text-gray-700 mb-1"
                >Amount Tendered</label
              >
              <div class="relative">
                <div
                  class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
                >
                  <span class="text-gray-500 font-medium">{{
                    currencySymbol
                  }}</span>
                </div>
                <input
                  id="amount-tendered"
                  v-model.number="amountTendered"
                  type="number"
                  step="0.01"
                  class="block w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl leading-5 bg-white text-lg font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="0.00"
                  @focus="($event.target as HTMLInputElement)?.select()"
                />
              </div>
            </div>

            <!-- Quick Cash Buttons -->
            <div class="grid grid-cols-4 gap-2">
              <button
                @click="setAmountTendered(total)"
                class="py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition-colors"
              >
                Exact
              </button>
              <button
                @click="addAmountTendered(5)"
                class="py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition-colors"
              >
                +{{ currencySymbol }}5
              </button>
              <button
                @click="addAmountTendered(10)"
                class="py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition-colors"
              >
                +{{ currencySymbol }}10
              </button>
              <button
                @click="addAmountTendered(20)"
                class="py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-medium transition-colors"
              >
                +{{ currencySymbol }}20
              </button>
            </div>

            <div
              class="bg-gray-50 rounded-xl p-4 flex justify-between items-center border border-gray-100"
            >
              <span class="text-sm font-medium text-gray-600">Change Due</span>
              <span
                class="text-xl font-bold"
                :class="changeDue >= 0 ? 'text-green-600' : 'text-red-500'"
              >
                {{ formatCurrency(changeDue > 0 ? changeDue : 0) }}
              </span>
            </div>
          </div>

          <!-- Bank Transfer Details -->
          <div
            v-if="paymentMethod === PaymentMethod.BANK_TRANSFER && bankDetails"
            class="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4 animate-fade-in"
          >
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
              <div
                v-if="bankDetails.routingNumber"
                class="flex justify-between"
              >
                <span class="font-medium">Routing Number:</span>
                <span class="font-mono">{{ bankDetails.routingNumber }}</span>
              </div>
              <div
                v-if="bankDetails.additionalInfo"
                class="mt-3 pt-3 border-t border-blue-200"
              >
                <p class="text-xs">{{ bankDetails.additionalInfo }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6 pt-0">
          <div
            v-if="checkoutError"
            class="mb-4 text-red-600 text-sm font-medium text-center bg-red-50 py-2 rounded-lg"
          >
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
    <div
      v-if="showConfirmationDialog"
      class="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
    >
      <div class="bg-white rounded-xl shadow-lg max-w-sm w-full p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="p-2 bg-primary-100 rounded-full">
            <i class="ti ti-alert-circle text-primary-600 text-xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900">
            Confirm Transaction
          </h3>
        </div>

        <p class="text-gray-600 mb-6">
          Are you sure you want to complete this transaction for
          <strong>{{ formatCurrency(total) }}</strong
          >?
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
            {{ processing ? "Processing..." : "Confirm" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Customer Search Modal -->
    <div
      v-if="showCustomerSearchModal"
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
      >
        <div
          class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"
        >
          <h3 class="text-xl font-bold text-gray-900">Select Customer</h3>
          <button
            @click="showCustomerSearchModal = false"
            class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
          >
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div class="p-6">
          <!-- Search Input -->
          <div class="relative mb-4">
            <div
              class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
            >
              <i class="ti ti-search text-gray-400"></i>
            </div>
            <input
              v-model="customerSearchQuery"
              type="text"
              class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="Search by name, email, phone, or customer number..."
              @input="searchCustomers"
            />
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
              <i
                class="ti ti-loader animate-spin text-2xl text-primary-500"
              ></i>
            </div>
            <div
              v-else-if="searchedCustomers.length === 0"
              class="text-center py-8 text-gray-500"
            >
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
                    <p class="font-medium text-gray-900">
                      {{ customer.firstName }} {{ customer.lastName }}
                    </p>
                    <p
                      v-if="customer.customerNumber"
                      class="text-sm text-gray-500"
                    >
                      No: {{ customer.customerNumber }}
                    </p>
                    <p v-if="customer.email" class="text-sm text-gray-500">
                      {{ customer.email }}
                    </p>
                    <p v-if="customer.phone" class="text-sm text-gray-500">
                      {{ customer.phone }}
                    </p>
                    <p v-if="customer.tinNumber" class="text-sm text-gray-500">
                      TIN: {{ customer.tinNumber }}
                    </p>
                  </div>
                  <i class="ti ti-chevron-right text-gray-400"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Marketer Search Modal -->
    <div
      v-if="showMarketerSearchModal"
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
      >
        <div
          class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"
        >
          <h3 class="text-xl font-bold text-gray-900">Select Marketer</h3>
          <button
            @click="showMarketerSearchModal = false"
            class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
          >
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div class="p-6">
          <div class="relative mb-4">
            <div
              class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
            >
              <i class="ti ti-search text-gray-400"></i>
            </div>
            <input
              v-model="marketerSearchQuery"
              type="text"
              class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="Search by name, email, or phone..."
              @input="searchMarketers"
            />
          </div>

          <button
            type="button"
            @click="showCreateMarketerModal = true"
            class="w-full mb-4 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 py-2 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2"
          >
            <i class="ti ti-user-plus"></i>
            Create New Marketer
          </button>

          <div class="max-h-80 overflow-y-auto">
            <div v-if="searchingMarketers" class="flex justify-center py-8">
              <i
                class="ti ti-loader animate-spin text-2xl text-primary-500"
              ></i>
            </div>
            <div
              v-else-if="searchedMarketers.length === 0"
              class="text-center py-8 text-gray-500"
            >
              <i class="ti ti-user-off text-4xl mb-2 text-gray-300"></i>
              <p>No marketers found</p>
            </div>
            <div v-else class="space-y-2">
              <div
                v-for="marketer in searchedMarketers"
                :key="marketer.id"
                @click="selectMarketer(marketer)"
                class="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <p class="font-medium text-gray-900">
                      {{ marketer.firstName }} {{ marketer.lastName }}
                    </p>
                    <p v-if="marketer.email" class="text-sm text-gray-500">
                      {{ marketer.email }}
                    </p>
                    <p v-if="marketer.phone" class="text-sm text-gray-500">
                      {{ marketer.phone }}
                    </p>
                  </div>
                  <i class="ti ti-chevron-right text-gray-400"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Marketer Modal -->
    <div
      v-if="showCreateMarketerModal"
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        class="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
      >
        <div
          class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"
        >
          <h3 class="text-xl font-bold text-gray-900">Create New Marketer</h3>
          <button
            @click="showCreateMarketerModal = false"
            class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
          >
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <form @submit.prevent="createMarketer" class="p-6">
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label
                  for="marketerFirstName"
                  class="block text-sm font-medium text-gray-700 mb-1"
                  >First Name</label
                >
                <input
                  id="marketerFirstName"
                  v-model="newMarketer.firstName"
                  type="text"
                  required
                  class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>
              <div>
                <label
                  for="marketerLastName"
                  class="block text-sm font-medium text-gray-700 mb-1"
                  >Last Name</label
                >
                <input
                  id="marketerLastName"
                  v-model="newMarketer.lastName"
                  type="text"
                  class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>
            </div>
            <div>
              <label
                for="marketerEmail"
                class="block text-sm font-medium text-gray-700 mb-1"
                >Email</label
              >
              <input
                id="marketerEmail"
                v-model="newMarketer.email"
                type="email"
                required
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                for="marketerPhone"
                class="block text-sm font-medium text-gray-700 mb-1"
                >Phone</label
              >
              <input
                id="marketerPhone"
                v-model="newMarketer.phone"
                type="tel"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                for="marketerTin"
                class="block text-sm font-medium text-gray-700 mb-1"
                >TIN</label
              >
              <input
                id="marketerTin"
                v-model="newMarketer.tinNumber"
                type="text"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                for="marketerAddress"
                class="block text-sm font-medium text-gray-700 mb-1"
                >Address</label
              >
              <input
                id="marketerAddress"
                v-model="newMarketer.address"
                type="text"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                for="marketerVrn"
                class="block text-sm font-medium text-gray-700 mb-1"
                >VRN</label
              >
              <input
                id="marketerVrn"
                v-model="newMarketer.vrn"
                type="text"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
          </div>

          <div
            v-if="createMarketerError"
            class="mt-4 text-red-600 text-sm font-medium bg-red-50 py-2 rounded-lg"
          >
            {{ createMarketerError }}
          </div>

          <div class="mt-6 flex justify-end gap-3">
            <button
              type="button"
              @click="showCreateMarketerModal = false"
              class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="creatingMarketer"
              class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-60 flex items-center gap-2"
            >
              <i
                v-if="creatingMarketer"
                class="ti ti-loader-2 animate-spin"
              ></i>
              {{ creatingMarketer ? "Creating..." : "Create" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Create Customer Modal -->
    <div
      v-if="showCreateCustomerModal"
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        class="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
      >
        <div
          class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"
        >
          <h3 class="text-xl font-bold text-gray-900">Create New Customer</h3>
          <button
            @click="showCreateCustomerModal = false"
            class="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
          >
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <form @submit.prevent="createCustomer" class="p-6">
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label
                  for="firstName"
                  class="block text-sm font-medium text-gray-700 mb-1"
                  >First Name</label
                >
                <input
                  id="firstName"
                  v-model="newCustomer.firstName"
                  type="text"
                  required
                  class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>
              <div>
                <label
                  for="lastName"
                  class="block text-sm font-medium text-gray-700 mb-1"
                  >Last Name</label
                >
                <input
                  id="lastName"
                  v-model="newCustomer.lastName"
                  type="text"
                  required
                  class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>
            </div>
            <div>
              <label
                for="email"
                class="block text-sm font-medium text-gray-700 mb-1"
                >Email</label
              >
              <input
                id="email"
                v-model="newCustomer.email"
                type="email"
                required
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                for="phone"
                class="block text-sm font-medium text-gray-700 mb-1"
                >Phone</label
              >
              <input
                id="phone"
                v-model="newCustomer.phone"
                type="tel"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                for="tinNumber"
                class="block text-sm font-medium text-gray-700 mb-1"
                >TIN Number</label
              >
              <input
                id="tinNumber"
                v-model="newCustomer.tinNumber"
                type="text"
                class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
          </div>

          <div
            v-if="createCustomerError"
            class="mt-4 text-red-600 text-sm font-medium bg-red-50 py-2 rounded-lg"
          >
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
              <i
                v-if="creatingCustomer"
                class="ti ti-loader-2 animate-spin"
              ></i>
              {{ creatingCustomer ? "Creating..." : "Create" }}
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
    <div
      v-if="showPriceEditModal"
      class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
    >
      <div class="bg-white w-full max-w-md rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Edit Price</h2>
        <div v-if="priceEditItemIndex !== null" class="space-y-4">
          <div>
            <p class="text-sm text-gray-600 mb-2">
              Product:
              <span class="font-medium">{{
                cart[priceEditItemIndex].product.name
              }}</span>
            </p>
            <p class="text-sm text-gray-600 mb-4">
              Original Price:
              <span class="font-medium">{{
                formatCurrency(cart[priceEditItemIndex].product.price)
              }}</span>
            </p>
          </div>
          <div>
            <label
              for="customPrice"
              class="block text-sm font-medium text-gray-700 mb-1"
            >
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
    <div
      v-if="showDiscountModal"
      class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
    >
      <div class="bg-white w-full max-w-md rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Apply Discount</h2>
        <div class="space-y-4">
          <!-- Discount Type Toggle -->
          <fieldset>
            <legend class="block text-sm font-medium text-gray-700 mb-2">
              Discount Type
            </legend>
            <div class="flex gap-2">
              <button
                @click="discountType = 'percentage'"
                :class="[
                  'flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                  discountType === 'percentage'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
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
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
                ]"
              >
                Fixed Amount
              </button>
            </div>
          </fieldset>

          <!-- Discount Value Input -->
          <div>
            <label
              for="discountValue"
              class="block text-sm font-medium text-gray-700 mb-1"
            >
              {{ discountType === "percentage" ? "Percentage (%)" : "Amount" }}
              <span class="text-red-500">*</span>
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
              :placeholder="
                discountType === 'percentage'
                  ? 'Enter percentage (0-100)'
                  : 'Enter amount'
              "
            />
          </div>

          <!-- Preview -->
          <div
            v-if="discountValue && Number(discountValue) > 0"
            class="bg-blue-50 border border-blue-200 rounded-md p-3"
          >
            <p class="text-sm text-blue-900 font-medium mb-1">Preview:</p>
            <div class="text-xs text-blue-800 space-y-1">
              <div class="flex justify-between">
                <span>Subtotal:</span>
                <span>{{ formatCurrency(subtotal) }}</span>
              </div>
              <div class="flex justify-between">
                <span>Discount:</span>
                <span
                  >-{{
                    formatCurrency(
                      discountType === "percentage"
                        ? (subtotal * Number(discountValue)) / 100
                        : Number(discountValue),
                    )
                  }}</span
                >
              </div>
              <div
                class="flex justify-between font-bold border-t border-blue-300 pt-1"
              >
                <span>Final Total:</span>
                <span>{{
                  formatCurrency(
                    Math.max(
                      0,
                      subtotal -
                        (discountType === "percentage"
                          ? (subtotal * Number(discountValue)) / 100
                          : Number(discountValue)),
                    ),
                  )
                }}</span>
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
    <div
      v-if="showSuccessModal"
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        class="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden text-center transform scale-100 transition-transform"
      >
        <div class="bg-green-500 p-6 flex justify-center">
          <div
            class="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-inner"
          >
            <i class="ti ti-check text-3xl text-green-500"></i>
          </div>
        </div>
        <div class="p-6">
          <h3 class="text-2xl font-black text-gray-900 mb-1">
            Payment Successful!
          </h3>
          <p class="text-gray-500 mb-6">Order #{{ completedOrderNumber }}</p>

          <div
            v-if="queuedOrder"
            class="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl p-3 mb-4"
          >
            Saved offline. This order will sync automatically when the
            connection is restored.
          </div>

          <div
            v-if="paymentMethod === PaymentMethod.CASH"
            class="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100"
          >
            <p class="text-sm text-gray-500 mb-1">Change to return</p>
            <p class="text-3xl font-bold text-green-600">
              {{ formatCurrency(changeDue) }}
            </p>
          </div>

          <div class="space-y-3">
            <button
              @click="printReceipt"
              class="w-full bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 py-3 rounded-xl font-bold transition-colors flex justify-center items-center gap-2"
            >
              <i class="ti ti-printer text-lg"></i> Print Receipt
            </button>
            <button
              @click="startNewOrder"
              class="w-full bg-primary-600 text-white hover:bg-primary-700 py-3 rounded-xl font-bold shadow-sm transition-colors"
            >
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

    <ToastContainer />
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import ToastContainer from "@/components/ToastContainer.vue";
import { productsService } from "@/services/products";
import type { Product, Category, ProductImage } from "@/types/product";
import ProductLightbox from "@/components/ProductLightbox.vue";
import { ordersService, type Order } from "@/services/orders";
import { usersService } from "@/services/users";
import { marketerService } from "@/services/marketers";
import { useToast } from "@/composables/useToast";
import { useBarcodeScanner } from "@/composables/useBarcodeScanner";
import { useCurrency } from "@/composables/useCurrency";
import { paymentService, PaymentMethod } from "@/services/payment";
import { useBusinessSettingsStore } from "@/stores/businessSettings";
import { useAuthStore } from "@/stores/auth";
import { printReceipt as printOrderReceipt } from "@/utils/receipt";

const toast = useToast();

// State
const products = ref<Product[]>([]);
const categories = ref<Category[]>([]);
const loading = ref(true);
const showProductLightbox = ref(false);
const lightboxImages = ref<ProductImage[]>([]);
const lightboxIndex = ref(0);
const searchQuery = ref("");
const categoryFilter = ref("");
const searchInput = ref<HTMLInputElement | null>(null);

// Cart State
type SaleQuantityType = "UNIT" | "BOX";

interface CartItem {
  product: Product;
  quantity: number;
  quantityType: SaleQuantityType;
  unitPrice: number;
  selectedBulkPrice?: { quantity: number; price: number };
  customPrice?: number;
}

const POS_CART_STORAGE_KEY = "pos_cart";
const POS_CART_EXPIRY_KEY = "pos_cart_expiry";
const POS_CART_EXPIRY_TIME = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// Load cart from localStorage
const loadPOSCart = (): CartItem[] => {
  try {
    const expiryTime = localStorage.getItem(POS_CART_EXPIRY_KEY);

    if (expiryTime && Date.now() > Number.parseInt(expiryTime)) {
      // Cart expired, clear it
      localStorage.removeItem(POS_CART_STORAGE_KEY);
      localStorage.removeItem(POS_CART_EXPIRY_KEY);
      return [];
    }

    const savedCart = localStorage.getItem(POS_CART_STORAGE_KEY);
    if (savedCart) {
      return JSON.parse(savedCart);
    }
  } catch (error) {
    console.error("Error loading POS cart from localStorage:", error);
  }
  return [];
};

// Save cart to localStorage
const savePOSCart = (cartData: CartItem[]) => {
  try {
    localStorage.setItem(POS_CART_STORAGE_KEY, JSON.stringify(cartData));

    // Set expiry time
    const expiryTime = Date.now() + POS_CART_EXPIRY_TIME;
    localStorage.setItem(POS_CART_EXPIRY_KEY, expiryTime.toString());
  } catch (error) {
    console.error("Error saving POS cart to localStorage:", error);
  }
};

const cart = ref<CartItem[]>(loadPOSCart());

// Checkout State
const showCheckoutModal = ref(false);
const showConfirmationDialog = ref(false);
const processing = ref(false);
const paymentMethod = ref<PaymentMethod>(PaymentMethod.CASH);
const amountTendered = ref<number | "">("");
const checkoutError = ref("");
const enabledPaymentMethods = ref<PaymentMethod[]>([]);
const bankDetails = ref<any>(undefined);

// Price Edit Modal State
const showPriceEditModal = ref(false);
const priceEditItemIndex = ref<number | null>(null);
const customPriceInput = ref<number | "">("");

// Discount State
const showDiscountModal = ref(false);
const discountType = ref<"percentage" | "fixed">("percentage");
const discountValue = ref<number | "">("");
const appliedDiscount = ref<{
  type: "percentage" | "fixed";
  value: number;
} | null>(null);

// Customer State
const showCustomerSearchModal = ref(false);
const showCreateCustomerModal = ref(false);
const selectedCustomer = ref<any>(null);
const customerSearchQuery = ref("");
const searchedCustomers = ref<any[]>([]);
const searchingCustomers = ref(false);
const newCustomer = ref({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  tinNumber: "",
});
const creatingCustomer = ref(false);
const createCustomerError = ref("");
// Marketer assignment state
const showMarketerSearchModal = ref(false);
const showCreateMarketerModal = ref(false);
const selectedMarketer = ref<any>(null);
const marketerSearchQuery = ref("");
const searchedMarketers = ref<any[]>([]);
const searchingMarketers = ref(false);
const newMarketer = ref({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  tinNumber: "",
  address: "",
  vrn: "",
});
const creatingMarketer = ref(false);
const createMarketerError = ref("");

// Pagination State
const canAssignMarketer = computed(
  () => authStore.isAdmin || authStore.isCashier,
);
const currentPage = ref(1);
const itemsPerPage = ref(25);

// Success State
const showSuccessModal = ref(false);
const completedOrderNumber = ref("");
const completedOrder = ref<Order | null>(null);
const queuedOrder = ref(false);

// Barcode scanner integration
const { enable: enableScanner, disable: disableScanner } = useBarcodeScanner({
  minLength: 4,
  bufferTimeout: 30,
  onScan: (barcode) => {
    // Find product by barcode or SKU
    const match = products.value.find(
      (p) =>
        (p.barcode && p.barcode.toLowerCase() === barcode.toLowerCase()) ||
        p.sku.toLowerCase() === barcode.toLowerCase(),
    );

    if (match) {
      addToCart(match);
      searchQuery.value = ""; // Clear search after successful scan
    } else {
      // Show brief feedback for unknown barcode
      searchQuery.value = barcode;
      setTimeout(() => {
        searchQuery.value = "";
      }, 1500);
    }
  },
});

// Currency formatting
const { formatCurrency, currencySymbol } = useCurrency();

// Business settings
const settingsStore = useBusinessSettingsStore();

// Auth store for role-aware dashboard path
const authStore = useAuthStore();
const dashboardPath = computed(() => authStore.dashboardPath);

// Computed
const filteredProducts = computed(() => {
  let result = products.value;

  if (categoryFilter.value) {
    result = result.filter((p) => p.categoryId === categoryFilter.value);
  }

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)),
    );
  }

  return result;
});

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredProducts.value.slice(start, end);
});

const totalPages = computed(() => {
  return Math.ceil(filteredProducts.value.length / itemsPerPage.value);
});

const subtotal = computed(() => {
  return cart.value.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
});

const discountAmount = computed(() => {
  if (!appliedDiscount.value) return 0;

  if (appliedDiscount.value.type === "percentage") {
    return (subtotal.value * appliedDiscount.value.value) / 100;
  } else {
    return appliedDiscount.value.value;
  }
});

const total = computed(() =>
  Math.max(0, subtotal.value - discountAmount.value),
);

const changeDue = computed(() => {
  if (paymentMethod.value !== PaymentMethod.CASH || amountTendered.value === "")
    return 0;
  return Number(amountTendered.value) - total.value;
});

const canCompletePayment = computed(() => {
  if (paymentMethod.value === PaymentMethod.BANK_TRANSFER) return true;
  if (paymentMethod.value === PaymentMethod.CASH) {
    if (
      amountTendered.value === "" ||
      Number(amountTendered.value) < total.value
    )
      return false;
  }
  return true;
});

const cartStockValidationError = computed(() => validateCartStockConstraints());

const openProductLightbox = (product: Product) => {
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          {
            url: "/assets/placeholder.jpg",
            filename: "placeholder.jpg",
            mimeType: "image/jpeg",
            size: 0,
          },
        ];

  lightboxImages.value = images;
  lightboxIndex.value = 0;
  showProductLightbox.value = true;
};

const fetchData = async () => {
  try {
    loading.value = true;
    const [catsRes, prodsRes] = await Promise.all([
      productsService.getCategories(),
      productsService.getProducts({ limit: 100, isActive: true }),
    ]);
    categories.value = catsRes;
    products.value = prodsRes.data;
  } catch (error) {
    console.error("Failed to load POS data", error);
  } finally {
    loading.value = false;
    // Focus search input after loading
    setTimeout(() => searchInput.value?.focus(), 100);
  }
};

const handleBarcodeScan = () => {
  if (!searchQuery.value) return;

  // Exact barcode or SKU match
  const match = products.value.find(
    (p) =>
      (p.barcode &&
        p.barcode.toLowerCase() === searchQuery.value.toLowerCase()) ||
      p.sku.toLowerCase() === searchQuery.value.toLowerCase(),
  );

  if (match) {
    addToCart(match);
    searchQuery.value = ""; // clear after scan
  }
};

const getAvailableStockForType = (
  product: Product,
  quantityType: SaleQuantityType,
): number => {
  if (quantityType === "BOX") {
    return Math.max(product.boxStockQuantity ?? 0, 0);
  }

  return Math.max(product.unitStockQuantity ?? product.stockQuantity ?? 0, 0);
};

const resolveInitialQuantityType = (product: Product): SaleQuantityType => {
  const preferredType: SaleQuantityType = "BOX";

  if (!product.trackStock) {
    return preferredType;
  }

  if (getAvailableStockForType(product, preferredType) > 0) {
    return preferredType;
  }

  if (getAvailableStockForType(product, "UNIT") > 0) {
    return "UNIT";
  }

  return preferredType;
};

const getMaxAllowedQuantity = (
  product: Product,
  quantityType: SaleQuantityType,
): number => {
  if (!product.trackStock) {
    return Number.MAX_SAFE_INTEGER;
  }

  return getAvailableStockForType(product, quantityType);
};

const getCartItemStockError = (item: CartItem): string | null => {
  if (!item.product.trackStock) {
    return null;
  }

  const availableStock = getAvailableStockForType(
    item.product,
    item.quantityType,
  );
  const quantityLabel = item.quantityType === "BOX" ? "boxes" : "units";

  if (availableStock <= 0) {
    return `No ${quantityLabel} left for ${item.product.name}. Switch quantity type or remove this item.`;
  }

  if (item.quantity > availableStock) {
    return `${item.product.name} only has ${availableStock} ${quantityLabel} in stock.`;
  }

  return null;
};

const isCartItemStockInvalid = (item: CartItem): boolean => {
  return getCartItemStockError(item) !== null;
};

const getAvailableBulkPrices = (item: CartItem) => {
  const maxQuantity = getMaxAllowedQuantity(item.product, item.quantityType);
  return (item.product.bulkPrices ?? [])
    .filter((bp) => bp.quantity <= maxQuantity)
    .slice()
    .sort((a, b) => a.quantity - b.quantity);
};

const getHiddenBulkTierCount = (item: CartItem): number => {
  const totalTiers = item.product.bulkPrices?.length ?? 0;
  return Math.max(totalTiers - getAvailableBulkPrices(item).length, 0);
};

const applyCartItemPricing = (item: CartItem) => {
  if (
    typeof item.customPrice === "number" &&
    Number.isFinite(item.customPrice) &&
    item.customPrice > 0
  ) {
    item.unitPrice = item.customPrice;
    return;
  }

  const selectedTier = item.selectedBulkPrice;
  if (selectedTier && item.quantity >= selectedTier.quantity) {
    item.unitPrice = selectedTier.price;
    return;
  }

  // Use dual pricing based on quantityType
  if (item.quantityType === "BOX" && item.product.boxPrice != null) {
    item.unitPrice = item.product.boxPrice;
    return;
  }

  if (item.quantityType === "UNIT" && item.product.unitPrice != null) {
    item.unitPrice = item.product.unitPrice;
    return;
  }

  // Fallback to legacy single price
  item.unitPrice = item.product.price;
};

const syncCartItemState = (item: CartItem) => {
  const maxQuantity = getMaxAllowedQuantity(item.product, item.quantityType);

  if (item.product.trackStock && maxQuantity <= 0) {
    item.quantity = 1;
    item.selectedBulkPrice = undefined;
    applyCartItemPricing(item);
    return;
  }

  if (item.quantity > maxQuantity) {
    item.quantity = maxQuantity;
  }

  if (item.quantity <= 0 || Number.isNaN(item.quantity)) {
    item.quantity = 1;
  }

  if (item.selectedBulkPrice) {
    const tierStillAvailable = getAvailableBulkPrices(item).some(
      (bp) =>
        bp.quantity === item.selectedBulkPrice?.quantity &&
        bp.price === item.selectedBulkPrice?.price,
    );

    if (
      !tierStillAvailable ||
      item.quantity < item.selectedBulkPrice.quantity
    ) {
      item.selectedBulkPrice = undefined;
    }
  }

  applyCartItemPricing(item);
};

const validateCartStockConstraints = (): string | null => {
  for (const item of cart.value) {
    const availableStock = getAvailableStockForType(
      item.product,
      item.quantityType,
    );

    if (item.product.trackStock && item.quantity > availableStock) {
      return `${item.product.name} only has ${availableStock} ${item.quantityType === "BOX" ? "boxes" : "units"} in stock.`;
    }

    if (
      item.selectedBulkPrice &&
      item.product.trackStock &&
      item.selectedBulkPrice.quantity >
        getAvailableStockForType(item.product, item.quantityType)
    ) {
      return `Selected wholesale tier for ${item.product.name} exceeds available stock.`;
    }
  }

  return null;
};

const addToCart = (product: Product) => {
  const defaultQuantityType = resolveInitialQuantityType(product);

  if (
    product.trackStock &&
    getAvailableStockForType(product, defaultQuantityType) <= 0
  ) {
    return;
  }

  const existing = cart.value.find(
    (item) =>
      item.product.id === product.id &&
      item.quantityType === defaultQuantityType,
  );

  if (existing) {
    const maxQuantity = getMaxAllowedQuantity(
      existing.product,
      existing.quantityType,
    );
    if (existing.quantity < maxQuantity) {
      existing.quantity++;
      syncCartItemState(existing);
    }
  } else {
    // Resolve price based on quantityType
    let resolvedPrice = product.price;
    if (defaultQuantityType === "BOX" && product.boxPrice != null) {
      resolvedPrice = product.boxPrice;
    } else if (defaultQuantityType === "UNIT" && product.unitPrice != null) {
      resolvedPrice = product.unitPrice;
    }

    const newItem: CartItem = {
      product,
      quantity: 1,
      quantityType: defaultQuantityType,
      unitPrice: resolvedPrice,
    };
    syncCartItemState(newItem);
    cart.value.push(newItem);
  }

  // Refocus search for barcode scanner continuity (desktop only)
  // On mobile/tablet, this causes unwanted focus/highlighting
  if (globalThis.matchMedia("(min-width: 1024px)").matches) {
    searchInput.value?.focus();
  }
};

const updateQuantity = (index: number, delta: number) => {
  const item = cart.value[index];
  const maxQuantity = getMaxAllowedQuantity(item.product, item.quantityType);
  const newQ = item.quantity + delta;

  if (newQ > maxQuantity) {
    item.quantity = maxQuantity;
    syncCartItemState(item);
    return;
  }

  if (newQ > 0) {
    item.quantity = newQ;
    syncCartItemState(item);
  } else if (newQ === 0) {
    removeFromCart(index);
  }
};

const updateCartItemPrice = (index: number) => {
  const item = cart.value[index];
  syncCartItemState(item);
};

const validateQuantity = (index: number) => {
  syncCartItemState(cart.value[index]);
};

const removeFromCart = (index: number) => {
  cart.value.splice(index, 1);
};

// Price Edit Functions
const openPriceEditModal = (index: number) => {
  priceEditItemIndex.value = index;
  const item = cart.value[index];
  customPriceInput.value = item.customPrice || item.unitPrice;
  showPriceEditModal.value = true;
};

const saveCustomPrice = () => {
  if (
    priceEditItemIndex.value === null ||
    customPriceInput.value === "" ||
    Number(customPriceInput.value) <= 0
  )
    return;

  const item = cart.value[priceEditItemIndex.value];
  item.customPrice = Number(customPriceInput.value);
  item.unitPrice = Number(customPriceInput.value);

  showPriceEditModal.value = false;
  priceEditItemIndex.value = null;
  customPriceInput.value = "";
};

// Discount Functions
const openDiscountModal = () => {
  if (appliedDiscount.value) {
    discountType.value = appliedDiscount.value.type;
    discountValue.value = appliedDiscount.value.value;
  }
  showDiscountModal.value = true;
};

const applyDiscount = () => {
  if (discountValue.value === "" || Number(discountValue.value) <= 0) return;

  const value = Number(discountValue.value);

  // Validate percentage
  if (discountType.value === "percentage" && value > 100) {
    alert("Percentage discount cannot exceed 100%");
    return;
  }

  // Validate fixed amount
  if (discountType.value === "fixed" && value >= subtotal.value) {
    alert("Fixed discount cannot be greater than or equal to subtotal");
    return;
  }

  appliedDiscount.value = {
    type: discountType.value,
    value: value,
  };

  showDiscountModal.value = false;
};

const removeDiscount = () => {
  appliedDiscount.value = null;
  discountValue.value = "";
  showDiscountModal.value = false;
};

const clearCart = () => {
  if (cart.value.length === 0) return;
  if (confirm("Are you sure you want to clear the cart?")) {
    cart.value = [];
    appliedDiscount.value = null;
    localStorage.removeItem(POS_CART_STORAGE_KEY);
    localStorage.removeItem(POS_CART_EXPIRY_KEY);
  }
};

const openCheckoutModal = () => {
  if (cart.value.length === 0) return;
  paymentMethod.value = enabledPaymentMethods.value.includes(PaymentMethod.CASH)
    ? PaymentMethod.CASH
    : enabledPaymentMethods.value[0];
  // Auto-fill amount tendered with total for cash payments
  amountTendered.value =
    paymentMethod.value === PaymentMethod.CASH ? total.value : "";
  checkoutError.value = "";
  showCheckoutModal.value = true;
  // Disable scanner during checkout
  disableScanner();
};

const scrollToCart = () => {
  const cartElement = document.querySelector(String.raw`.lg\:w-96`);
  if (cartElement) {
    cartElement.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

const setAmountTendered = (amt: number) => {
  amountTendered.value = amt;
};

const addAmountTendered = (amt: number) => {
  const current =
    amountTendered.value === "" ? 0 : Number(amountTendered.value);
  amountTendered.value = current + amt;
};

const confirmTransaction = () => {
  showConfirmationDialog.value = true;
};

const cancelTransaction = () => {
  showConfirmationDialog.value = false;
};

// Customer methods
const searchCustomers = async () => {
  if (!customerSearchQuery.value.trim()) {
    searchedCustomers.value = [];
    return;
  }

  searchingCustomers.value = true;
  try {
    const result = await usersService.searchShoppers({
      query: customerSearchQuery.value,
      limit: 20,
    });
    searchedCustomers.value = result.data;
  } catch (error) {
    console.error("Failed to search customers:", error);
    searchedCustomers.value = [];
  } finally {
    searchingCustomers.value = false;
  }
};

const selectCustomer = (customer: any) => {
  selectedCustomer.value = customer;
  showCustomerSearchModal.value = false;
  customerSearchQuery.value = "";
  searchedCustomers.value = [];
};

const searchMarketers = async () => {
  if (!marketerSearchQuery.value.trim()) {
    searchedMarketers.value = [];
    return;
  }

  searchingMarketers.value = true;
  try {
    const result = await usersService.searchUsers({
      q: marketerSearchQuery.value,
      role: "MARKETER",
      limit: 20,
    });

    searchedMarketers.value = result.filter((user: any) => {
      const isApproved = user.marketerStatus
        ? user.marketerStatus === "APPROVED"
        : true;
      return user.role === "MARKETER" && user.isActive && isApproved;
    });
  } catch (error) {
    console.error("Failed to search marketers:", error);
    searchedMarketers.value = [];
  } finally {
    searchingMarketers.value = false;
  }
};

const selectMarketer = (marketer: any) => {
  selectedMarketer.value = marketer;
  showMarketerSearchModal.value = false;
  marketerSearchQuery.value = "";
  searchedMarketers.value = [];
};

const createMarketer = async () => {
  creatingMarketer.value = true;
  createMarketerError.value = "";

  try {
    await marketerService.registerMarketer({
      firstName: newMarketer.value.firstName,
      lastName: newMarketer.value.lastName || undefined,
      email: newMarketer.value.email,
      phone: newMarketer.value.phone || undefined,
      tinNumber: newMarketer.value.tinNumber || undefined,
      address: newMarketer.value.address || undefined,
      vrn: newMarketer.value.vrn || undefined,
    });

    const result = await usersService.searchUsers({
      q: newMarketer.value.email,
      role: "MARKETER",
      limit: 5,
    });

    const createdMarketer = result.find(
      (user: any) =>
        user.role === "MARKETER" &&
        user.email?.toLowerCase() === newMarketer.value.email.toLowerCase(),
    );

    if (createdMarketer) {
      selectedMarketer.value = createdMarketer;
    }

    showCreateMarketerModal.value = false;
    showMarketerSearchModal.value = false;
    marketerSearchQuery.value = "";
    searchedMarketers.value = [];
    toast.success("Marketer created and selected for this order.");
    newMarketer.value = {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      tinNumber: "",
      address: "",
      vrn: "",
    };
  } catch (error: any) {
    console.error("Failed to create marketer:", error);
    createMarketerError.value =
      error.response?.data?.message || "Failed to create marketer";
  } finally {
    creatingMarketer.value = false;
  }
};

const createCustomer = async () => {
  creatingCustomer.value = true;
  createCustomerError.value = "";

  try {
    const customer = await usersService.createShopperByAdmin(newCustomer.value);
    selectedCustomer.value = customer;
    showCreateCustomerModal.value = false;
    showCustomerSearchModal.value = false;
    // Reset form
    newCustomer.value = {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      tinNumber: "",
    };
  } catch (error: any) {
    console.error("Failed to create customer:", error);
    createCustomerError.value =
      error.response?.data?.message || "Failed to create customer";
  } finally {
    creatingCustomer.value = false;
  }
};

const processOrder = async () => {
  try {
    processing.value = true;
    checkoutError.value = "";
    showConfirmationDialog.value = false;

    const stockValidationError = validateCartStockConstraints();
    if (stockValidationError) {
      checkoutError.value = stockValidationError;
      return;
    }

    // Map cart items to API dto
    const orderItems = cart.value.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
      quantityType: item.quantityType,
      unitPrice: item.unitPrice,
    }));

    const payload = {
      items: orderItems,
      customerId: selectedCustomer.value?.id,
      marketerId: canAssignMarketer.value
        ? selectedMarketer.value?.id
        : undefined,
      customerEmail: selectedCustomer.value?.email,
      customerName: selectedCustomer.value
        ? `${selectedCustomer.value.firstName} ${selectedCustomer.value.lastName}`
        : undefined,
      customerFirstName: selectedCustomer.value?.firstName,
      customerLastName: selectedCustomer.value?.lastName,
      customerPhone: selectedCustomer.value?.phone,
      customerTin: selectedCustomer.value?.tinNumber,
      paymentMethod: paymentMethod.value,
      idempotencyKey: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    const result = await ordersService.createOrderWithOfflineFallback(payload);

    // Show success
    showCheckoutModal.value = false;
    queuedOrder.value = result.queued;
    if (result.order) {
      completedOrderNumber.value = result.order.id.slice(0, 8).toUpperCase();
      completedOrder.value = result.order;
    } else {
      completedOrderNumber.value = `OFFLINE-${Date.now().toString().slice(-6)}`;
      completedOrder.value = null;
    }
    showSuccessModal.value = true;
  } catch (error: any) {
    console.error("Failed to create order", error);
    checkoutError.value =
      error.response?.data?.message || "Transaction failed. Please try again.";
  } finally {
    processing.value = false;
  }
};

const startNewOrder = () => {
  cart.value = [];
  localStorage.removeItem(POS_CART_STORAGE_KEY);
  localStorage.removeItem(POS_CART_EXPIRY_KEY);
  showSuccessModal.value = false;
  amountTendered.value = "";
  completedOrder.value = null;
  queuedOrder.value = false;
  selectedCustomer.value = null;
  selectedMarketer.value = null;
  searchInput.value?.focus();
  // Re-enable scanner for new order
  enableScanner();
  // Refresh products to get updated stock levels in background
  productsService.getProducts({ limit: 100, isActive: true }).then((res) => {
    products.value = res.data;
  });
};

const printReceipt = () => {
  if (!completedOrder.value) {
    return;
  }

  const discount = appliedDiscount.value
    ? {
        amount: discountAmount.value,
        label:
          appliedDiscount.value.type === "percentage"
            ? `${appliedDiscount.value.value}%`
            : "Fixed",
      }
    : undefined;

  const cashPayment =
    paymentMethod.value === PaymentMethod.CASH &&
    changeDue.value > 0 &&
    amountTendered.value !== ""
      ? {
          amountTendered: Number(amountTendered.value),
          changeDue: changeDue.value,
        }
      : undefined;

  printOrderReceipt({
    order: completedOrder.value,
    paymentMethodName: paymentService.getPaymentMethodName(
      completedOrder.value.paymentMethod as any,
    ),
    formatCurrency,
    bankDetails: bankDetails.value,
    printedAt: new Date().toLocaleString(),
    discount,
    cashPayment,
    businessName: settingsStore.businessName,
    businessAddress: settingsStore.businessAddress,
    businessLogo: settingsStore.businessLogoUrl,
    receiptFooter: settingsStore.receiptFooter,
    receiptPaperSize: settingsStore.receiptPaperSize,
  });
};

// Auto-fill amount tendered when payment method changes
watch(paymentMethod, (newMethod) => {
  if (newMethod === PaymentMethod.CASH && showCheckoutModal.value) {
    amountTendered.value = total.value;
  }
});

// Save cart to localStorage whenever it changes
watch(
  cart,
  (newCart) => {
    savePOSCart(newCart);
  },
  { deep: true },
);

// Reset pagination when filters change
watch([searchQuery, categoryFilter], () => {
  currentPage.value = 1;
});

// Focus trap logic for amounts
watch(showCheckoutModal, (newVal) => {
  if (newVal && paymentMethod.value === PaymentMethod.CASH) {
    // wait for DOM to render the input
    setTimeout(() => {
      document.querySelector<HTMLInputElement>('input[type="number"]')?.focus();
    }, 100);
  }
});

onMounted(async () => {
  await fetchData();
  // Load enabled payment methods
  try {
    enabledPaymentMethods.value =
      await paymentService.getEnabledPaymentMethods();
    bankDetails.value = await paymentService.getBankDetails();
  } catch (error) {
    console.error("Failed to load payment methods:", error);
    // Fallback to cash only
    enabledPaymentMethods.value = [PaymentMethod.CASH];
  }

  // Check for preselected customer from sessionStorage
  const preselectedCustomer = sessionStorage.getItem("posSelectedCustomer");
  if (preselectedCustomer) {
    try {
      selectedCustomer.value = JSON.parse(preselectedCustomer);
      sessionStorage.removeItem("posSelectedCustomer"); // Clean up
    } catch (error) {
      console.error("Failed to parse preselected customer:", error);
    }
  }
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
