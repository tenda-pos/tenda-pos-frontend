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

interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
}

const VERSION_PATTERN = /^(\d+)\.(\d+)\.(\d+)$/;

function parseVersion(version: string | null): ParsedVersion | null {
  if (!version) return null;
  const match = VERSION_PATTERN.exec(version.trim());
  if (!match) return null;

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

function requiresForcedUpdate(server: string | null, client: string): boolean {
  const serverParsed = parseVersion(server);
  const clientParsed = parseVersion(client);

  if (!serverParsed || !clientParsed) {
    return false;
  }

  // Force refresh only on breaking backend updates.
  return serverParsed.major > clientParsed.major;
}

export function useVersionCheck() {
  const updateAvailable = ref(false);
  const serverVersion = ref<string | null>(null);
  const clientVersion = ref(APP_VERSION);
  let checkInterval: ReturnType<typeof setInterval> | null = null;

  const checkVersion = async () => {
    try {
      if (import.meta.env.DEV) {
        updateAvailable.value = false;
        return false;
      }

      if (shouldSuppressUpdatePrompt()) {
        updateAvailable.value = false;
        return false;
      }

      const response = await apiService.get<VersionResponse>("/version");
      serverVersion.value = response.version;

      if (requiresForcedUpdate(serverVersion.value, clientVersion.value)) {
        updateAvailable.value = true;
        console.log(
          `Update required: Server version ${serverVersion.value}, client version ${clientVersion.value}`,
        );
        return true;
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
