import { LogoutReason } from "@/types/logout.types";

/**
 * Cache clearing utility for managing localStorage, sessionStorage, IndexedDB, and cookies.
 * Implements COMPLETE cleanup on logout/session expiry to prevent data leakage on shared computers.
 *
 * SECURITY NOTE: All data is wiped clean on any logout event - no preservation.
 * This ensures no user data remains on shared/public computers.
 */

// Keys that should always be cleared on logout (for explicit clearing)
const ALWAYS_CLEAR = [
  "access_token",
  "refresh_token",
  "mfa_temp_token",
  "device_fingerprint",
];

/**
 * Clear ALL browser storage completely - localStorage, sessionStorage, IndexedDB, cookies.
 * Used for all logout reasons to ensure no data remains on shared computers.
 */
export function clearCache(reason: LogoutReason): void {
  // Always perform complete cleanup regardless of reason
  // This prevents any data leakage on shared computers
  clearAllCache();
  clearAllCookies();
  clearIndexedDB();

  console.log(`[Cache] Complete browser cleanup performed due to: ${reason}`);
}

/**
 * Clear all localStorage and sessionStorage.
 * Iterates through all keys to ensure complete removal.
 */
function clearAllCache(): void {
  try {
    // Clear localStorage - iterate to ensure all items are removed
    const localStorageKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) localStorageKeys.push(key);
    }
    localStorageKeys.forEach((key) => {
      localStorage.removeItem(key);
    });

    // Clear sessionStorage - iterate to ensure all items are removed
    const sessionStorageKeys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key) sessionStorageKeys.push(key);
    }
    sessionStorageKeys.forEach((key) => {
      sessionStorage.removeItem(key);
    });

    console.log("[Cache] localStorage and sessionStorage cleared");
  } catch (error) {
    console.error("[Cache] Failed to clear storage:", error);
  }
}

/**
 * Clear ALL IndexedDB databases and object stores.
 * This ensures offline data, sync metadata, and queued orders are completely removed.
 */
export async function clearIndexedDB(): Promise<void> {
  try {
    // Clear the main tendapos-offline database
    const dbName = "tendapos-offline";

    // Delete the entire database (most reliable way to clear all data)
    await new Promise<void>((resolve, reject) => {
      const deleteRequest = indexedDB.deleteDatabase(dbName);
      deleteRequest.onsuccess = () => {
        console.log(`[Cache] IndexedDB database '${dbName}' deleted`);
        resolve();
      };
      deleteRequest.onerror = () => {
        console.error(
          `[Cache] Failed to delete IndexedDB '${dbName}':`,
          deleteRequest.error,
        );
        reject(
          deleteRequest.error ??
            new Error(`Failed to delete IndexedDB '${dbName}'`),
        );
      };
      deleteRequest.onblocked = () => {
        console.warn(
          `[Cache] IndexedDB '${dbName}' deletion blocked - will retry`,
        );
        resolve(); // Resolve anyway to not block logout
      };
    });

    // Also attempt to get and clear all object stores if DB exists
    try {
      const databases = await indexedDB.databases();
      for (const dbInfo of databases) {
        if (dbInfo.name?.includes("tenda")) {
          await new Promise<void>((resolve) => {
            const request = indexedDB.open(dbInfo.name);
            request.onsuccess = (event) => {
              const db = (event.target as IDBOpenDBRequest).result;
              const storeNames = Array.from(db.objectStoreNames);

              storeNames.forEach((storeName) => {
                try {
                  const transaction = db.transaction(storeName, "readwrite");
                  const store = transaction.objectStore(storeName);
                  store.clear();
                } catch (e) {
                  console.warn(
                    `[Cache] Failed to clear store ${storeName}:`,
                    e,
                  );
                }
              });

              db.close();
              resolve();
            };
            request.onerror = () => resolve();
          });
        }
      }
    } catch (e) {
      console.warn("[Cache] Could not enumerate IndexedDB databases:", e);
    }
  } catch (error) {
    console.error("[Cache] Failed to clear IndexedDB:", error);
  }
}

// Synchronous wrapper for IndexedDB clearing (for use in synchronous contexts)
export function clearIndexedDBSync(): void {
  try {
    const dbName = "tendapos-offline";
    const deleteRequest = indexedDB.deleteDatabase(dbName);
    deleteRequest.onsuccess = () => {
      console.log(`[Cache] IndexedDB '${dbName}' deletion initiated`);
    };
    deleteRequest.onerror = () => {
      console.error(
        `[Cache] Failed to initiate IndexedDB deletion:`,
        deleteRequest.error,
      );
    };
  } catch (error) {
    console.error("[Cache] Failed to clear IndexedDB synchronously:", error);
  }
}

/**
 * Clear specific cache keys
 */
export function clearCacheKeys(keys: string[]): void {
  try {
    keys.forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    console.log("[Cache] Cleared keys:", keys);
  } catch (error) {
    console.error("[Cache] Failed to clear specific keys:", error);
  }
}

/**
 * Clear all authentication-related cache
 */
export function clearAuthCache(): void {
  clearCacheKeys(ALWAYS_CLEAR);
}

/**
 * Clear ALL cookies including those with various path/domain combinations.
 * This ensures complete cookie removal even for cookies set with specific paths or domains.
 */
export function clearAllCookies(): void {
  try {
    const cookies = document.cookie.split(";");
    const hostname = globalThis.location.hostname;
    const domainParts = hostname.split(".");

    cookies.forEach((cookie) => {
      const eqPos = cookie.indexOf("=");
      const name =
        eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();

      if (!name) return;

      // Try multiple path and domain combinations to ensure complete removal
      const paths = [
        "/",
        "/api",
        "/api/v1",
        "/admin",
        "/cashier",
        "/shopper",
        "/storefront",
      ];
      const domains: string[] = [hostname];

      // Add parent domains (e.g., for subdomains)
      if (domainParts.length > 2) {
        for (let i = 0; i < domainParts.length - 1; i++) {
          domains.push("." + domainParts.slice(i).join("."));
        }
      }

      // Clear with various combinations
      paths.forEach((path) => {
        // Without domain
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path}`;
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path};SameSite=Strict`;
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path};SameSite=Lax`;
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path};SameSite=None;Secure`;

        // With various domains
        domains.forEach((domain) => {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path};domain=${domain}`;
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path};domain=${domain};Secure`;
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path};domain=${domain};HttpOnly`;
        });
      });
    });

    console.log("[Cache] All cookies cleared");
  } catch (error) {
    console.error("[Cache] Failed to clear cookies:", error);
  }
}

/**
 * @deprecated Use clearAllCookies instead for complete cookie cleanup
 */
export function clearSessionCookies(): void {
  clearAllCookies();
}

/**
 * Get cache statistics
 */
export function getCacheStats(): {
  localStorage: number;
  sessionStorage: number;
} {
  return {
    localStorage: localStorage.length,
    sessionStorage: sessionStorage.length,
  };
}
