import { LogoutReason } from '@/types/logout.types'

/**
 * Cache clearing utility for managing localStorage and sessionStorage
 * Implements smart cache management based on logout reason
 */

// Keys that should be preserved on session expiration
const PRESERVE_ON_SESSION_EXPIRY = [
  'pos_cart',
  'pos_cart_expiry',
  'user_preferences',
  'theme',
  'language'
]

// Keys that should always be cleared on logout
const ALWAYS_CLEAR = [
  'access_token',
  'refresh_token',
  'mfa_temp_token',
  'device_fingerprint'
]

/**
 * Clear all cache based on logout reason
 */
export function clearCache(reason: LogoutReason): void {
  switch (reason) {
    case LogoutReason.USER_INITIATED:
      // User explicitly logged out - clear everything
      clearAllCache();
      break;

    case LogoutReason.SESSION_EXPIRED:
      // Session expired - preserve cart and preferences
      clearCacheExcept(PRESERVE_ON_SESSION_EXPIRY);
      break;

    case LogoutReason.FORCED:
    case LogoutReason.TOKEN_INVALID:
      // Security-related logout - clear everything
      clearAllCache();
      break;

    case LogoutReason.APP_UPDATE:
      // App version changed - clear everything to prevent stale data issues
      clearAllCache();
      console.log("[Cache] All cache cleared due to app update");
      break;

    default:
      // Unknown reason - clear everything to be safe
      clearAllCache();
  }
}

/**
 * Clear all localStorage and sessionStorage
 */
function clearAllCache(): void {
  try {
    localStorage.clear()
    sessionStorage.clear()
    console.log('[Cache] All cache cleared')
  } catch (error) {
    console.error('[Cache] Failed to clear all cache:', error)
  }
}

/**
 * Clear cache except for specified keys
 */
function clearCacheExcept(preserveKeys: string[]): void {
  try {
    // Save items to preserve
    const preserved: Record<string, string> = {}
    preserveKeys.forEach(key => {
      const value = localStorage.getItem(key)
      if (value !== null) {
        preserved[key] = value
      }
    })
    
    // Clear everything
    localStorage.clear()
    sessionStorage.clear()
    
    // Restore preserved items
    Object.entries(preserved).forEach(([key, value]) => {
      localStorage.setItem(key, value)
    })
    
    console.log('[Cache] Cache cleared, preserved:', Object.keys(preserved))
  } catch (error) {
    console.error('[Cache] Failed to selectively clear cache:', error)
  }
}

/**
 * Clear specific cache keys
 */
export function clearCacheKeys(keys: string[]): void {
  try {
    keys.forEach(key => {
      localStorage.removeItem(key)
      sessionStorage.removeItem(key)
    })
    console.log('[Cache] Cleared keys:', keys)
  } catch (error) {
    console.error('[Cache] Failed to clear specific keys:', error)
  }
}

/**
 * Clear all authentication-related cache
 */
export function clearAuthCache(): void {
  clearCacheKeys(ALWAYS_CLEAR)
}

/**
 * Clear session cookies
 */
export function clearSessionCookies(): void {
  try {
    // Clear all cookies by setting them to expire in the past
    const cookies = document.cookie.split(';')
    
    cookies.forEach(cookie => {
      const eqPos = cookie.indexOf('=')
      const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim()
      
      // Set cookie to expire
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`
    })
    
    console.log('[Cache] Session cookies cleared')
  } catch (error) {
    console.error('[Cache] Failed to clear session cookies:', error)
  }
}

/**
 * Get cache statistics
 */
export function getCacheStats(): { localStorage: number; sessionStorage: number } {
  return {
    localStorage: localStorage.length,
    sessionStorage: sessionStorage.length
  }
}
