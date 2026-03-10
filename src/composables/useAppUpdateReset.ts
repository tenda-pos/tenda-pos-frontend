import { ref } from 'vue'
import { LogoutReason } from '@/types/logout.types'
import { useAuthStore } from '@/stores/auth'

const UPDATE_RESET_IN_PROGRESS_KEY = 'tenda_pos_update_reset_in_progress'
const UPDATE_RESET_COMPLETED_AT_KEY = 'tenda_pos_update_reset_completed_at'
const UPDATE_RESET_COMPLETED_TTL_MS = 5 * 60 * 1000

const isApplyingUpdate = ref(false)

function setUpdateResetInProgress(value: boolean): void {
  if (value) {
    sessionStorage.setItem(UPDATE_RESET_IN_PROGRESS_KEY, 'true')
    return
  }

  sessionStorage.removeItem(UPDATE_RESET_IN_PROGRESS_KEY)
}

function markUpdateResetCompleted(): void {
  sessionStorage.setItem(
    UPDATE_RESET_COMPLETED_AT_KEY,
    Date.now().toString(),
  )
}

function wasUpdateResetRecentlyCompleted(): boolean {
  const completedAt = sessionStorage.getItem(UPDATE_RESET_COMPLETED_AT_KEY)

  if (!completedAt) {
    return false
  }

  const completedAtTimestamp = Number(completedAt)

  if (
    Number.isNaN(completedAtTimestamp) ||
    Date.now() - completedAtTimestamp > UPDATE_RESET_COMPLETED_TTL_MS
  ) {
    sessionStorage.removeItem(UPDATE_RESET_COMPLETED_AT_KEY)
    return false
  }

  return true
}

async function clearBrowserCaches(): Promise<void> {
  if (!('caches' in globalThis)) {
    return
  }

  const cacheNames = await caches.keys()
  await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)))
}

export function useAppUpdateReset() {
  const authStore = useAuthStore()

  const completeUpdateReset = async (
    activateServiceWorker?: ((reloadPage?: boolean) => Promise<void>) | null,
  ): Promise<void> => {
    if (isApplyingUpdate.value) {
      return
    }

    isApplyingUpdate.value = true

    try {
      setUpdateResetInProgress(true)

      await authStore.logout(LogoutReason.APP_UPDATE)
      await clearBrowserCaches()

      if (activateServiceWorker) {
        await activateServiceWorker(true)
      }
    } catch (error) {
      console.error('[AppUpdate] Failed to complete update reset cleanly:', error)
    } finally {
      markUpdateResetCompleted()
      setUpdateResetInProgress(true)

      const timestamp = Date.now()
      globalThis.location.replace(`/login?appUpdated=1&_t=${timestamp}`)
    }
  }

  return {
    isApplyingUpdate,
    completeUpdateReset,
  }
}

export function isUpdateResetInProgress(): boolean {
  return sessionStorage.getItem(UPDATE_RESET_IN_PROGRESS_KEY) === 'true'
}

export function clearUpdateResetState(): void {
  setUpdateResetInProgress(false)
}

export function shouldSuppressUpdatePrompt(): boolean {
  return isUpdateResetInProgress() || wasUpdateResetRecentlyCompleted()
}
