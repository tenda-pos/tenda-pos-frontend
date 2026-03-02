<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterView } from 'vue-router'
import PWAUpdatePrompt from '@/components/PWAUpdatePrompt.vue'
import AppUpdateNotification from '@/components/AppUpdateNotification.vue'
import FullPageLoader from '@/components/FullPageLoader.vue'
import { useFullPageLoader } from '@/composables/useFullPageLoader'
import { useVersionCheck } from '@/composables/useVersionCheck'
import { useBusinessSettingsStore } from '@/stores/businessSettings'
import { useAuthStore } from '@/stores/auth'

const { isLoading, loadingMessage } = useFullPageLoader()
const businessSettingsStore = useBusinessSettingsStore()
const authStore = useAuthStore()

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
  }
})

// Watch for update availability
const unwatchUpdate = () => {
  if (updateAvailable.value && authStore.isAuthenticated) {
    checkForUpdates()
  }
}

// Set up watcher
onMounted(() => {
  const interval = setInterval(unwatchUpdate, 5000)
  return () => clearInterval(interval)
})

const dismissUpdateNotification = () => {
  if (allowDismissUpdate.value) {
    showUpdateNotification.value = false
  }
}
</script>

<template>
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
