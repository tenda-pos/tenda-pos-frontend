<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 gap-3">
          <!-- Logo & Store Name -->
          <router-link :to="logoTarget" class="flex items-center gap-2 min-w-0">
            <AppLogo :height="34" class="max-w-[120px] sm:max-w-[160px] object-contain" />
            <span class="hidden sm:inline text-xl font-bold text-gray-900 truncate">{{ storeName }}</span>
          </router-link>

          <!-- Search Bar (desktop only) -->
          <div class="hidden lg:flex flex-1 max-w-lg mx-8">
            <div class="relative w-full">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search products..."
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                @keyup.enter="handleSearch"
              >
              <i class="ti ti-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            </div>
          </div>

          <!-- Right Actions -->
          <div class="flex items-center gap-2 sm:gap-4 shrink-0">
            <!-- Cart Button -->
            <router-link to="/store/cart" class="hidden lg:inline-flex relative p-2 text-gray-600 hover:text-primary-600 transition-colors">
              <i class="ti ti-shopping-cart text-2xl"></i>
              <span
                v-if="cartItemCount > 0"
                class="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
              >
                {{ cartItemCount > 99 ? '99+' : cartItemCount }}
              </span>
            </router-link>

            <!-- Auth Button -->
            <template v-if="isAuthenticated">
              <router-link to="/shopper/dashboard" class="text-sm font-medium text-gray-600 hover:text-primary-600 whitespace-nowrap">
                Account
              </router-link>
            </template>
            <template v-else>
              <router-link to="/signup" class="hidden lg:inline-flex px-3 py-1.5 text-sm font-medium text-primary-600 border border-primary-500 rounded-lg hover:bg-primary-50 whitespace-nowrap">
                Sign Up
              </router-link>
              <router-link to="/login" class="px-3 py-1.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 whitespace-nowrap">
                Login
              </router-link>
            </template>
          </div>
        </div>
      </div>
    </header>

    <!-- Mobile + Tablet Search (below header) -->
    <section class="lg:hidden bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sticky top-16 z-30">
      <div class="max-w-7xl mx-auto">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search products..."
            class="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            @keyup.enter="handleSearch"
          >
          <i class="ti ti-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
        </div>
      </div>
    </section>

    <!-- Floating View Cart Button (Mobile/Tablet) -->
    <router-link
      to="/store/cart"
      class="lg:hidden fixed bottom-5 right-5 bg-primary-600 text-white h-14 w-14 rounded-full shadow-lg hover:bg-primary-700 transition-all z-[80] flex items-center justify-center"
      aria-label="View Cart"
      title="View Cart"
    >
      <i class="ti ti-shopping-cart text-lg"></i>
      <span
        v-if="cartItemCount > 0"
        class="absolute -top-1 -right-1 bg-white text-primary-700 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
      >
        {{ cartItemCount > 99 ? '99+' : cartItemCount }}
      </span>
    </router-link>

    <!-- Main Content -->
    <main class="flex-1">
      <slot></slot>
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <!-- Store Info -->
          <div class="col-span-1 md:col-span-2">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <i class="ti ti-building-store text-white"></i>
              </div>
              <span class="text-lg font-bold text-gray-900">{{ storeName }}</span>
            </div>
            <p class="text-sm text-gray-500 max-w-md">
              Quality products at great prices. Shop with confidence and enjoy fast, reliable service.
            </p>
          </div>

          <!-- Quick Links -->
          <div>
            <h4 class="text-sm font-semibold text-gray-900 mb-3">Quick Links</h4>
            <ul class="space-y-2">
              <li><router-link to="/store" class="text-sm text-gray-500 hover:text-primary-600">Shop</router-link></li>
              <li><router-link to="/store/cart" class="text-sm text-gray-500 hover:text-primary-600">Cart</router-link></li>
              <li><router-link to="/login" class="text-sm text-gray-500 hover:text-primary-600">Sign In</router-link></li>
            </ul>
          </div>

          <!-- Contact -->
          <div>
            <h4 class="text-sm font-semibold text-gray-900 mb-3">Contact</h4>
            <ul class="space-y-2 text-sm text-gray-500">
              <li class="flex items-center gap-2">
                <i class="ti ti-mail"></i>
                <span>{{ storeEmail }}</span>
              </li>
              <li class="flex items-center gap-2">
                <i class="ti ti-phone"></i>
                <span>{{ storePhone }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
          &copy; {{ new Date().getFullYear() }} {{ storeName }}. All rights reserved.
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import { useBusinessSettingsStore } from '@/stores/businessSettings'
import AppLogo from '@/components/AppLogo.vue'

const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()
const businessSettingsStore = useBusinessSettingsStore()

const searchQuery = ref('')

// Store settings (would come from settings in real app)
const storeName = computed(() => businessSettingsStore.businessName || 'Tenda Store')
const storeEmail = ref('support@tenda.store')
const storePhone = ref('+1 (555) 123-4567')

const isAuthenticated = computed(() => authStore.isAuthenticated)
const cartItemCount = computed(() => cartStore.itemCount)
const logoTarget = computed(() => (isAuthenticated.value ? '/dashboard' : '/store'))

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ name: 'storefront-home', query: { search: searchQuery.value.trim() } })
  }
}

onMounted(() => {
  cartStore.initializeCart()
})
</script>
