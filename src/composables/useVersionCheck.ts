import { ref, onMounted, onUnmounted } from "vue";
import { apiService } from "@/services/api";
import { APP_VERSION, BUILD_TIMESTAMP } from "@/constants/version";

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
  const serverDeployedAt = ref<string | null>(null);
  const clientBuildTime = ref(BUILD_TIMESTAMP);
  let checkInterval: ReturnType<typeof setInterval> | null = null;

  const checkVersion = async () => {
    try {
      const response = await apiService.get<VersionResponse>("/version");
      serverVersion.value = response.version;
      serverDeployedAt.value = response.deployedAt;

      // Compare deployment timestamps - if backend was deployed AFTER frontend build, update is available
      if (serverDeployedAt.value && clientBuildTime.value) {
        const serverTime = new Date(serverDeployedAt.value).getTime();
        const clientTime = new Date(clientBuildTime.value).getTime();

        // Grace period: 5 minutes to account for deployment timing differences
        const GRACE_PERIOD_MS = 5 * 60 * 1000; // 5 minutes
        const timeDiff = serverTime - clientTime;

        // Only show update if backend is significantly newer (beyond grace period)
        if (timeDiff > GRACE_PERIOD_MS) {
          updateAvailable.value = true;
          console.log(
            `Update available: Backend deployed at ${serverDeployedAt.value}, Frontend built at ${clientBuildTime.value}`,
          );
          return true;
        }
      }

      updateAvailable.value = false;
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
