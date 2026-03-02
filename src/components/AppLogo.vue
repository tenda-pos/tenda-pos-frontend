<script setup lang="ts">
import { computed } from 'vue'
import { useBusinessSettingsStore } from '@/stores/businessSettings'

/**
 * AppLogo component - displays the business logo
 * Use for full logo with text in headers, sidebars, login pages
 * Will use custom business logo if configured, otherwise defaults to Tenda POS logo
 */
const props = defineProps<{
  /**
   * Height of the logo in pixels
   * Width is auto-scaled to maintain aspect ratio
   */
  height?: number
  /**
   * Alt text for accessibility
   */
  alt?: string
  /**
   * Force use of default logo even if custom logo is configured
   */
  useDefault?: boolean
}>()

const settingsStore = useBusinessSettingsStore()

const logoSrc = computed(() => {
  if (props.useDefault) {
    return '/assets/tenda-pos-full-logo.png'
  }
  return settingsStore.businessLogoUrl || '/assets/tenda-pos-full-logo.png'
})

const logoAlt = computed(() => {
  return props.alt || settingsStore.businessName || 'Tenda POS'
})
</script>

<template>
  <img
    :src="logoSrc"
    :alt="logoAlt"
    :style="{ height: `${height || 70}px`, width: 'auto' }"
    class="block"
  />
</template>
