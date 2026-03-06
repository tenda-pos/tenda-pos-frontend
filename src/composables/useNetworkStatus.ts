import { ref, computed, onMounted, onUnmounted } from "vue";

const isOnline = ref(navigator.onLine);
const wasOffline = ref(false);

export function useNetworkStatus() {
  const handleOnline = () => {
    wasOffline.value = !isOnline.value;
    isOnline.value = true;
  };

  const handleOffline = () => {
    isOnline.value = false;
  };

  onMounted(() => {
    globalThis.addEventListener("online", handleOnline);
    globalThis.addEventListener("offline", handleOffline);
  });

  onUnmounted(() => {
    globalThis.removeEventListener("online", handleOnline);
    globalThis.removeEventListener("offline", handleOffline);
  });

  return {
    isOnline: computed(() => isOnline.value),
    isOffline: computed(() => !isOnline.value),
    wasOffline: computed(() => wasOffline.value),
    resetWasOffline: () => {
      wasOffline.value = false;
    },
  };
}
