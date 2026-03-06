<script setup lang="ts">
import { onMounted, ref, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'
import PWAUpdatePrompt from '@/components/PWAUpdatePrompt.vue'
import AppUpdateNotification from '@/components/AppUpdateNotification.vue'
import FullPageLoader from '@/components/FullPageLoader.vue'
import OfflineModeIndicator from '@/components/OfflineModeIndicator.vue'
import { useFullPageLoader } from '@/composables/useFullPageLoader'
import { useVersionCheck } from '@/composables/useVersionCheck'
import { useSyncManager } from '@/composables/useSyncManager'
import { useBusinessSettingsStore } from '@/stores/businessSettings'
import { useAuthStore } from '@/stores/auth'

const { isLoading, loadingMessage } = useFullPageLoader()
const businessSettingsStore = useBusinessSettingsStore()
const authStore = useAuthStore()
const { startPeriodicSync, stopPeriodicSync } = useSyncManager()

// Version checking
const { updateAvailable, serverVersion, clientVersion } = useVersionCheck()
const showUpdateNotification = ref(false)
const allowDismissUpdate = ref(true)

// Watch for version updates - only show for authenticated users
const checkForUpdates = () => {
  if (updateAvailable.value && authStore.isAuthenticated) {
    showUpdateNotification.value = true
    
    // After 10 minutes, make it non-dismissible
    setTimeout(() => {
      allowDismissUpdate.value = false
    }, 10 * 60 * 1000)
  }
}

// Load business settings on app mount for branding
onMounted(() => {
  businessSettingsStore.fetchSettings()
  
  // Check for updates when authenticated
  if (authStore.isAuthenticated) {
    checkForUpdates()
    // Start periodic sync for authenticated users
    startPeriodicSync()
  }
  
  // Set up update check interval
  const interval = setInterval(unwatchUpdate, 5000)
  return () => clearInterval(interval)
})

onUnmounted(() => {
  stopPeriodicSync()
})

// Watch for update availability
const unwatchUpdate = () => {
  if (updateAvailable.value && authStore.isAuthenticated) {
    checkForUpdates()
  }
}

const dismissUpdateNotification = () => {
  if (allowDismissUpdate.value) {
    showUpdateNotification.value = false
  }
}
</script>

<template>
  <OfflineModeIndicator />
  <RouterView />
  <PWAUpdatePrompt />
  <AppUpdateNotification
    :show-notification="showUpdateNotification"
    :server-version="serverVersion"
    :client-version="clientVersion"
    :allow-dismiss="allowDismissUpdate"
    @dismiss="dismissUpdateNotification"
  />
  <FullPageLoader v-if="isLoading" :message="loadingMessage" />
</template>

<style>
/* Global styles are in main.css */
</style>
