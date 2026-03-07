<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16 gap-3">
          <!-- Logo -->
          <div class="flex items-center min-w-0">
            <AppLogo class="h-8" />
          </div>

          <!-- Search Bar (desktop only) -->
          <div class="hidden lg:flex flex-1 max-w-2xl mx-8">
            <div class="relative">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search products..."
                class="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                @input="debouncedSearch"
              />
              <svg
                class="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          <!-- Auth Buttons -->
          <div class="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              @click="navigateToSignup"
              class="hidden lg:inline-flex px-4 py-2 text-sm font-medium text-primary-600 bg-white border border-primary-600 rounded-lg hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 whitespace-nowrap"
            >
              Sign Up
            </button>
            <button
              @click="navigateToLogin"
              class="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 whitespace-nowrap"
            >
              Login
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Mobile + Tablet Search (below header) -->
    <section class="lg:hidden bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sticky top-16 z-10">
      <div class="max-w-7xl mx-auto">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search products..."
            class="w-full px-4 py-2.5 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            @input="debouncedSearch"
          />
          <svg
            class="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>
    </section>

    <!-- Main Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left: Products Grid (2/3 width) -->
        <div class="lg:col-span-2">
          <!-- Category Filter -->
          <div class="mb-4 flex gap-2 overflow-x-auto pb-2">
            <button
              @click="selectedCategory = null"
              :class="[
                'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap',
                selectedCategory === null
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100',
              ]"
            >
              All Products
            </button>
            <button
              v-for="category in categories"
              :key="category.id"
              @click="selectedCategory = category.id"
              :class="[
                'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap',
                selectedCategory === category.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100',
              ]"
            >
              {{ category.name }} ({{ category.productCount }})
            </button>
          </div>

          <!-- Products Grid -->
          <div v-if="loading" class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div v-for="i in 6" :key="i" class="bg-white rounded-lg p-4 animate-pulse">
              <div class="bg-gray-200 h-40 rounded-lg mb-3"></div>
              <div class="bg-gray-200 h-4 rounded mb-2"></div>
              <div class="bg-gray-200 h-4 rounded w-2/3"></div>
            </div>
          </div>

          <div v-else-if="products.length === 0" class="bg-white rounded-lg p-12 text-center">
            <svg
              class="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
            <p class="mt-2 text-gray-500">No products found</p>
          </div>

          <div v-else class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div
              v-for="product in products"
              :key="product.id"
              class="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              @click="addToCart(product)"
            >
              <div class="aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
                <img
                  v-if="product.images && product.images.length > 0"
                  :src="product.images[0].url"
                  :alt="product.name"
                  class="w-full h-full object-cover"
                />
                <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
                  <svg class="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>
              <div class="p-3">
                <h3 class="font-medium text-gray-900 truncate">{{ product.name }}</h3>
                <p class="text-sm text-gray-500 truncate">
                  {{ product.category?.name || 'Uncategorized' }}
                </p>
                <div class="mt-2 flex items-center justify-between">
                  <span class="text-lg font-bold text-primary-600">
                    {{ formatCurrency(product.price) }}
                  </span>
                  <span v-if="product.stockQuantity > 0" class="text-xs text-green-600">
                    {{ product.stockQuantity }} in stock
                  </span>
                  <span v-else class="text-xs text-red-600"> Out of stock </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div v-if="totalPages > 1" class="mt-6 flex justify-center gap-2">
            <button
              @click="currentPage--"
              :disabled="currentPage === 1"
              class="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <span class="px-4 py-2"> Page {{ currentPage }} of {{ totalPages }} </span>
            <button
              @click="currentPage++"
              :disabled="currentPage === totalPages"
              class="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>

        <!-- Right: Cart Sidebar (1/3 width) -->
        <div class="lg:col-span-1" ref="cartSectionRef">
          <div class="bg-white rounded-lg shadow-sm p-4 sticky top-20">
            <h2 class="text-lg font-semibold mb-4">Shopping Cart</h2>

            <div v-if="cartItems.length === 0" class="text-center py-8 text-gray-500">
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <p class="mt-2">Your cart is empty</p>
            </div>

            <div v-else>
              <!-- Cart Items -->
              <div class="space-y-3 max-h-96 overflow-y-auto mb-4">
                <div
                  v-for="item in cartItems"
                  :key="item.productId"
                  class="flex gap-3 p-2 border rounded-lg"
                >
                  <div class="flex-1">
                    <h4 class="font-medium text-sm">{{ item.productName }}</h4>
                    <p class="text-xs text-gray-500">{{ formatCurrency(item.unitPrice) }} each</p>
                  </div>
                  <div class="flex items-center gap-2">
                    <button
                      @click="updateQuantity(item.productId, item.quantity - 1)"
                      class="w-6 h-6 flex items-center justify-center border rounded hover:bg-gray-100"
                    >
                      -
                    </button>
                    <span class="w-8 text-center">{{ item.quantity }}</span>
                    <button
                      @click="updateQuantity(item.productId, item.quantity + 1)"
                      class="w-6 h-6 flex items-center justify-center border rounded hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                  <button
                    @click="removeFromCart(item.productId)"
                    class="text-red-600 hover:text-red-700"
                  >
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Cart Total -->
              <div class="border-t pt-4 space-y-2">
                <div class="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>{{ formatCurrency(cartTotal) }}</span>
                </div>
                <div class="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{{ formatCurrency(cartTotal) }}</span>
                </div>
              </div>

              <!-- Checkout Button -->
              <button
                @click="proceedToCheckout"
                class="w-full mt-4 px-4 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Proceed to Checkout
              </button>

              <button
                @click="clearCart"
                class="w-full mt-2 px-4 py-2 text-sm text-red-600 hover:text-red-700"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Checkout Modal -->
    <GuestCheckoutModal
      :is-open="showCheckoutModal"
      @close="showCheckoutModal = false"
      @success="handleCheckoutSuccess"
    />

    <!-- Floating View Cart Button (Mobile/Tablet) -->
    <button
      class="lg:hidden fixed bottom-5 right-5 bg-primary-600 text-white h-14 w-14 rounded-full shadow-lg hover:bg-primary-700 transition-all z-[80] flex items-center justify-center"
      aria-label="View Cart"
      title="View Cart"
      @click="scrollToCart"
    >
      <i class="ti ti-shopping-cart text-lg"></i>
      <span
        v-if="cartItems.length > 0"
        class="absolute -top-1 -right-1 bg-white text-primary-700 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
      >
        {{ cartItems.length > 99 ? '99+' : cartItems.length }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppLogo from '@/components/AppLogo.vue'
import GuestCheckoutModal from '@/components/storefront/GuestCheckoutModal.vue'
import { useStorefrontCart } from '@/composables/useStorefrontCart'
import apiService from '@/services/apiService'

const router = useRouter()

// State
const loading = ref(false)
const products = ref<any[]>([])
const categories = ref<any[]>([])
const searchQuery = ref('')
const selectedCategory = ref<string | null>(null)
const currentPage = ref(1)
const totalPages = ref(1)
const showCheckoutModal = ref(false)
const cartSectionRef = ref<HTMLElement | null>(null)

// Cart
const {
  cartItems,
  cartTotal,
  addToCart: addItemToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} = useStorefrontCart()

// Computed
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

// Methods
const fetchProducts = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      limit: 12,
      inStockOnly: true,
    }

    if (searchQuery.value) {
      params.search = searchQuery.value
    }

    if (selectedCategory.value) {
      params.categoryId = selectedCategory.value
    }

    const response = await apiService.get<{ products: any[]; totalPages: number }>(
      '/storefront/products',
      { params },
    )
    products.value = response.products
    totalPages.value = response.totalPages
  } catch (error) {
    console.error('Error fetching products:', error)
  } finally {
    loading.value = false
  }
}

const fetchCategories = async () => {
  try {
    const response = await apiService.get<any[]>('/storefront/categories')
    categories.value = response
  } catch (error) {
    console.error('Error fetching categories:', error)
  }
}

let searchTimeout: any = null
const debouncedSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    fetchProducts()
  }, 300)
}

const addToCart = (product: any) => {
  if (product.stockQuantity <= 0) {
    return
  }
  addItemToCart(product)
}

const proceedToCheckout = () => {
  showCheckoutModal.value = true
}

const handleCheckoutSuccess = (orderId: string) => {
  console.log('Order placed successfully:', orderId)
  showCheckoutModal.value = false
}

const navigateToLogin = () => {
  const returnUrl = router.currentRoute.value.fullPath
  router.push({ path: '/login', query: { redirect: returnUrl } })
}

const navigateToSignup = () => {
  const returnUrl = router.currentRoute.value.fullPath
  router.push({ path: '/register-shopper', query: { redirect: returnUrl } })
}

const scrollToCart = () => {
  cartSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Watchers
watch([selectedCategory, currentPage], () => {
  fetchProducts()
})

// Lifecycle
onMounted(() => {
  fetchProducts()
  fetchCategories()
})
</script>
