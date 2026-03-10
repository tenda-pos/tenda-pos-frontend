import { ref, computed } from "vue";

export type NetworkState = "online" | "offline" | "unstable";

const networkState = ref<NetworkState>(navigator.onLine ? "online" : "offline");
const wasOffline = ref(false);
const lastOnlineTime = ref<Date>(new Date());
const connectionQuality = ref<"good" | "poor">("good");
let listenersInitialized = false;
let checkInterval: ReturnType<typeof setInterval> | null = null;

const handleOnline = () => {
  wasOffline.value = networkState.value === "offline";
  networkState.value = "online";
  lastOnlineTime.value = new Date();
  connectionQuality.value = "good";
};

const handleOffline = () => {
  networkState.value = "offline";
};

const checkConnectionQuality = async () => {
  if (!navigator.onLine) {
    networkState.value = "offline";
    return;
  }

  try {
    const start = performance.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    await fetch("/api/health", {
      method: "HEAD",
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);
    const latency = performance.now() - start;

    if (latency > 2000) {
      networkState.value = "unstable";
      connectionQuality.value = "poor";
    } else {
      networkState.value = "online";
      connectionQuality.value = "good";
      lastOnlineTime.value = new Date();
    }
  } catch {
    networkState.value = "unstable";
    connectionQuality.value = "poor";
  }
};

function initializeListeners() {
  if (listenersInitialized) return;

  globalThis.addEventListener("online", handleOnline);
  globalThis.addEventListener("offline", handleOffline);

  // Periodic connectivity check
  checkInterval = setInterval(() => {
    checkConnectionQuality();
  }, 30000);

  listenersInitialized = true;
}

function cleanupListeners() {
  if (!listenersInitialized) return;

  globalThis.removeEventListener("online", handleOnline);
  globalThis.removeEventListener("offline", handleOffline);

  if (checkInterval) {
    clearInterval(checkInterval);
    checkInterval = null;
  }

  listenersInitialized = false;
}

export function useNetworkStatus() {
  initializeListeners();

  const isOnline = computed(() => networkState.value === "online");
  const isOffline = computed(() => networkState.value === "offline");
  const isUnstable = computed(() => networkState.value === "unstable");

  const stateColor = computed(() => {
    switch (networkState.value) {
      case "online":
        return "green";
      case "unstable":
        return "yellow";
      case "offline":
        return "red";
      default:
        return "gray";
    }
  });

  const stateIcon = computed(() => {
    switch (networkState.value) {
      case "online":
        return "ti ti-wifi";
      case "unstable":
        return "ti ti-wifi-off";
      case "offline":
        return "ti ti-wifi-off";
      default:
        return "ti ti-wifi";
    }
  });

  const stateTooltip = computed(() => {
    switch (networkState.value) {
      case "online":
        return "Connection stable";
      case "unstable":
        return "Connection unstable - some features may be limited";
      case "offline":
        return "Offline mode - changes will sync when connection restored";
      default:
        return "Checking connection...";
    }
  });

  return {
    networkState: computed(() => networkState.value),
    isOnline,
    isOffline,
    isUnstable,
    stateColor,
    stateIcon,
    stateTooltip,
    lastOnlineTime: computed(() => lastOnlineTime.value),
    connectionQuality: computed(() => connectionQuality.value),
    wasOffline: computed(() => wasOffline.value),
    resetWasOffline: () => {
      wasOffline.value = false;
    },
    checkConnection: checkConnectionQuality,
    cleanup: cleanupListeners,
  };
}

export { cleanupListeners };
