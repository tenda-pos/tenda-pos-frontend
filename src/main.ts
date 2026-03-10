import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { clearUpdateResetState } from "./composables/useAppUpdateReset";
import { useAuthStore } from './stores/auth'
import { useCurrencyStore } from './stores/currency'
import { ordersService } from './services/orders'

const syncQueuedOrders = async (): Promise<void> => {
  if (!navigator.onLine) return

  try {
    await ordersService.syncQueuedOrders()
  } catch (error) {
    console.warn('Failed to sync queued offline orders', error)
  }
}

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

globalThis.addEventListener('online', () => {
  void syncQueuedOrders()
})

// Initialize stores before mounting app
const authStore = useAuthStore()
const currencyStore = useCurrencyStore()

const bootstrap = async (): Promise<void> => {
  const currentUrl = new URL(globalThis.location.href);

  if (currentUrl.searchParams.has("appUpdated")) {
    clearUpdateResetState();
    currentUrl.searchParams.delete("appUpdated");
    currentUrl.searchParams.delete("_t");
    globalThis.history.replaceState({}, "", currentUrl.toString());
  }

  try {
    // Initialize auth store
    await authStore.initialize()

    // Initialize currency store only if user is authenticated
    if (authStore.isAuthenticated) {
      currencyStore.init().catch((error) => {
        console.warn('Failed to initialize currency store:', error)
      })
    }
  } catch {
    // Even if auth initialization fails, mount the app
    // The setup page will handle the initial configuration
  }

  void syncQueuedOrders()
  app.mount('#app')
}

void bootstrap()
