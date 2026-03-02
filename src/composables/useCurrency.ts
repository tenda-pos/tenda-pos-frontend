import { computed, onMounted } from 'vue'
import { useCurrencyStore } from '@/stores/currency'
import {
  currencyService,
  type Currency,
  type CurrencySettings,
  SUPPORTED_CURRENCIES,
} from '@/services/currency'

export function useCurrency() {
  const currencyStore = useCurrencyStore()

  // Initialize the store if not already initialized
  onMounted(async () => {
    if (!currencyStore.activeCurrency && !currencyStore.loading) {
      await currencyStore.init()
    }
  })

  // Return store properties and methods
  return {
    settings: computed(() => currencyStore.settings),
    activeCurrency: computed(() => currencyStore.activeCurrency),
    supportedCurrencies: computed(() => currencyStore.supportedCurrencies),
    currencySymbol: computed(() => currencyStore.currencySymbol),
    currencyCode: computed(() => currencyStore.currencyCode),
    loading: computed(() => currencyStore.loading),
    updateCurrency: currencyStore.updateCurrency,
    formatCurrency: currencyStore.formatCurrency,
    refreshSettings: currencyStore.loadSettings,
  }
}
