import { ref } from 'vue'

const isLoading = ref(false)
const loadingMessage = ref('')

export function useFullPageLoader() {
  const showLoader = (message = 'Loading...') => {
    loadingMessage.value = message
    isLoading.value = true
  }

  const hideLoader = () => {
    isLoading.value = false
    loadingMessage.value = ''
  }

  return {
    isLoading,
    loadingMessage,
    showLoader,
    hideLoader,
  }
}
