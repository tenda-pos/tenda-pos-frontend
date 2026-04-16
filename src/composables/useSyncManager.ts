import { ref, computed, watch } from "vue";
import apiService from "@/services/api";
import { openDB, type IDBPDatabase } from "idb";
import { useNetworkStatus } from "./useNetworkStatus";

interface SyncMetadata {
  key: string;
  timestamp: number;
  status: "success" | "error" | "in_progress";
  error?: string;
}

interface SyncOptions {
  force?: boolean;
  onProgress?: (progress: number) => void;
}

const DB_NAME = "tendapos-offline";
const DB_VERSION = 3;

const isSyncing = ref(false);
const lastSyncTime = ref<number | null>(null);
const syncError = ref<string | null>(null);
const syncProgress = ref(0);

let db: IDBPDatabase | null = null;

export function resetDBConnection(): void {
  if (db) {
    db.close();
    db = null;
  }
}

const REQUIRED_STORES = ["products", "categories", "settings", "orders-queue", "sync-metadata"];

function createObjectStores(database: IDBPDatabase): void {
  if (!database.objectStoreNames.contains("products")) {
    const productsStore = database.createObjectStore("products", { keyPath: "id" });
    productsStore.createIndex("updatedAt", "updatedAt");
    productsStore.createIndex("syncedAt", "syncedAt");
  }

  if (!database.objectStoreNames.contains("categories")) {
    const categoriesStore = database.createObjectStore("categories", { keyPath: "id" });
    categoriesStore.createIndex("updatedAt", "updatedAt");
    categoriesStore.createIndex("syncedAt", "syncedAt");
  }

  if (!database.objectStoreNames.contains("settings")) {
    const settingsStore = database.createObjectStore("settings", { keyPath: "key" });
    settingsStore.createIndex("updatedAt", "updatedAt");
    settingsStore.createIndex("syncedAt", "syncedAt");
  }

  if (!database.objectStoreNames.contains("orders-queue")) {
    const ordersStore = database.createObjectStore("orders-queue", {
      keyPath: "id",
      autoIncrement: true,
    });
    ordersStore.createIndex("createdAt", "createdAt");
    ordersStore.createIndex("syncAttempts", "syncAttempts");
  }

  if (!database.objectStoreNames.contains("sync-metadata")) {
    database.createObjectStore("sync-metadata", { keyPath: "key" });
  }
}

function hasAllStores(database: IDBPDatabase): boolean {
  return REQUIRED_STORES.every((name) => database.objectStoreNames.contains(name));
}

async function getDB(): Promise<IDBPDatabase> {
  if (db) return db;

  db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(database: IDBPDatabase) {
      createObjectStores(database);
    },
  });

  if (!hasAllStores(db)) {
    // Stale database at the same version — force an upgrade by bumping the version
    db.close();
    db = await openDB(DB_NAME, DB_VERSION + 1, {
      upgrade(database: IDBPDatabase) {
        createObjectStores(database);
      },
    });
  }

  return db;
}

async function saveSyncMetadata(
  key: string,
  status: "success" | "error" | "in_progress",
  error?: string,
) {
  const database = await getDB();
  const metadata: SyncMetadata = {
    key,
    timestamp: Date.now(),
    status,
    error,
  };
  await database.put("sync-metadata", metadata);
}

async function getSyncMetadata(key: string): Promise<SyncMetadata | undefined> {
  const database = await getDB();
  return database.get("sync-metadata", key);
}

