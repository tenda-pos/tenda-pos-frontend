import { defineStore } from "pinia";
import { ref, computed, readonly } from "vue";
import type {
  AuthResponse,
  AuthUser,
  LoginCredentials,
  LoginWithPinCredentials,
} from "@/types/auth.types";
import type { CreateUserDto } from "@/types/user.types";
import { LogoutReason } from "@/types/logout.types";
import { authService } from "@/services/auth";
import { tokenStorage } from "@/services/storage";
import { clearCache, clearAllCookies, clearIndexedDB } from "@/utils/cache";
import { useSyncManager } from "@/composables/useSyncManager";
import router from "@/router";

export const useAuthStore = defineStore("auth", () => {
  // Initialize sync manager
  const { syncAll, clearOfflineData } = useSyncManager();

  // State
  const user = ref<AuthUser | null>(null);
  const accessToken = ref<string | null>(null);
  const refreshToken = ref<string | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const mfaTempToken = ref<string | null>(null);
  const lastLogoutReason = ref<LogoutReason | null>(null);

  const isApprovedMarketerStatus = (status?: string): boolean => {
    return (status ?? "").toUpperCase() === "APPROVED";
  };

  // Getters
  const isAuthenticated = computed(() => !!accessToken.value && !!user.value);
  const isAdmin = computed(() => user.value?.role === "ADMIN");
  const isCashier = computed(() => user.value?.role === "CASHIER");
  const isShopper = computed(() => user.value?.role === "SHOPPER");
  const isMarketer = computed(
    () =>
      user.value?.role === "SHOPPER" &&
      isApprovedMarketerStatus(user.value?.marketerStatus),
  );
  const dashboardPath = computed(() => {
    if (
      user.value?.role === "SHOPPER" &&
      isApprovedMarketerStatus(user.value?.marketerStatus)
    ) {
      return "/marketer/dashboard";
    }
    return getDashboardPathForRole(user.value?.role);
  });
  const hasPin = computed(() => (user.value as any)?.pinEnabled ?? false);
  const hasMfa = computed(() => user.value?.mfaEnabled ?? false);

  // Actions
  const initialize = async () => {
    const storedToken = tokenStorage.getAccessToken();
    const storedRefreshToken = tokenStorage.getRefreshToken();

    if (storedToken && !tokenStorage.isTokenExpired(storedToken)) {
      accessToken.value = storedToken;
      refreshToken.value = storedRefreshToken;

      try {
        // Verify token and get user data
        user.value = await authService.getCurrentUser();
      } catch (err) {
        console.error("Failed to fetch current user:", err);
        // Token is invalid, clear everything
        await clearAuth(LogoutReason.TOKEN_INVALID);
        // Don't re-throw - initialization failure is expected for expired tokens
      }
    }
  };

  const login = async (credentials: LoginCredentials) => {
    try {
      isLoading.value = true;
      error.value = null;

      const response = await authService.login(credentials);

      if (response.requiresMfa) {
        // Store temporary token for MFA verification
        mfaTempToken.value = response.tempToken ?? null;
        throw new Error("MFA_REQUIRED");
      }

      await handleAuthResponse(response);
      return response;
    } catch (err: any) {
      // Extract error message from Axios error or use fallback
      const errorMessage =
        err.response?.data?.message || err.message || "Login failed";
      error.value = errorMessage;
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const loginWithPin = async (credentials: LoginWithPinCredentials) => {
    try {
      isLoading.value = true;
      error.value = null;

      const response = await authService.loginWithPin(credentials);
      await handleAuthResponse(response);
      return response;
    } catch (err: any) {
      // Extract error message from Axios error or use fallback
      const errorMessage =
        err.response?.data?.message || err.message || "PIN login failed";
      error.value = errorMessage;
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const verifyMfa = async (token: string) => {
    try {
      isLoading.value = true;
      error.value = null;

      const response = await authService.verifyMfaToken(token);
      mfaTempToken.value = null;
      if (response.valid) {
        // If this is a login MFA verification, we need to get the auth response
        // For now, just return the valid status
        return response;
      }
      return response;
    } catch (err: any) {
      // Extract error message from Axios error or use fallback
      const errorMessage =
        err.response?.data?.message || err.message || "MFA verification failed";
      error.value = errorMessage;
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const register = async (userData: CreateUserDto) => {
    try {
      isLoading.value = true;
      error.value = null;

      const response = await authService.register(userData);
      await handleAuthResponse(response);
      return response;
    } catch (err: any) {
      // Extract error message from Axios error or use fallback
      const errorMessage =
        err.response?.data?.message || err.message || "Registration failed";
      error.value = errorMessage;
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const logout = async (reason: LogoutReason = LogoutReason.USER_INITIATED) => {
    try {
      await authService.logout();
    } catch (err) {
      // Log logout error but don't prevent user from being logged out locally
      console.warn("Logout API call failed:", err);
    } finally {
      // Clear auth state synchronously so the UI updates immediately
      lastLogoutReason.value = reason;
      user.value = null;
      accessToken.value = null;
      refreshToken.value = null;
      mfaTempToken.value = null;
      error.value = null;
      tokenStorage.clearTokens();
      clearCache(reason);
      clearAllCookies();

      // Navigate to login immediately — don't block on IndexedDB cleanup
      await router.push("/login");

      // Do heavy IndexedDB cleanup in the background after navigation
      clearAuth(reason).catch((err) => {
        console.warn("Background cleanup failed:", err);
      });
    }
  };

  const refreshTokenAction = async () => {
    if (!refreshToken.value) {
      throw new Error("No refresh token available");
    }

    try {
      const response = await authService.refreshToken();
      accessToken.value = response.accessToken;
      tokenStorage.setTokens(response.accessToken, refreshToken.value);
    } catch (err) {
      await clearAuth(LogoutReason.SESSION_EXPIRED);
      throw err;
    }
  };

  const clearError = () => {
    error.value = null;
  };

  const fetchUser = async () => {
    if (!accessToken.value) return;
    try {
      user.value = await authService.getCurrentUser();
    } catch (err) {
      console.error("Failed to fetch user:", err);
    }
  };

  const enablePin = async (pin: string) => {
    try {
      await authService.enablePin({ pin });
      // Update user object to reflect PIN is enabled
      if (user.value) {
        user.value.pinEnabled = true;
      }
    } catch (err) {
      console.error("Failed to enable PIN:", err);
      throw err;
    }
  };

  const disablePin = async (password: string) => {
    try {
      await authService.disablePin(password);
      // Update user object to reflect PIN is disabled
      if (user.value) {
        user.value.pinEnabled = false;
      }
    } catch (err) {
      console.error("Failed to disable PIN:", err);
      throw err;
    }
  };

  const changePin = async (currentPin: string, newPin: string) => {
    try {
      await authService.changePin({ currentPin, newPin });
      // No need to update user object as PIN remains enabled
    } catch (err) {
      console.error("Failed to change PIN:", err);
      throw err;
    }
  };

  // Private helper methods
  const handleAuthResponse = async (response: AuthResponse) => {
    user.value = response.user;
    accessToken.value = response.accessToken;
    refreshToken.value = response.refreshToken;

    tokenStorage.setTokens(response.accessToken, response.refreshToken);

    // Trigger offline data sync in background (force to bypass stale lock)
    syncAll({ force: true }).catch((err) => {
      console.warn("Background sync failed:", err);
    });

    // Redirect based on role
    const redirectPath = getDashboardPathForRole(
      response.user.role,
      response.user.marketerStatus,
    );
    await router.push(redirectPath);
  };

  const clearAuth = async (
    reason: LogoutReason = LogoutReason.USER_INITIATED,
  ) => {
    // Track logout reason
    lastLogoutReason.value = reason;

    // Clear auth state
    user.value = null;
    accessToken.value = null;
    refreshToken.value = null;
    mfaTempToken.value = null;
    error.value = null;
    tokenStorage.clearTokens();

    // Clear ALL browser storage completely
    // This ensures no data remains on shared computers
    clearCache(reason);
    clearAllCookies();

    // Clear IndexedDB (async)
    try {
      await clearIndexedDB();
    } catch (err) {
      console.warn("Failed to clear IndexedDB:", err);
    }

    // Also call the sync manager's clearOfflineData for any additional cleanup
    try {
      await clearOfflineData();
    } catch (err) {
      console.warn("Failed to clear offline data via sync manager:", err);
    }
  };

  const getDashboardPathForRole = (
    role: AuthUser["role"],
    marketerStatus?: AuthUser["marketerStatus"],
  ): string => {
    if (role === "SHOPPER" && isApprovedMarketerStatus(marketerStatus)) {
      return "/marketer/dashboard";
    }
    switch (role) {
      case "ADMIN":
        return "/admin/dashboard";
      case "CASHIER":
        return "/cashier/dashboard";
      case "SHOPPER":
        return "/shopper/dashboard";
      default:
        return "/dashboard";
    }
  };

  return {
    // State
    user: readonly(user),
    accessToken: readonly(accessToken),
    refreshToken: readonly(refreshToken),
    isLoading: readonly(isLoading),
    error: readonly(error),
    mfaTempToken: readonly(mfaTempToken),
    lastLogoutReason: readonly(lastLogoutReason),

    // Getters
    isAuthenticated,
    isAdmin,
    isCashier,
    isShopper,
    isMarketer,
    dashboardPath,
    hasPin,
    hasMfa,

    // Actions
    initialize,
    login,
    loginWithPin,
    verifyMfa,
    register,
    logout,
    refreshAccessToken: refreshTokenAction,
    clearError,
    fetchUser,
    enablePin,
    disablePin,
    changePin,
  };
});
