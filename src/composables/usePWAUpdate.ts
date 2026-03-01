import { ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'

export function usePWAUpdate() {
  const showUpdatePrompt = ref(false)
  const updateAvailable = ref(false)

  const { needRefresh, updateServiceWorker } = useRegisterSW({
    immediate: true,
    onRegisteredSW(_swUrl: string, registration?: ServiceWorkerRegistration) {
      // Check for updates every hour
      if (registration) {
        setInterval(
          () => {
            registration.update()
          },
          60 * 60 * 1000,
        ) // 1 hour
      }
    },
    onNeedRefresh() {
      updateAvailable.value = true
      showUpdatePrompt.value = true
    },
  })

  const updateApp = async () => {
    await updateServiceWorker(true)
    showUpdatePrompt.value = false
    // Reload the page to apply updates
    globalThis.location.reload()
  }

  const dismissUpdate = () => {
    showUpdatePrompt.value = false
  }

  return {
    showUpdatePrompt,
    updateAvailable,
    needRefresh,
    updateApp,
    dismissUpdate,
  }
}
