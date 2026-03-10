<template>
  <div
    class="network-status"
    :class="[`network-status--${stateColor}`]"
    :title="tooltip"
  >
    <i :class="[stateIcon, 'network-status__icon']"></i>
    <span v-if="showLabel" class="network-status__label">{{ stateLabel }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useNetworkStatus } from '@/composables/useNetworkStatus'

const props = defineProps<{
  showLabel?: boolean
}>()

const { networkState, stateColor, stateIcon, stateTooltip } = useNetworkStatus()

const stateLabel = computed(() => {
  switch (networkState.value) {
    case 'online': return 'Online'
    case 'unstable': return 'Unstable'
    case 'offline': return 'Offline'
    default: return 'Unknown'
  }
})

const tooltip = computed(() => stateTooltip.value)
</script>

<style scoped>
.network-status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.network-status--green {
  color: #059669;
  background-color: #d1fae5;
}

.network-status--yellow {
  color: #d97706;
  background-color: #fef3c7;
}

.network-status--red {
  color: #dc2626;
  background-color: #fee2e2;
}

.network-status--gray {
  color: #6b7280;
  background-color: #f3f4f6;
}

.network-status__icon {
  font-size: 1rem;
}

.network-status__label {
  font-weight: 500;
}
</style>
