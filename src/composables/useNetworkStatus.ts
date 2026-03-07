import { ref, computed } from "vue";

const isOnline = ref(navigator.onLine);
const wasOffline = ref(false);
let listenersInitialized = false;

const handleOnline = () => {
  wasOffline.value = !isOnline.value;
  isOnline.value = true;
};

const handleOffline = () => {
  isOnline.value = false;
};

function initializeListeners() {
  if (listenersInitialized) return;

  globalThis.addEventListener("online", handleOnline);
  globalThis.addEventListener("offline", handleOffline);
  listenersInitialized = true;
}

export function useNetworkStatus() {
  initializeListeners();

  return {
    isOnline: computed(() => isOnline.value),
    isOffline: computed(() => !isOnline.value),
    wasOffline: computed(() => wasOffline.value),
    resetWasOffline: () => {
      wasOffline.value = false;
    },
  };
}
