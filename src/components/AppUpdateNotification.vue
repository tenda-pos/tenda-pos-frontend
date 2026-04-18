<template>
  <Transition name="slide-up">
    <div
      v-if="showNotification"
      class="fixed inset-0 z-[9999] bg-black bg-opacity-50 flex items-center justify-center p-4"
    >
      <div class="bg-white rounded-lg shadow-2xl max-w-md w-full p-6">
        <div class="flex items-start gap-4">
          <div class="flex-shrink-0">
            <div
              class="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center"
            >
              <i class="ti ti-alert-triangle text-amber-600 text-2xl"></i>
            </div>
          </div>
          <div class="flex-1">
            <h3 class="text-lg font-semibold text-gray-900 mb-2">
              App Update Required
            </h3>
            <p class="text-sm text-gray-600 mb-4">
              A new version of the app is available (v{{ serverVersion }}).
              You're currently using v{{ clientVersion }}.
            </p>
            <p class="text-sm text-gray-600 mb-4">
              Please log out and refresh the app to get the latest updates and
              improvements.
            </p>
            <div class="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4">
              <p class="text-sm text-blue-800">
                <i class="ti ti-info-circle mr-1"></i>
                After logging out, close and reopen the app to ensure the update
                is applied.
              </p>
            </div>
            <div class="flex gap-3">
              <button
                @click="handleLogoutAndRefresh"
                class="flex-1 px-4 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                <i class="ti ti-logout mr-2"></i>
                Log Out & Refresh
              </button>
              <button
                v-if="allowDismiss"
                @click="dismiss"
                class="px-4 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";
import { LogoutReason } from "@/types/logout.types";

interface Props {
  showNotification: boolean;
  serverVersion: string | null;
  clientVersion: string;
  allowDismiss?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  allowDismiss: true,
});

const emit = defineEmits<{
  dismiss: [];
}>();

const authStore = useAuthStore();
const router = useRouter();
const isLoggingOut = ref(false);

const handleLogoutAndRefresh = async () => {
  try {
    isLoggingOut.value = true;

    console.log("[AppUpdate] Starting app update process...");

    // Step 1: Explicitly clear localStorage and sessionStorage
    console.log("[AppUpdate] Clearing all storage");
    localStorage.clear();
    sessionStorage.clear();

    // Step 2: Log out the user with APP_UPDATE reason
    console.log("[AppUpdate] Logging out user");
    await authStore.logout(LogoutReason.APP_UPDATE);

    // Step 3: Clear all service worker caches
    if ("caches" in globalThis) {
      console.log("[AppUpdate] Clearing service worker caches");
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
      console.log(
        "[AppUpdate] Service worker caches cleared:",
        cacheNames.length,
      );
    }

    // Step 4: Unregister all service workers
    if ("serviceWorker" in navigator) {
      console.log("[AppUpdate] Unregistering service workers");
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations.map((registration) => registration.unregister()),
      );
      console.log(
        "[AppUpdate] Service workers unregistered:",
        registrations.length,
      );
    }

    // Step 5: Force service worker to update immediately
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      console.log("[AppUpdate] Forcing service worker update");
      navigator.serviceWorker.controller.postMessage({ type: "SKIP_WAITING" });
    }

    // Step 6: Redirect to login
    await router.push("/login");

    // Step 7: Force hard reload with cache bypass
    console.log("[AppUpdate] Forcing hard reload with cache bypass");
    setTimeout(() => {
      // Use location.replace with cache-busting timestamp to force fresh load
      const timestamp = Date.now();
      globalThis.location.replace(`/login?_t=${timestamp}`);
    }, 300);
  } catch (error) {
    console.error("[AppUpdate] Error during update process:", error);
    // Force reload anyway to ensure user gets the new version
    const timestamp = Date.now();
    globalThis.location.replace(`/login?_t=${timestamp}`);
  }
};

const dismiss = () => {
  emit("dismiss");
};

// Auto-show after 5 minutes if user hasn't dismissed
watch(
  () => props.showNotification,
  (newVal) => {
    if (newVal && props.allowDismiss) {
      setTimeout(
        () => {
          // Make it non-dismissible after 5 minutes
          if (props.showNotification) {
            emit("dismiss");
          }
        },
        5 * 60 * 1000,
      );
    }
  },
);
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
