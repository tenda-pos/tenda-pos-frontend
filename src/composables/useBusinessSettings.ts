import { ref, computed } from 'vue'
import { settingsService, type BusinessSettings } from '@/services/settings'

const businessSettings = ref<BusinessSettings | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

export function useBusinessSettings() {
  const loadSettings = async () => {
    if (businessSettings.value) return // Already loaded
    
    try {
      loading.value = true
      error.value = null
      businessSettings.value = await settingsService.getBusinessSettings()
    } catch (err: any) {
      error.value = err?.message || 'Failed to load business settings'
      console.error('Failed to load business settings:', err)
      // Set defaults on error
      businessSettings.value = {
        name: 'Tenda POS',
        address: '',
        logoUrl: null,
        phone: '',
        email: '',
        taxId: '',
        receiptFooter: '',
        vatPercentage: 0,
      }
    } finally {
      loading.value = false
    }
  }

  const refreshSettings = async () => {
    businessSettings.value = null
    await loadSettings()
  }

  const businessName = computed(() => businessSettings.value?.name || 'Tenda POS')
  const businessLogo = computed(() => businessSettings.value?.logoUrl || null)
  const businessAddress = computed(() => businessSettings.value?.address || '')
  const businessPhone = computed(() => businessSettings.value?.phone || '')
  const businessEmail = computed(() => businessSettings.value?.email || '')
  const vatPercentage = computed(() => businessSettings.value?.vatPercentage || 0)

  return {
    businessSettings,
    loading,
    error,
    loadSettings,
    refreshSettings,
    businessName,
    businessLogo,
    businessAddress,
    businessPhone,
    businessEmail,
    vatPercentage,
  }
}
