<template>
  <Transition name="slide-up">
    <div
      v-if="showNotification"
      class="fixed inset-0 z-[9999] bg-black bg-opacity-50 flex items-center justify-center p-4"
    >
      <div class="bg-white rounded-lg shadow-2xl max-w-md w-full p-6">
        <div class="flex items-start gap-4">
          <div class="flex-shrink-0">
            <div class="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
              <i class="ti ti-alert-triangle text-amber-600 text-2xl"></i>
            </div>
          </div>
          <div class="flex-1">
            <h3 class="text-lg font-semibold text-gray-900 mb-2">
              App Update Required
            </h3>
            <p class="text-sm text-gray-600 mb-4">
              A new version of the app is available (v{{ serverVersion }}). You're currently using v{{ clientVersion }}.
            </p>
            <p class="text-sm text-gray-600 mb-4">
              Please log out and refresh the app to get the latest updates and improvements.
            </p>
            <div class="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4">
              <p class="text-sm text-blue-800">
                <i class="ti ti-info-circle mr-1"></i>
                <strong>For PWA users:</strong> After logging out, close and reopen the app to ensure the update is applied.
              </p>
            </div>
            <div class="flex gap-3">
              <button
                @click="handleLogoutAndRefresh"
                class="flex-1 px-4 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                <i class="ti ti-logout mr-2"></i>
                Log Out & Refresh
              </button>
              <button
                v-if="allowDismiss"
                @click="dismiss"
                class="px-4 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

interface Props {
  showNotification: boolean
  serverVersion: string | null
  clientVersion: string
  allowDismiss?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  allowDismiss: true
})

const emit = defineEmits<{
  dismiss: []
}>()

const authStore = useAuthStore()
const router = useRouter()
const isLoggingOut = ref(false)

const handleLogoutAndRefresh = async () => {
  try {
    isLoggingOut.value = true
    
    // Log out the user
    await authStore.logout()
    
    // Clear any cached data
    if ('caches' in globalThis) {
      const cacheNames = await caches.keys()
      await Promise.all(cacheNames.map(name => caches.delete(name)))
    }
    
    // Unregister service workers
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations()
      await Promise.all(registrations.map(registration => registration.unregister()))
    }
    
    // Redirect to login and force reload
    await router.push('/login')
    
    // Force a hard reload to get the new version
    setTimeout(() => {
      globalThis.location.reload()
    }, 500)
  } catch (error) {
    console.error('Error during logout and refresh:', error)
    // Force reload anyway
    globalThis.location.reload()
  }
}

const dismiss = () => {
  emit('dismiss')
}

// Auto-show after 5 minutes if user hasn't dismissed
watch(() => props.showNotification, (newVal) => {
  if (newVal && props.allowDismiss) {
    setTimeout(() => {
      // Make it non-dismissible after 5 minutes
      if (props.showNotification) {
        emit('dismiss')
      }
    }, 5 * 60 * 1000)
  }
})
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
