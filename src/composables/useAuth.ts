import { useAuthStore } from '@/stores/auth'
import { computed } from 'vue'

export function useAuth() {
  const authStore = useAuthStore()

  // Reactive state
  const user = computed(() => authStore.user)
  const isAuthenticated = computed(() => authStore.isAuthenticated)
  const isAdmin = computed(() => authStore.isAdmin)
  const isCashier = computed(() => authStore.isCashier)
  const isShopper = computed(() => authStore.isShopper)
  const hasPin = computed(() => authStore.hasPin)
  const hasMfa = computed(() => authStore.hasMfa)
  const isLoading = computed(() => authStore.isLoading)
  const error = computed(() => authStore.error)

  // Actions
  const login = async (username: string, password: string) => {
    return authStore.login({ username, password, deviceFingerprint: 'web-device' })
  }

  const loginWithPin = async (username: string, pin: string) => {
    return authStore.loginWithPin({ username, pin, deviceFingerprint: 'web-device' })
  }

  const verifyMfa = async (token: string) => {
    return authStore.verifyMfa(token)
  }

  const logout = () => {
    return authStore.logout()
  }

  const clearError = () => {
    authStore.clearError()
  }

  return {
    // State
    user,
    isAuthenticated,
    isAdmin,
    isCashier,
    isShopper,
    hasPin,
    hasMfa,
    isLoading,
    error,

    // Actions
    login,
    loginWithPin,
    verifyMfa,
    logout,
    clearError,
  }
}
