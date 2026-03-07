<template>
  <transition name="slide-down">
    <div
      v-if="showBanner && showStatusBanner"
      :class="[
        'fixed top-0 left-0 right-0 z-50 px-4 py-3 text-center text-sm font-medium shadow-lg',
        isOffline ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
      ]"
    >
      <div class="flex items-center justify-center gap-2">
        <i :class="isOffline ? 'ti ti-wifi-off' : 'ti ti-wifi'"></i>
        <span>{{ message }}</span>
        <button
          @click="dismissBanner"
          class="ml-4 p-1 hover:bg-white/20 rounded transition-colors"
        >
          <i class="ti ti-x text-sm"></i>
        </button>
      </div>
    </div>
  </transition>

  <!-- Network Status Dot -->
  <div v-if="showStatusDot" class="flex items-center gap-2" :title="statusTooltip">
    <div
      :class="[
        'w-2 h-2 rounded-full transition-all duration-300',
        isOffline ? 'bg-red-500' : 'bg-green-500',
        isOffline ? 'animate-pulse' : ''
      ]"
    ></div>
    <span class="text-xs text-gray-600">
      {{ isOffline ? 'Offline' : 'Online' }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useNetworkStatus } from '@/composables/useNetworkStatus'

interface Props {
  showStatusDot?: boolean
  showStatusBanner?: boolean
}

withDefaults(defineProps<Props>(), {
  showStatusDot: true,
  showStatusBanner: true,
})

const { isOnline, isOffline, wasOffline } = useNetworkStatus()

const showBanner = ref(false)
const message = ref('')
let dismissTimeout: number | null = null

const statusTooltip = computed(() => {
  if (isOffline.value) {
    return 'You are currently offline. Orders will be queued and synced when connection is restored.'
  }
  return 'Connected to server'
})

watch(isOnline, (online, wasOnlineValue) => {
  // Don't show banner on initial load
  if (wasOnlineValue === undefined) return

  if (online && wasOffline.value) {
    message.value = 'You are back online! Syncing data...'
    showBanner.value = true
    autoDismissBanner()
  } else if (!online) {
    message.value = 'You are offline. Working in offline mode.'
    showBanner.value = true
    autoDismissBanner()
  }
})

const autoDismissBanner = () => {
  if (dismissTimeout) {
    globalThis.clearTimeout(dismissTimeout)
  }
  
  dismissTimeout = globalThis.setTimeout(() => {
    showBanner.value = false
  }, 5000) as unknown as number
}

const dismissBanner = () => {
  showBanner.value = false
  if (dismissTimeout) {
    globalThis.clearTimeout(dismissTimeout)
    dismissTimeout = null
  }
}
</script>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
  transition: transform 0.3s ease-out, opacity 0.3s ease-out;
}

.slide-down-enter-from {
  transform: translateY(-100%);
  opacity: 0;
}

.slide-down-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}
</style>
