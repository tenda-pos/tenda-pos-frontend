import { ref } from 'vue'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  message: string
  type: ToastType
  duration: number
}

const toasts = ref<Toast[]>([])

const typeStyles: Record<ToastType, { container: string; icon: string }> = {
  success: {
    container: 'bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800',
    icon: 'ti ti-check-circle text-emerald-500',
  },
  error: {
    container: 'bg-red-50 border-l-4 border-red-500 text-red-800',
    icon: 'ti ti-alert-circle text-red-500',
  },
  warning: {
    container: 'bg-amber-50 border-l-4 border-amber-500 text-amber-800',
    icon: 'ti ti-alert-triangle text-amber-500',
  },
  info: {
    container: 'bg-blue-50 border-l-4 border-blue-500 text-blue-800',
    icon: 'ti ti-info-circle text-blue-500',
  },
}

export { typeStyles }

export function useToast() {
  const showToast = (message: string, type: ToastType = 'info', duration = 4000) => {
    const id = crypto.randomUUID()
    const toast: Toast = { id, message, type, duration }
    toasts.value.push(toast)

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }

    return id
  }

  const removeToast = (id: string) => {
    const index = toasts.value.findIndex((t) => t.id === id)
    if (index > -1) {
      toasts.value.splice(index, 1)
    }
  }

  const success = (message: string, duration?: number) => showToast(message, 'success', duration)
  const error = (message: string, duration?: number) => showToast(message, 'error', duration)
  const warning = (message: string, duration?: number) => showToast(message, 'warning', duration)
  const info = (message: string, duration?: number) => showToast(message, 'info', duration)

  return {
    toasts,
    showToast,
    removeToast,
    success,
    error,
    warning,
    info,
    typeStyles,
  }
}
