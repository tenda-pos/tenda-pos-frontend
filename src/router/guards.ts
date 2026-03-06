import { useAuthStore } from '@/stores/auth'

export const authGuard = async (to, from, next) => {
  const authStore = useAuthStore();

  // Initialize auth store if not already done
  if (!authStore.isAuthenticated) {
    await authStore.initialize();
  }

  // Special handling for setup route
  if (to.path === "/setup") {
    // Check if setup is complete
    try {
      const { apiService } = await import("@/services/api");
      const response = await apiService.get("/setup/status");
      if (response.isSetupComplete) {
        // Admin exists, redirect to login
        next("/login");
        return;
      }
    } catch {
      // Error checking status, allow setup
    }
    // Setup not complete, allow access
    next();
    return;
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next("/login");
    return;
  }

  // Check if route requires specific roles
  if (to.meta.roles && authStore.isAuthenticated) {
    const userRole = authStore.user?.role;
    if (!to.meta.roles.includes(userRole)) {
      // User doesn't have required role, redirect to their dashboard
      switch (userRole) {
        case "ADMIN":
          next("/admin/dashboard");
          break;
        case "CASHIER":
          next("/cashier/dashboard");
          break;
        case "SHOPPER":
          next("/shopper/dashboard");
          break;
        default:
          next("/dashboard");
      }
      return;
    }
  }

  // Redirect authenticated users away from auth pages
  if (to.meta.guest && authStore.isAuthenticated) {
    const userRole = authStore.user?.role;
    switch (userRole) {
      case "ADMIN":
        next("/admin/dashboard");
        break;
      case "CASHIER":
        next("/cashier/dashboard");
        break;
      case "SHOPPER":
        next("/shopper/dashboard");
        break;
      default:
        next("/dashboard");
    }
    return;
  }

  // If user is trying to access root and setup is not complete, redirect to setup
  if (to.path === "/" && !to.meta.public) {
    try {
      const { apiService } = await import("@/services/api");
      const response = await apiService.get("/setup/status");
      if (!response.isSetupComplete) {
        // Setup needed, go to setup page
        next("/setup");
        return;
      }
      // Setup complete, allow storefront to load
    } catch {
      // Error checking status, allow storefront to load
    }
  }

  next();
};

export const adminGuard = (to, from, next) => {
  const authStore = useAuthStore()

  if (!authStore.isAuthenticated || !authStore.isAdmin) {
    next('/login')
    return
  }

  next()
}

export const cashierGuard = (to, from, next) => {
  const authStore = useAuthStore()

  if (!authStore.isAuthenticated || !authStore.isCashier) {
    next('/login')
    return
  }

  next()
}

export const shopperGuard = (to, from, next) => {
  const authStore = useAuthStore()

  if (!authStore.isAuthenticated || !authStore.isShopper) {
    next('/login')
    return
  }

  next()
}
