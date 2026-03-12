import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiService } from '@/services/api'

export enum ReceiptPaperSize {
  MM_58 = "58mm",
  MM_80 = "80mm",
  A4 = "A4",
  LETTER = "Letter",
}

export enum MarkupCalculationMode {
  COST_BASED = "cost_based",
  FLEXIBLE = "flexible",
  PRICE_BASED = "price_based",
}

export interface BusinessSettings {
  name: string;
  address?: string;
  logoUrl?: string | null;
  defaultProductPlaceholderUrl?: string | null;
  phone?: string;
  email?: string;
  taxId?: string;
  receiptFooter?: string;
  receiptPaperSize?: ReceiptPaperSize;
  markupCalculationMode?: MarkupCalculationMode;
  allowBulkProductImageUpdate?: boolean;
}

export interface AppSettings {
  business: BusinessSettings
  currency?: {
    code: string
    symbol: string
  }
}

const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  name: "Tenda POS",
  address: "",
  logoUrl: null,
  defaultProductPlaceholderUrl: null,
  phone: "",
  email: "",
  taxId: "",
  receiptFooter: "Thank you for your business!",
  receiptPaperSize: ReceiptPaperSize.MM_80,
  markupCalculationMode: MarkupCalculationMode.FLEXIBLE,
  allowBulkProductImageUpdate: false,
};

export const useBusinessSettingsStore = defineStore('businessSettings', () => {
  // State
  const settings = ref<AppSettings | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const businessName = computed(
    () => settings.value?.business?.name || DEFAULT_BUSINESS_SETTINGS.name,
  )
  const businessAddress = computed(() => settings.value?.business?.address || '')
  const businessLogoUrl = computed(() => settings.value?.business?.logoUrl || null)
  const defaultProductPlaceholderUrl = computed(
    () => settings.value?.business?.defaultProductPlaceholderUrl || null,
  );
  const businessPhone = computed(() => settings.value?.business?.phone || '')
  const businessEmail = computed(() => settings.value?.business?.email || '')
  const businessTaxId = computed(() => settings.value?.business?.taxId || '')
  const receiptFooter = computed(
    () => settings.value?.business?.receiptFooter || DEFAULT_BUSINESS_SETTINGS.receiptFooter,
  )
  const receiptPaperSize = computed(
    () =>
      settings.value?.business?.receiptPaperSize ||
      DEFAULT_BUSINESS_SETTINGS.receiptPaperSize,
  );

  const markupCalculationMode = computed(
    () =>
      settings.value?.business?.markupCalculationMode ||
      DEFAULT_BUSINESS_SETTINGS.markupCalculationMode,
  );
  const allowBulkProductImageUpdate = computed(
    () => settings.value?.business?.allowBulkProductImageUpdate ?? false,
  );

  const hasCustomBranding = computed(() => {
    return (
      settings.value?.business?.name !== DEFAULT_BUSINESS_SETTINGS.name ||
      !!settings.value?.business?.logoUrl
    )
  })

  // Actions
  async function fetchSettings() {
    isLoading.value = true
    error.value = null

    try {
      const response = await apiService.get<AppSettings>('/settings')
      if (response) {
        settings.value = response
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to fetch settings'
      // Don't throw - allow fallback to defaults
    } finally {
      isLoading.value = false
    }
  }

  async function fetchBusinessSettings() {
    isLoading.value = true
    error.value = null

    try {
      const response = await apiService.get<BusinessSettings>('/settings/business')
      if (response) {
        settings.value ??= { business: DEFAULT_BUSINESS_SETTINGS }
        settings.value.business = { ...DEFAULT_BUSINESS_SETTINGS, ...response }
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to fetch business settings'
    } finally {
      isLoading.value = false
    }
  }

  async function updateBusinessSettings(data: Partial<BusinessSettings>) {
    isLoading.value = true
    error.value = null

    try {
      const response = await apiService.post<BusinessSettings>('/settings/business', data)
      if (response) {
        settings.value ??= { business: DEFAULT_BUSINESS_SETTINGS }
        settings.value.business = { ...settings.value.business, ...response }
      }
      return response
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to update business settings'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Initialize with defaults (call fetchSettings to load from backend)
  function initializeWithDefaults() {
    settings.value = {
      business: { ...DEFAULT_BUSINESS_SETTINGS },
      currency: { code: 'USD', symbol: '$' },
    }
  }

  return {
    // State
    settings,
    isLoading,
    error,
    // Getters
    businessName,
    businessAddress,
    businessLogoUrl,
    defaultProductPlaceholderUrl,
    businessPhone,
    businessEmail,
    businessTaxId,
    receiptFooter,
    receiptPaperSize,
    markupCalculationMode,
    allowBulkProductImageUpdate,
    hasCustomBranding,
    // Actions
    fetchSettings,
    fetchBusinessSettings,
    updateBusinessSettings,
    initializeWithDefaults,
  };
})
