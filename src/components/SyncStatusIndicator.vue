<template>
  <div class="flex items-center gap-2">
    <!-- Sync Status Icon -->
    <button
      @click="handleManualSync"
      :disabled="isSyncing || !canSync"
      class="relative p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      :title="tooltipText"
    >
      <i
        :class="[
          'text-lg',
          isSyncing ? 'ti ti-loader animate-spin text-blue-600' :
          syncError ? 'ti ti-alert-circle text-red-600' :
          'ti ti-cloud-check text-green-600'
        ]"
      ></i>
      
      <!-- Sync Progress Ring -->
      <svg
        v-if="isSyncing && syncProgress > 0"
        class="absolute inset-0 w-full h-full -rotate-90"
        viewBox="0 0 36 36"
      >
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="text-blue-200"
        />
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="text-blue-600"
          :stroke-dasharray="`${syncProgress} ${100 - syncProgress}`"
        />
      </svg>
    </button>

    <!-- Last Sync Time -->
    <div v-if="lastSyncTime" class="text-xs text-gray-500">
      {{ formattedLastSync }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSyncManager } from '@/composables/useSyncManager'

const { 
  isSyncing, 
  lastSyncTime, 
  syncError, 
  syncProgress,
  syncInterval,
  syncAll 
} = useSyncManager()

const canSync = computed(() => {
  if (!lastSyncTime.value) return true
  const timeSinceLastSync = Date.now() - lastSyncTime.value
  return timeSinceLastSync >= syncInterval.value
})

const tooltipText = computed(() => {
  if (isSyncing.value) {
    return `Syncing... ${Math.round(syncProgress.value)}%`
  }
  if (syncError.value) {
    return `Sync failed: ${syncError.value}`
  }
  if (!canSync.value && lastSyncTime.value) {
    const nextSyncIn = Math.ceil((syncInterval.value - (Date.now() - lastSyncTime.value)) / 60000)
    return `Next sync in ${nextSyncIn} minutes`
  }
  return 'Sync now'
})

const formattedLastSync = computed(() => {
  if (!lastSyncTime.value) return ''
  
  const diff = Date.now() - lastSyncTime.value
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
})

const handleManualSync = async () => {
  if (isSyncing.value || !canSync.value) return
  
  try {
    await syncAll({ force: true })
  } catch (error) {
    console.error('Manual sync failed:', error)
  }
}
</script>
