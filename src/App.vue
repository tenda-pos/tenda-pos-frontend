<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'
import PWAUpdatePrompt from '@/components/PWAUpdatePrompt.vue'
import FullPageLoader from '@/components/FullPageLoader.vue'
import OfflineModeIndicator from '@/components/OfflineModeIndicator.vue'
import { useFullPageLoader } from '@/composables/useFullPageLoader'
import { useSyncManager } from '@/composables/useSyncManager'
import { useBusinessSettingsStore } from '@/stores/businessSettings'
import { useAuthStore } from '@/stores/auth'

const { isLoading, loadingMessage } = useFullPageLoader()
const businessSettingsStore = useBusinessSettingsStore()
const authStore = useAuthStore()
const { startPeriodicSync, stopPeriodicSync } = useSyncManager()

// Load business settings on app mount for branding
onMounted(() => {
  businessSettingsStore.fetchSettings()
  
  if (authStore.isAuthenticated) {
    startPeriodicSync()
  }
})

onUnmounted(() => {
  stopPeriodicSync()
})
</script>

<template>
  <OfflineModeIndicator :show-status-dot="false" :show-status-banner="true" />
  <RouterView />
  <PWAUpdatePrompt />
  <FullPageLoader v-if="isLoading" :message="loadingMessage" />
</template>

<style>
/* Global styles are in main.css */
</style>
