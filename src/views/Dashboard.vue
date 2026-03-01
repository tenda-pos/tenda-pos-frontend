<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center">
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      <p class="mt-4 text-gray-600">Redirecting to your dashboard...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

onMounted(() => {
  // Redirect to role-specific dashboard
  if (authStore.isAdmin) {
    router.push('/admin/dashboard')
  } else if (authStore.isCashier) {
    router.push('/cashier/dashboard')
  } else if (authStore.isShopper) {
    router.push('/shopper/dashboard')
  } else {
    // Fallback if role is not recognized or missing
    authStore.logout()
  }
})
</script>
