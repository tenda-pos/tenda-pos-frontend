<template>
  <StorefrontLayout>
    <!-- Hero Section -->
    <section class="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h1 class="text-4xl md:text-5xl font-bold mb-4">Welcome to Our Store</h1>
          <p class="text-lg md:text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Discover quality products at great prices. Shop with confidence and enjoy fast, reliable service.
          </p>
          <router-link
            to="/store"
            class="inline-flex items-center bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
          >
            <i class="ti ti-shopping-bag mr-2"></i>
            Start Shopping
          </router-link>
        </div>
      </div>
    </section>

    <!-- Main Content -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Filters Bar -->
      <div class="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div class="flex items-center gap-4 w-full md:w-auto">
          <!-- Category Filter -->
          <select
            v-model="categoryFilter"
            @change="onCriteriaChange"
            class="block w-full md:w-auto pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            <option value="">All Categories</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>

          <!-- Sort -->
          <select
            v-model="sortBy"
            @change="onCriteriaChange"
            class="block w-full md:w-auto pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            <option value="name">Name</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div class="text-sm text-gray-500">
          {{ totalProducts }} product{{ totalProducts !== 1 ? 's' : '' }}
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <i class="ti ti-loader animate-spin text-4xl text-primary-500"></i>
      </div>

      <!-- Empty State -->
      <div v-else-if="products.length === 0" class="text-center py-20">
        <i class="ti ti-package text-6xl text-gray-300 mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No products found</h3>
        <p class="text-gray-500 mb-4">Try adjusting your search or filter criteria.</p>
        <button
          @click="resetFilters"
          class="text-primary-600 hover:text-primary-800 font-medium"
        >
          Clear filters
        </button>
      </div>

      <!-- Products Grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <ProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
          @add-to-cart="handleAddToCart"
        />
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="mt-8 flex justify-center">
        <nav class="inline-flex rounded-md shadow-sm -space-x-px">
          <button
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="relative inline-flex items-center px-3 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
          >
            <i class="ti ti-chevron-left"></i>
          </button>
          <button
            v-for="page in displayedPages"
            :key="page"
            @click="changePage(page)"
            class="relative inline-flex items-center px-4 py-2 border text-sm font-medium"
            :class="currentPage === page ? 'z-10 bg-primary-50 border-primary-500 text-primary-600' : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'"
          >
            {{ page }}
          </button>
          <button
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="relative inline-flex items-center px-3 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
          >
            <i class="ti ti-chevron-right"></i>
          </button>
        </nav>
      </div>
    </section>
  </StorefrontLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import ProductCard from '@/components/storefront/ProductCard.vue'
import { productsService, type Product, type Category } from '@/services/products'
import { useCartStore } from '@/stores/cart'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const cartStore = useCartStore()
const toast = useToast()

// State
const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const loading = ref(true)

// Pagination
const currentPage = ref(1)
const limit = ref(25)
const totalPages = ref(1)
const totalProducts = ref(0)

// Filters
const categoryFilter = ref('')
const sortBy = ref('name')
const searchQuery = ref('')

// Computed
const displayedPages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

// Methods
const fetchCategories = async () => {
  try {
    categories.value = await productsService.getCategories()
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

const fetchProducts = async () => {
  try {
    loading.value = true
    const query: Record<string, unknown> = {
      page: currentPage.value,
      limit: limit.value
    }

    if (searchQuery.value) query.search = searchQuery.value
    if (categoryFilter.value) query.categoryId = categoryFilter.value

    // Handle sorting
    if (sortBy.value === 'price-asc') {
      query.sortBy = 'price'
      query.sortOrder = 'asc'
    } else if (sortBy.value === 'price-desc') {
      query.sortBy = 'price'
      query.sortOrder = 'desc'
    } else {
      query.sortBy = 'name'
      query.sortOrder = 'asc'
    }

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

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    fetchProducts()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const onCriteriaChange = () => {
  currentPage.value = 1
  fetchProducts()
}

const resetFilters = () => {
  categoryFilter.value = ''
  sortBy.value = 'name'
  searchQuery.value = ''
  currentPage.value = 1
  fetchProducts()
}

const handleAddToCart = async (product: Product) => {
  try {
    await cartStore.addItem(product.id, 1, product.price)
    toast.success('Added to cart')
  } catch (error) {
    console.error('Failed to add to cart:', error)
    toast.error('Failed to add to cart')
  }
}

// Watch for route query changes
watch(() => route.query.search, (newSearch) => {
  searchQuery.value = (newSearch as string) || ''
  currentPage.value = 1
  fetchProducts()
}, { immediate: true })

// Initialize
onMounted(async () => {
  await cartStore.initializeCart()
  await fetchCategories()
  await fetchProducts()
})
</script>
