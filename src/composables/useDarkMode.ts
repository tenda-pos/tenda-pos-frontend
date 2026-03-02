import { ref, watch, onMounted } from 'vue'

const isDark = ref(false)
const STORAGE_KEY = 'tenda-pos-dark-mode'

export function useDarkMode() {
  const toggle = () => {
    isDark.value = !isDark.value
    applyTheme()
    savePreference()
  }

  const setDarkMode = (value: boolean) => {
    isDark.value = value
    applyTheme()
    savePreference()
  }

  const applyTheme = () => {
    if (isDark.value) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const savePreference = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(isDark.value))
  }

  const loadPreference = () => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored !== null) {
      isDark.value = JSON.parse(stored)
    } else {
      // Default to system preference
      isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    applyTheme()
  }

  // Listen for system theme changes
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  const handleSystemThemeChange = (e: MediaQueryListEvent) => {
    const stored = localStorage.getItem(STORAGE_KEY)
    // Only apply system preference if user hasn't set a preference
    if (stored === null) {
      isDark.value = e.matches
      applyTheme()
    }
  }

  onMounted(() => {
    loadPreference()
    mediaQuery.addEventListener('change', handleSystemThemeChange)
  })

  return {
    isDark,
    toggle,
    setDarkMode,
  }
}
