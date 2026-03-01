<template>
  <span>{{ currencySymbol }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCurrencyStore } from '@/stores/currency'

interface Props {
  code?: string // Optional specific currency code
}

const props = defineProps<Props>()

const currencyStore = useCurrencyStore()

// If a specific code is provided, find that currency, otherwise use the active one
const currencySymbol = computed(() => {
  if (props.code) {
    const currency = currencyStore.supportedCurrencies.find(c => c.code === props.code)
    return currency?.symbol || '$'
  }
  return currencyStore.currencySymbol
})
</script>
