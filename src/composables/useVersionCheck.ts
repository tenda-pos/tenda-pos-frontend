import { ref, onMounted, onUnmounted } from "vue";
import { apiService } from "@/services/api";
import { APP_VERSION } from "@/constants/version";
import { shouldSuppressUpdatePrompt } from "@/composables/useAppUpdateReset";

interface VersionResponse {
  version: string;
  name: string;
  description: string;
  deployedAt: string;
  buildHash: string;
}

export function useVersionCheck() {
  const updateAvailable = ref(false);
  const serverVersion = ref<string | null>(null);
  const clientVersion = ref(APP_VERSION);
  let checkInterval: ReturnType<typeof setInterval> | null = null;

  const checkVersion = async (): Promise<void> => {
    try {
      if (import.meta.env.DEV) {
        updateAvailable.value = false;
        return;
      }

      if (shouldSuppressUpdatePrompt()) {
        updateAvailable.value = false;
        return;
      }

      const response = await apiService.get<VersionResponse>("/version");
      serverVersion.value = response.version;

      updateAvailable.value = false;
    } catch (error) {
      console.error("Failed to check version:", error);
    }
  };

  const startPeriodicCheck = (intervalMinutes = 30) => {
    // Check immediately
    checkVersion();

    // Then check periodically
    checkInterval = globalThis.setInterval(
      () => {
        checkVersion();
      },
      intervalMinutes * 60 * 1000,
    );
  };

  const stopPeriodicCheck = () => {
    if (checkInterval) {
      clearInterval(checkInterval);
      checkInterval = null;
    }
  };

  onMounted(() => {
    startPeriodicCheck();
  });

  onUnmounted(() => {
    stopPeriodicCheck();
  });

  return {
    updateAvailable,
    serverVersion,
    clientVersion,
    checkVersion,
    startPeriodicCheck,
    stopPeriodicCheck,
  };
}
