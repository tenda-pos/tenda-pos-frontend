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

  if (serverParsed.major !== clientParsed.major) {
    return serverParsed.major > clientParsed.major;
  }

  if (serverParsed.minor !== clientParsed.minor) {
    return serverParsed.minor > clientParsed.minor;
  }

  return serverParsed.patch > clientParsed.patch;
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
      updateAvailable.value = requiresForcedUpdate(
        serverVersion.value,
        clientVersion.value,
      );
    } catch (error) {
      console.error("Failed to check version:", error);
    }
  };

  const startPeriodicCheck = (intervalMinutes = 30) => {
    checkVersion();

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
