<template>
  <DashboardLayout>
    <template #header>
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Currency Settings</h1>
          <p class="mt-1 text-sm text-gray-600">
            Configure the currency used throughout the POS system
          </p>
        </div>
      </div>
    </template>

    <div class="max-w-2xl mx-auto">
      <div class="bg-white shadow rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <div class="space-y-6">
            <!-- Current Currency Display -->
            <div>
              <div class="block text-sm font-medium text-gray-700 mb-2">
                Current Currency
              </div>
              <div class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <span class="text-2xl">{{ currencySymbol }}</span>
                <div>
                  <p class="font-semibold text-gray-900">
                    {{ activeCurrency?.name }}
                  </p>
                  <p class="text-sm text-gray-500">{{ activeCurrency?.code }}</p>
                </div>
              </div>
            </div>

            <!-- Currency Selector -->
            <div>
              <label for="currency-select" class="block text-sm font-medium text-gray-700 mb-2">
                Select Currency
              </label>
              <select
                id="currency-select"
                v-model="selectedCurrency"
                class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                :disabled="loading || updating"
              >
                <option value="">Choose a currency...</option>
                <optgroup
                  v-for="region in groupedCurrencies"
                  :key="region.name"
                  :label="region.name"
                >
                  <option
                    v-for="currency in region.currencies"
                    :key="currency.code"
                    :value="currency.code"
                  >
                    {{ currency.symbol }} {{ currency.name }} ({{ currency.code }})
                  </option>
                </optgroup>
              </select>
              <p class="mt-2 text-sm text-gray-500">
                Select the currency to be used for all pricing and transactions
              </p>
            </div>

            <!-- Preview Section -->
            <div v-if="selectedCurrency && selectedCurrency !== settings.activeCurrency">
              <h3 class="text-sm font-medium text-gray-700 mb-3">Preview</h3>
              <div class="space-y-2 p-4 bg-blue-50 rounded-lg">
                <div class="flex justify-between">
                  <span class="text-gray-700">Sample Product Price:</span>
                  <span class="font-semibold">{{ formatPrice(99.99, selectedCurrency) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-700">Order Total:</span>
                  <span class="font-semibold">{{ formatPrice(1234.56, selectedCurrency) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-700">Daily Sales:</span>
                  <span class="font-semibold">{{ formatPrice(9876.54, selectedCurrency) }}</span>
                </div>
              </div>
            </div>

            <!-- Save Button -->
            <div class="pt-4">
              <button
                @click="saveCurrency"
                :disabled="!selectedCurrency || selectedCurrency === settings.activeCurrency || updating"
                class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i v-if="updating" class="ti ti-loader animate-spin mr-2"></i>
                {{ updating ? 'Updating...' : 'Update Currency' }}
              </button>
            </div>

            <!-- Success Message -->
            <div
              v-if="showSuccess"
              class="rounded-md bg-green-50 p-4"
            >
              <div class="flex">
                <i class="ti ti-check text-green-400"></i>
                <div class="ml-3">
                  <h3 class="text-sm font-medium text-green-800">
                    Currency Updated
                  </h3>
                  <div class="mt-2 text-sm text-green-700">
                    The currency has been successfully updated. All prices will now display in the new currency.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Information Card -->
      <div class="mt-6 bg-blue-50 border-l-4 border-blue-400 p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <i class="ti ti-info-circle text-blue-400"></i>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-blue-800">
              About Currency Settings
            </h3>
            <div class="mt-2 text-sm text-blue-700">
              <p class="mb-2">
                • The selected currency will be used throughout the POS system
              </p>
              <p class="mb-2">
                • Product prices remain unchanged - only the display format is affected
              </p>
              <p>
                • Currency formatting follows international standards for each currency
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { currencyService, type Currency, type CurrencySettings } from '@/services/currency'

const settings = ref<CurrencySettings>({ activeCurrency: 'USD' })
const activeCurrency = ref<Currency | null>(null)
const supportedCurrencies = ref<Currency[]>([])
const loading = ref(true)
const updating = ref(false)
const showSuccess = ref(false)
const selectedCurrency = ref('')

const currencySymbol = computed(() => {
  return activeCurrency.value?.symbol || '$'
})

// Group currencies by region for better organization
const groupedCurrencies = computed(() => {
  const groups = [
    {
      name: 'Major Currencies',
      currencies: supportedCurrencies.value.filter(c => 
        ['USD', 'EUR', 'GBP', 'JPY'].includes(c.code)
      )
    },
    {
      name: 'Americas',
      currencies: supportedCurrencies.value.filter(c => 
        ['CAD', 'BRL', 'MXN'].includes(c.code)
      )
    },
    {
      name: 'Europe',
      currencies: supportedCurrencies.value.filter(c => 
        ['CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'RUB'].includes(c.code)
      )
    },
    {
      name: 'Asia & Middle East',
      currencies: supportedCurrencies.value.filter(c => 
        ['CNY', 'INR', 'THB', 'VND', 'IDR', 'MYR', 'PHP', 'SGD', 'HKD', 'KRW', 'ILS', 'SAR', 'AED'].includes(c.code)
      )
    },
    {
      name: 'Africa',
      currencies: supportedCurrencies.value.filter(c => 
        ['NGN', 'KES', 'TZS', 'UGX', 'GHS', 'EGP', 'MAD', 'ZAR'].includes(c.code)
      )
    },
    {
      name: 'Oceania',
      currencies: supportedCurrencies.value.filter(c => 
        ['AUD', 'NZD'].includes(c.code)
      )
    }
  ].filter(group => group.currencies.length > 0)

  return groups
})

const formatPrice = (amount: number, currencyCode: string): string => {
  const currency = supportedCurrencies.value.find(c => c.code === currencyCode)
  if (!currency) return `$${amount.toFixed(2)}`

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch (error) {
    console.warn('Currency formatting failed, using fallback:', error)
    return `${currency.symbol}${amount.toFixed(2)}`
  }
}

const loadSettings = async () => {
  try {
    loading.value = true
    settings.value = await currencyService.getSettings()
    activeCurrency.value = await currencyService.getActiveCurrency()
    supportedCurrencies.value = await currencyService.getSupportedCurrencies()
    selectedCurrency.value = settings.value.activeCurrency
  } catch (error) {
    console.error('Failed to load currency settings:', error)
  } finally {
    loading.value = false
  }
}

const saveCurrency = async () => {
  if (!selectedCurrency.value || selectedCurrency.value === settings.value.activeCurrency) {
    return
  }

  try {
    updating.value = true
    await currencyService.updateSettings({ activeCurrency: selectedCurrency.value })
    settings.value.activeCurrency = selectedCurrency.value
    activeCurrency.value = await currencyService.getActiveCurrency()
    
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
    }, 3000)
  } catch (error) {
    console.error('Failed to update currency:', error)
    alert('Failed to update currency. Please try again.')
  } finally {
    updating.value = false
  }
}

onMounted(() => {
  loadSettings()
})
</script>
