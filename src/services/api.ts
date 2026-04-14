import axios from 'axios'
import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios'
import { useAuthStore } from '../stores/auth'

export interface ApiResponse<T = any> {
  data: T
  statusCode: number
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

function resolveDefaultApiBaseUrl(): string {
  if (globalThis.window === undefined) {
    return 'http://localhost:4000/api/v1'
  }

  const { protocol, hostname } = globalThis.window.location

  if (hostname.startsWith('store.')) {
    return `${protocol}//${hostname.replace('store.', 'api.')}/api/v1`
  }

  return `${protocol}//${hostname}:4000/api/v1`
}

class ApiService {
  private readonly api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_URL || resolveDefaultApiBaseUrl(),
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // Request interceptor to add auth token and check network status
    this.api.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // Check if offline for non-GET requests
        if (!navigator.onLine && config.method !== 'get') {
          const error: any = new Error('Network unavailable. Request will be queued.')
          error.isOfflineError = true
          error.config = config
          throw error
        }

        // Don't add auth header for setup endpoints or public verification endpoints
        if (config.url?.includes("/setup") || config.url?.includes("/users/activate") || config.url?.includes("/marketer/verify") || config.url?.includes("/marketer/set-password") || config.url?.includes("/marketer/resend-verification")) {
          return config;
        }

        const token = localStorage.getItem("accessToken");
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error: any) => {
        throw error;
      },
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response
      },
      async (error) => {
        const originalRequest = error.config

        // Don't attempt refresh for public endpoints or setup endpoints
        const isPublicEndpoint =
          originalRequest.url?.includes("/setup") ||
          originalRequest.url?.includes("/users/activate") ||
          originalRequest.url?.includes("/marketer/verify") ||
          originalRequest.url?.includes("/marketer/set-password") ||
          originalRequest.url?.includes("/marketer/resend-verification") ||
          originalRequest.url?.includes("/currency/settings") ||
          originalRequest.url?.includes("/payment/settings") ||
          originalRequest.url?.includes("/payment/methods/enabled") ||
          originalRequest.url?.includes("/auth/login") ||
          originalRequest.url?.includes("/auth/register");

        if (error.response?.status === 401 && !originalRequest._retry && !isPublicEndpoint) {
          originalRequest._retry = true

          try {
            const authStore = useAuthStore()
            await authStore.refreshAccessToken()

            // Retry the original request with new token
            const newToken = localStorage.getItem('accessToken')
            if (newToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`
            }
            return this.api(originalRequest)
          } catch (refreshError) {
            // Refresh failed, logout user
            const authStore = useAuthStore()
            authStore.logout()
            throw refreshError
          }
        }

        throw error
      },
    )
  }

  // Generic GET request
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.get<T>(url, config)
    return response.data
  }

  // Generic POST request
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.post<T>(url, data, config)
    return response.data
  }

  // Generic PUT request
  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.put<T>(url, data, config)
    return response.data
  }

  // Generic PATCH request
  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.patch<T>(url, data, config)
    return response.data
  }

  // Generic DELETE request
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.delete<T>(url, config)
    return response.data
  }

  // File upload
  async upload<T>(url: string, file: File, onProgress?: (progress: number) => void): Promise<T> {
    const formData = new FormData()
    formData.append('file', file)

    const response = await this.api.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      },
    })

    return response.data
  }

  getBaseUrl(): string {
    return this.api.defaults.baseURL || ''
  }
}

export const apiService = new ApiService()
export default apiService
