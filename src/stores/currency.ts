import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { currencyService, type Currency, type CurrencySettings, SUPPORTED_CURRENCIES } from '@/services/currency'

export const useCurrencyStore = defineStore('currency', () => {
  // State
  const settings = ref<CurrencySettings>({ activeCurrency: 'USD' })
  const activeCurrency = ref<Currency | null>(null)
  const supportedCurrencies = ref<Currency[]>(SUPPORTED_CURRENCIES)
  const loading = ref(false)

  // Computed
  const currencySymbol = computed(() => {
    return activeCurrency.value?.symbol || '$'
  })

  const currencyCode = computed(() => {
    return activeCurrency.value?.code || 'USD'
  })

  // Actions
  const loadSettings = async () => {
    try {
      loading.value = true
      settings.value = await currencyService.getSettings()
      activeCurrency.value = await currencyService.getActiveCurrency()
      supportedCurrencies.value = await currencyService.getSupportedCurrencies()
    } catch (error) {
      console.error('Failed to load currency settings:', error)
      // Set defaults
      settings.value = { activeCurrency: 'USD' }
      activeCurrency.value = SUPPORTED_CURRENCIES.find(c => c.code === 'USD') || null
      supportedCurrencies.value = SUPPORTED_CURRENCIES
    } finally {
      loading.value = false
    }
  }

  const updateCurrency = async (currencyCode: string) => {
    try {
      await currencyService.updateSettings({ activeCurrency: currencyCode })
    } catch (error) {
      console.error('Failed to update currency:', error)
      throw error
    }
  }

  const formatCurrency = (amount: number): string => {
    if (!activeCurrency.value) {
      return `$${amount.toFixed(2)}`
    }

    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: activeCurrency.value.code,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)
    } catch (error) {
      // Fallback to simple formatting
      return `${activeCurrency.value.symbol}${amount.toFixed(2)}`
    }
  }

  // Subscribe to currency changes
  const subscribeToChanges = () => {
    currencyService.subscribe(async (newSettings) => {
      settings.value = newSettings
      activeCurrency.value = await currencyService.getActiveCurrency()
    })
  }

  // Initialize
  const init = async () => {
    await loadSettings()
    subscribeToChanges()
  }

  return {
    // State
    settings: computed(() => settings.value),
    activeCurrency: computed(() => activeCurrency.value),
    supportedCurrencies: computed(() => supportedCurrencies.value),
    loading: computed(() => loading.value),
    
    // Computed
    currencySymbol,
    currencyCode,
    
    // Actions
    loadSettings,
    updateCurrency,
    formatCurrency,
    init,
  }
})
