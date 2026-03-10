import { ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import {
  shouldSuppressUpdatePrompt,
  useAppUpdateReset,
} from "@/composables/useAppUpdateReset";

export function usePWAUpdate() {
  const showUpdatePrompt = ref(false)
  const updateAvailable = ref(false)
  const { isApplyingUpdate, completeUpdateReset } = useAppUpdateReset();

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
      if (shouldSuppressUpdatePrompt()) {
        showUpdatePrompt.value = false;
        updateAvailable.value = false;
        return;
      }

      updateAvailable.value = true
      showUpdatePrompt.value = true
    },
  })

  const updateApp = async () => {
    showUpdatePrompt.value = false;
    updateAvailable.value = false;
    await completeUpdateReset(updateServiceWorker);
  };

  const dismissUpdate = () => {
    showUpdatePrompt.value = false
  }

  return {
    showUpdatePrompt,
    updateAvailable,
    isApplyingUpdate,
    needRefresh,
    updateApp,
    dismissUpdate,
  };
}
