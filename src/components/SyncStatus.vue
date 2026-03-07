<template>
  <div
    class="sync-status"
    :class="{ 'sync-status--syncing': isSyncing }"
    :title="tooltipText"
    @click="handleManualSync"
  >
    <i
      :class="[
        syncIcon,
        'sync-status__icon',
        { 'sync-status__icon--spinning': isSyncing },
      ]"
    ></i>
    <span v-if="showLabel" class="sync-status__label">{{ statusLabel }}</span>
    <span v-if="showLastSync && lastSyncTime" class="sync-status__time">
      {{ formattedLastSync }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useSyncManager } from "@/composables/useSyncManager";

const props = defineProps<{
  showLabel?: boolean;
  showLastSync?: boolean;
}>();

const { isSyncing, lastSyncTime, syncError, syncAll } = useSyncManager();

const lastSyncStatus = computed(() => {
  if (syncError.value) return "error";
  if (lastSyncTime.value) return "success";
  return "unknown";
});

const MIN_SYNC_INTERVAL = 30000; // 30 seconds
const lastManualSync = ref<number>(0);

const canManualSync = computed(() => {
  if (isSyncing.value) return false;
  const timeSinceLastSync = Date.now() - lastManualSync.value;
  return timeSinceLastSync >= MIN_SYNC_INTERVAL;
});

const manualSync = async () => {
  if (!canManualSync.value) return;
  lastManualSync.value = Date.now();
  await syncAll({ force: true });
};

const syncIcon = computed(() => {
  if (isSyncing.value) return "ti ti-refresh";
  if (lastSyncStatus.value === "error") return "ti ti-alert-circle";
  if (lastSyncStatus.value === "success") return "ti ti-check";
  return "ti ti-refresh";
});

const statusLabel = computed(() => {
  if (isSyncing.value) return "Syncing...";
  if (lastSyncStatus.value === "error") return "Sync Failed";
  return "Synced";
});

const tooltipText = computed(() => {
  if (isSyncing.value) return "Sync in progress...";
  if (!canManualSync.value) return "Please wait before syncing again";
  if (lastSyncTime.value) {
    const minutes = Math.floor((Date.now() - lastSyncTime.value) / 60000);
    if (minutes < 1) return "Last synced just now";
    if (minutes === 1) return "Last synced 1 minute ago";
    return `Last synced ${minutes} minutes ago`;
  }
  return "Click to sync now";
});

const formattedLastSync = computed(() => {
  if (!lastSyncTime.value) return "";
  const minutes = Math.floor((Date.now() - lastSyncTime.value) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes === 1) return "1m ago";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return "1h ago";
  return `${hours}h ago`;
});

const handleManualSync = async () => {
  if (!canManualSync.value || isSyncing.value) return;
  await manualSync();
};
</script>

<style scoped>
.sync-status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  color: #6b7280;
  background-color: #f3f4f6;
}

.sync-status:hover {
  background-color: #e5e7eb;
}

.sync-status--syncing {
  color: #2563eb;
  background-color: #dbeafe;
  cursor: not-allowed;
}

.sync-status__icon {
  font-size: 1rem;
}

.sync-status__icon--spinning {
  animation: spin 1s linear infinite;
}

.sync-status__label {
  font-weight: 500;
}

.sync-status__time {
  font-size: 0.75rem;
  color: #9ca3af;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
