<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import PWAUpdatePrompt from '@/components/PWAUpdatePrompt.vue'
import FullPageLoader from '@/components/FullPageLoader.vue'
import { useFullPageLoader } from '@/composables/useFullPageLoader'
import { useBusinessSettingsStore } from '@/stores/businessSettings'

const { isLoading, loadingMessage } = useFullPageLoader()
const businessSettingsStore = useBusinessSettingsStore()

// Load business settings on app mount for branding
onMounted(async () => {
  await businessSettingsStore.fetchBusinessSettings()
})
</script>

<template>
  <RouterView />
  <PWAUpdatePrompt />
  <FullPageLoader v-if="isLoading" :message="loadingMessage" />
</template>

<style>
/* Global styles are in main.css */
</style>
