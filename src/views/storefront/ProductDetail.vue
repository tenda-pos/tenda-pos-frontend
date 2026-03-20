<template>
  <StorefrontLayout>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <i class="ti ti-loader animate-spin text-4xl text-primary-500"></i>
      </div>

      <!-- Not Found -->
      <div v-else-if="!product" class="text-center py-20">
        <i class="ti ti-package-off text-6xl text-gray-300 mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">Product not found</h3>
        <router-link to="/store" class="text-primary-600 hover:text-primary-800 font-medium">
          Back to store
        </router-link>
      </div>

      <!-- Product Detail -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Product Images -->
        <div class="space-y-4">
          <div class="aspect-square bg-gray-100 rounded-xl overflow-hidden">
            <img
              :src="resolvedSelectedImage"
              :alt="product.name"
              class="w-full h-full object-cover"
              @error="onMainImageError"
            >
          </div>

          <!-- Thumbnail Gallery -->
          <div v-if="(product.images?.length || 0) > 1" class="flex gap-2 overflow-x-auto pb-2">
            <button
              v-for="(image, index) in product.images"
              :key="index"
              @click="selectedImage = resolveAssetUrl(image.url) || fallbackImage"
              class="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors"
              :class="selectedImage === (resolveAssetUrl(image.url) || fallbackImage) ? 'border-primary-500' : 'border-gray-200 hover:border-gray-300'"
            >
              <img :src="resolveAssetUrl(image.thumbnailUrl || image.url) || fallbackImage" :alt="`${product.name} ${index + 1}`" class="w-full h-full object-cover">
            </button>
          </div>
        </div>

        <!-- Product Info -->
        <div class="space-y-6">
          <!-- Breadcrumb -->
          <nav class="text-sm text-gray-500">
            <router-link to="/store" class="hover:text-primary-600">Store</router-link>
            <span class="mx-2">/</span>
            <span v-if="product.category">{{ product.category.name }}</span>
          </nav>

          <!-- Title & Category -->
          <div>
            <span v-if="product.category" class="text-sm text-primary-600 font-medium">
              {{ product.category.name }}
            </span>
            <h1 class="text-3xl font-bold text-gray-900 mt-1">{{ product.name }}</h1>
          </div>

          <!-- Price -->
          <div class="flex items-baseline gap-3">
            <span class="text-3xl font-bold text-gray-900">{{ formatCurrency(product.price) }}</span>
            <span v-if="product.trackStock && product.stockQuantity > 0" class="text-sm text-gray-500">
              {{ product.stockQuantity }} in stock
            </span>
            <span v-else-if="product.trackStock" class="text-sm text-red-600 font-medium">
              Out of stock
            </span>
          </div>

          <!-- Description -->
          <div class="prose prose-sm max-w-none">
            <p class="text-gray-600">{{ product.description || 'No description available.' }}</p>
          </div>

          <!-- SKU -->
          <div v-if="product.sku" class="text-sm text-gray-500">
            SKU: <span class="font-mono">{{ product.sku }}</span>
          </div>

          <!-- Quantity Selector -->
          <div class="flex items-center gap-4">
            <div class="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button
                @click="quantity = Math.max(1, quantity - 1)"
                class="px-4 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <i class="ti ti-minus"></i>
              </button>
              <input
                v-model.number="quantity"
                type="number"
                min="1"
                :max="product.trackStock ? product.stockQuantity : undefined"
                class="w-16 text-center py-2 border-x border-gray-300 focus:outline-none"
              >
              <button
                @click="quantity = product.trackStock ? Math.min(product.stockQuantity, quantity + 1) : quantity + 1"
                class="px-4 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <i class="ti ti-plus"></i>
              </button>
            </div>

            <button
              @click="handleAddToCart"
              :disabled="product.trackStock && product.stockQuantity <= 0"
              class="flex-1 bg-primary-600 text-white hover:bg-primary-700 px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <i class="ti ti-shopping-cart-plus"></i>
              Add to Cart
            </button>
          </div>

          <!-- Back to Store -->
          <router-link to="/store" class="inline-flex items-center text-gray-600 hover:text-primary-600 transition-colors">
            <i class="ti ti-arrow-left mr-2"></i>
            Continue Shopping
          </router-link>
        </div>
      </div>
    </div>
  </StorefrontLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { productsService, type Product } from '@/services/products'
import { useCartStore } from '@/stores/cart'
import { useCurrency } from '@/composables/useCurrency'
import { useToast } from '@/composables/useToast'
import { useBusinessSettingsStore } from '@/stores/businessSettings'
import { getProductPlaceholder, resolveAssetUrl } from '@/utils/placeholder'

const route = useRoute()
const cartStore = useCartStore()
const { formatCurrency } = useCurrency()
const toast = useToast()
const settingsStore = useBusinessSettingsStore()

const product = ref<Product | null>(null)
const loading = ref(true)
const quantity = ref(1)
const selectedImage = ref<string | null>(null)

const fallbackImage = computed(() =>
  getProductPlaceholder(product.value?.name, settingsStore.defaultProductPlaceholderUrl),
)

const resolvedSelectedImage = computed(() => {
  const source = selectedImage.value || product.value?.images?.[0]?.url
  return resolveAssetUrl(source) || fallbackImage.value
})

const onMainImageError = (event: Event) => {
  const img = event.target as HTMLImageElement | null
  if (!img) {
    return
  }

  if (img.src !== fallbackImage.value) {
    img.src = fallbackImage.value
  }
}

const fetchProduct = async () => {
  try {
    loading.value = true
    const id = route.params.id as string
    product.value = await productsService.getProduct(id)
    selectedImage.value = resolveAssetUrl(product.value?.images?.[0]?.url) || fallbackImage.value
  } catch (error) {
    console.error('Failed to fetch product:', error)
    toast.error('Failed to load product')
    product.value = null
  } finally {
    loading.value = false
  }
}

const handleAddToCart = async () => {
  if (!product.value) return

  try {
    await cartStore.addItem(product.value.id, quantity.value, product.value.price)
    toast.success(`Added ${quantity.value} to cart`)
    quantity.value = 1
  } catch (error) {
    console.error('Failed to add to cart:', error)
    toast.error('Failed to add to cart')
  }
}

onMounted(fetchProduct)
</script>
