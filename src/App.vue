<script setup lang="ts">
import { RouterView } from 'vue-router'
import PWAUpdatePrompt from '@/components/PWAUpdatePrompt.vue'
import FullPageLoader from '@/components/FullPageLoader.vue'
import { useFullPageLoader } from '@/composables/useFullPageLoader'

const { isLoading, loadingMessage } = useFullPageLoader()
</script>

<template>
  <RouterView />
  <PWAUpdatePrompt />
  <FullPageLoader v-if="isLoading" :message="loadingMessage" />
</template>

<style>
/* Global styles are in main.css */
</style>
