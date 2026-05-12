<template>
  <div class="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow group">
    <!-- Product Image -->
    <router-link :to="`/store/product/${product.id}`" class="block">
      <div class="aspect-square bg-gray-100 relative overflow-hidden">
        <img
          :src="productImageSrc"
          :alt="product.name"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          @error="onImageError"
        >

        <!-- Out of stock overlay -->
        <div
          v-if="product.trackStock && product.stockQuantity <= 0"
          class="absolute inset-0 bg-white/80 flex items-center justify-center backdrop-blur-[1px]"
        >
          <span class="bg-red-100 text-red-800 text-sm font-bold px-3 py-1 rounded-full">
            Out of Stock
          </span>
        </div>
      </div>
    </router-link>

    <!-- Product Info -->
    <div class="p-4">
      <!-- Category -->
      <div v-if="product.category" class="mb-1">
        <span class="text-xs text-gray-500">{{ product.category.name }}</span>
      </div>

      <!-- Name -->
      <router-link :to="`/store/product/${product.id}`">
        <h3 class="text-sm font-medium text-gray-900 mb-1 line-clamp-2 hover:text-primary-600 transition-colors">
          {{ product.name }}
        </h3>
      </router-link>

      <!-- Description -->
      <p class="text-xs text-gray-500 mb-3 line-clamp-2">
        {{ product.description || 'No description available' }}
      </p>

      <!-- Price & Action -->
      <div class="flex items-center justify-between">
        <div>
          <span class="text-lg font-bold text-gray-900">{{ formatCurrency(product.price) }}</span>
          <p v-if="product.trackStock && product.stockQuantity > 0" class="text-xs text-gray-500">
            {{ product.stockQuantity }} in stock
          </p>
        </div>

        <button
          @click="$emit('add-to-cart', product)"
          :disabled="product.trackStock && product.stockQuantity <= 0"
          class="text-primary-600 hover:text-primary-800 bg-primary-50 hover:bg-primary-100 p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Add to cart"
        >
          <i class="ti ti-shopping-cart-plus text-xl"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '@/services/products'
import { useCurrency } from '@/composables/useCurrency'
import { useBusinessSettingsStore } from '@/stores/businessSettings'
import { getProductPlaceholder, resolveAssetUrl } from '@/utils/placeholder'

const props = defineProps<{
  product: Product
}>()

defineEmits<{
  'add-to-cart': [product: Product]
}>()

const { formatCurrency } = useCurrency()
const settingsStore = useBusinessSettingsStore()

const productFallbackImage = computed(() =>
  getProductPlaceholder(props.product.name, settingsStore.defaultProductPlaceholderUrl),
)

const productImageSrc = computed(() => {
  const source = props.product.images?.[0]?.thumbnailUrl || props.product.images?.[0]?.url
  return resolveAssetUrl(source) || productFallbackImage.value
})

const onImageError = (event: Event) => {
  const img = event.target as HTMLImageElement | null
  if (!img) {
    return
  }

  if (img.src !== productFallbackImage.value) {
    img.src = productFallbackImage.value
  }
}
</script>
