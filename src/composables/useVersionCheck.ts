import { ref, onMounted, onUnmounted } from "vue";
import { apiService } from "@/services/api";
import { APP_VERSION } from "@/constants/version";

interface VersionResponse {
  version: string;
  name: string;
  description: string;
}

export function useVersionCheck() {
  const updateAvailable = ref(false);
  const serverVersion = ref<string | null>(null);
  const clientVersion = ref(APP_VERSION);
  let checkInterval: ReturnType<typeof setInterval> | null = null;

  const checkVersion = async () => {
    try {
      const response = await apiService.get<VersionResponse>("/version");
      serverVersion.value = response.version;

      // Compare versions - if server version is different from client, update is available
      if (serverVersion.value && serverVersion.value !== clientVersion.value) {
        updateAvailable.value = true;
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to check version:", error);
      return false;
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