export function useSyncManager() {
  const { isOnline, wasOffline, resetWasOffline } = useNetworkStatus();

  // Periodic sync interval (default 5 minutes)
  const syncInterval = ref(
    Number(import.meta.env.VITE_SYNC_INTERVAL) || 300000,
  );
  let syncIntervalId: number | null = null;

  // Auto-sync on network reconnection
  watch(isOnline, (online) => {
    if (online && wasOffline.value && !isSyncing.value) {
      console.log("[Sync] Network reconnected, triggering auto-sync");
      syncAll({ force: true })
        .then(() => {
          console.log("[Sync] Auto-sync completed successfully");
          resetWasOffline();
        })
        .catch((err) => {
          console.error("[Sync] Auto-sync failed:", err);
        });
    }
  });

  // Start periodic background sync
  const startPeriodicSync = () => {
    if (syncIntervalId) return;

    syncIntervalId = globalThis.setInterval(() => {
      if (isOnline.value && !isSyncing.value) {
        console.log("[Sync] Running periodic background sync");
        syncAll().catch((err) => {
          console.error("[Sync] Periodic sync failed:", err);
        });
      }
    }, syncInterval.value) as unknown as number;
  };

  // Stop periodic background sync
  const stopPeriodicSync = () => {
    if (syncIntervalId) {
      globalThis.clearInterval(syncIntervalId);
      syncIntervalId = null;
    }
  };

  const syncProducts = async (options: SyncOptions = {}) => {
    try {
      await saveSyncMetadata("products", "in_progress");

      const response = await apiService.get<any>("/products", {
        params: { limit: 10000 },
      });

      const database = await getDB();
      const tx = database.transaction("products", "readwrite");
      const store = tx.objectStore("products");

      const products = Array.isArray(response.data) ? response.data : response;
      const syncedAt = Date.now();

      for (let i = 0; i < products.length; i++) {
        const serverProduct = products[i];
        const localProduct = await store.get(serverProduct.id);

        // Conflict resolution: Server wins if newer or no local version
        if (
          !localProduct?.updatedAt ||
          new Date(serverProduct.updatedAt) >= new Date(localProduct.updatedAt)
        ) {
          await store.put({
            ...serverProduct,
            syncedAt,
          });
        }

        options.onProgress?.(((i + 1) / products.length) * 100);
      }

      await tx.done;
      await saveSyncMetadata("products", "success");

      return products.length;
    } catch (error: any) {
      await saveSyncMetadata("products", "error", error.message);
      throw error;
    }
  };

  const syncCategories = async (options: SyncOptions = {}) => {
    try {
      await saveSyncMetadata("categories", "in_progress");

      const response = await apiService.get<any>("/categories");

      const database = await getDB();
      const tx = database.transaction("categories", "readwrite");
      const store = tx.objectStore("categories");

      const categories = Array.isArray(response) ? response : [response];
      const syncedAt = Date.now();

      for (let i = 0; i < categories.length; i++) {
        await store.put({
          ...categories[i],
          syncedAt,
        });

        options.onProgress?.(((i + 1) / categories.length) * 100);
      }

      await tx.done;
      await saveSyncMetadata("categories", "success");

      return categories.length;
    } catch (error: any) {
      await saveSyncMetadata("categories", "error", error.message);
      throw error;
    }
  };

  const syncSettings = async (options: SyncOptions = {}) => {
    try {
      await saveSyncMetadata("settings", "in_progress");

      const [businessSettings, currencySettings, paymentSettings] =
        await Promise.all([
          apiService.get<any>("/settings/business"),
          apiService.get<any>("/currency/settings"),
          apiService.get<any>("/payment/settings"),
        ]);

      const database = await getDB();
      const tx = database.transaction("settings", "readwrite");
      const store = tx.objectStore("settings");

      const syncedAt = Date.now();
      const settings = [
        {
          key: "business",
          data: businessSettings,
          syncedAt,
          updatedAt: Date.now(),
        },
        {
          key: "currency",
          data: currencySettings,
          syncedAt,
          updatedAt: Date.now(),
        },
        {
          key: "payment",
          data: paymentSettings,
          syncedAt,
          updatedAt: Date.now(),
        },
      ];

      for (let i = 0; i < settings.length; i++) {
        await store.put(settings[i]);

        options.onProgress?.(((i + 1) / settings.length) * 100);
      }

      await tx.done;
      await saveSyncMetadata("settings", "success");

      return settings.length;
    } catch (error: any) {
      await saveSyncMetadata("settings", "error", error.message);
      throw error;
    }
  };

  const syncAll = async (options: SyncOptions = {}) => {
    if (isSyncing.value && !options.force) {
      throw new Error("Sync already in progress");
    }

    isSyncing.value = true;
    syncError.value = null;
    syncProgress.value = 0;

    try {
      const tasks = [
        { name: "products", fn: syncProducts },
        { name: "categories", fn: syncCategories },
        { name: "settings", fn: syncSettings },
        { name: "orders-queue", fn: syncOfflineOrders },
      ];

      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];
        await task.fn({
          onProgress: (progress) => {
            const baseProgress = (i / tasks.length) * 100;
            const taskProgress = progress / tasks.length;
            syncProgress.value = baseProgress + taskProgress;

            options.onProgress?.(syncProgress.value);
          },
        });
      }

      lastSyncTime.value = Date.now();
      syncProgress.value = 100;

      return {
        success: true,
        timestamp: lastSyncTime.value,
      };
    } catch (error: any) {
      syncError.value = error.message;
      throw error;
    } finally {
      isSyncing.value = false;
    }
  };

  const getLastSyncTime = async (key: string): Promise<number | null> => {
    const metadata = await getSyncMetadata(key);
    return metadata?.status === "success" ? metadata.timestamp : null;
  };

  const syncOfflineOrders = async (options: SyncOptions = {}) => {
    try {
      await saveSyncMetadata("orders-queue", "in_progress");
      const database = await getDB();
      const orders = await database.getAll("orders-queue");

      if (orders.length === 0) {
        await saveSyncMetadata("orders-queue", "success");
        return 0;
      }

      let successCount = 0;

      for (let i = 0; i < orders.length; i++) {
        const order = orders[i];
        try {
          await apiService.post("/orders", order.orderData);
          await database.delete("orders-queue", order.id);
          successCount++;
        } catch (error: any) {
          order.syncAttempts = (order.syncAttempts || 0) + 1;
          order.lastSyncAttempt = Date.now();

          console.warn("[Sync] Failed to sync queued order", {
            orderId: order.id,
            syncAttempts: order.syncAttempts,
            message: error?.message,
          });

          if (order.syncAttempts >= 3) {
            console.error("[Sync] Queued order reached max retry attempts", {
              orderId: order.id,
              syncAttempts: order.syncAttempts,
            });
          } else {
            await database.put("orders-queue", order);
          }
        }

        options.onProgress?.(((i + 1) / orders.length) * 100);
      }

      await saveSyncMetadata("orders-queue", "success");
      return successCount;
    } catch (error: any) {
      await saveSyncMetadata("orders-queue", "error", error.message);
      console.error("Failed to sync offline orders:", error);
      throw error;
    }
  };

  const clearOfflineData = async () => {
    const database = await getDB();
    const tx = database.transaction(
      ["products", "categories", "settings", "sync-metadata", "orders-queue"],
      "readwrite",
    );

    await Promise.all([
      tx.objectStore("products").clear(),
      tx.objectStore("categories").clear(),
      tx.objectStore("settings").clear(),
      tx.objectStore("sync-metadata").clear(),
      tx.objectStore("orders-queue").clear(),
    ]);

    await tx.done;
    lastSyncTime.value = null;
  };

  return {
    // State
    isSyncing: computed(() => isSyncing.value),
    lastSyncTime: computed(() => lastSyncTime.value),
    syncError: computed(() => syncError.value),
    syncProgress: computed(() => syncProgress.value),
    syncInterval: computed(() => syncInterval.value),
    isOnline,

    // Methods
    syncProducts,
    syncCategories,
    syncSettings,
    syncOfflineOrders,
    syncAll,
    getLastSyncTime,
    clearOfflineData,
    startPeriodicSync,
    stopPeriodicSync,
    getDB,
    resetDBConnection,
  };
}
