<script setup lang="ts">
import { computed } from 'vue'
import { useBusinessSettingsStore } from '@/stores/businessSettings'

/**
 * AppIcon component - displays the business app icon (square logo)
 * Use for favicons, app icons, small branding elements
 * Will use custom business logo if configured, otherwise defaults to Tenda POS icon
 */
const props = defineProps<{
  /**
   * Size of the icon in pixels (width and height)
   */
  size?: number
  /**
   * Alt text for accessibility
   */
  alt?: string
  /**
   * Force use of default icon even if custom logo is configured
   */
  useDefault?: boolean
}>()

const settingsStore = useBusinessSettingsStore()

const iconSrc = computed(() => {
  if (props.useDefault) {
    return '/assets/tenda-pos-app-icon.png'
  }
  return settingsStore.businessLogoUrl || '/assets/tenda-pos-app-icon.png'
})

const iconAlt = computed(() => {
  return props.alt || settingsStore.businessName || 'Tenda POS'
})
</script>

<template>
  <img
    :src="iconSrc"
    :alt="iconAlt"
    :style="{ width: `${size || 32}px`, height: `${size || 32}px` }"
    class="block"
  />
</template>
