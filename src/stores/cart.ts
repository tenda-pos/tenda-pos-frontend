import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { cartService, type CartResponse, type CartItem } from '@/services/cart'

export const useCartStore = defineStore('cart', () => {
  // State
  const cart = ref<CartResponse | null>(null)
  const sessionId = ref<string | null>(cartService.getStoredSessionId())
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const items = computed<CartItem[]>(() => cart.value?.items ?? [])
  
  const itemCount = computed(() => {
    return items.value.reduce((sum: number, item: CartItem) => sum + item.quantity, 0)
  })

  const subtotal = computed(() => {
    return items.value.reduce((sum: number, item: CartItem) => sum + (item.quantity * item.unitPrice), 0)
  })

  const isEmpty = computed(() => items.value.length === 0)

  // Actions
  async function initializeCart() {
    if (!sessionId.value) {
      sessionId.value = await cartService.generateSessionId()
      cartService.storeSessionId(sessionId.value)
    }
    
    await fetchCart()
  }

  async function fetchCart() {
    if (!sessionId.value) return
    
    try {
      loading.value = true
      cart.value = await cartService.getCart(sessionId.value)
    } catch (err) {
      console.error('Failed to fetch cart:', err)
      error.value = 'Failed to load cart'
    } finally {
      loading.value = false
    }
  }

  async function addItem(productId: string, quantity: number = 1, unitPrice?: number) {
    if (!sessionId.value) {
      await initializeCart()
    }

    try {
      loading.value = true
      cart.value = await cartService.addItem(sessionId.value!, {
        item: { productId, quantity, unitPrice }
      })
      error.value = null
    } catch (err) {
      console.error('Failed to add item to cart:', err)
      error.value = 'Failed to add item to cart'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateItemQuantity(productId: string, quantity: number) {
    if (!sessionId.value || !cart.value) return

    try {
      loading.value = true
      cart.value = await cartService.updateItemQuantity(sessionId.value, productId, quantity)
      error.value = null
    } catch (err) {
      console.error('Failed to update item quantity:', err)
      error.value = 'Failed to update quantity'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function removeItem(productId: string) {
    if (!sessionId.value || !cart.value) return

    try {
      loading.value = true
      cart.value = await cartService.removeItem(sessionId.value, productId)
      error.value = null
    } catch (err) {
      console.error('Failed to remove item from cart:', err)
      error.value = 'Failed to remove item'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function clearCart() {
    if (!sessionId.value || !cart.value) return

    try {
      loading.value = true
      await cartService.clearCart(sessionId.value)
      cart.value = null
      error.value = null
    } catch (err) {
      console.error('Failed to clear cart:', err)
      error.value = 'Failed to clear cart'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function syncCart(items: Array<{ productId: string; quantity: number; unitPrice?: number }>) {
    if (!sessionId.value) {
      await initializeCart()
    }

    try {
      loading.value = true
      cart.value = await cartService.syncCart(sessionId.value!, { items })
      error.value = null
    } catch (err) {
      console.error('Failed to sync cart:', err)
      error.value = 'Failed to sync cart'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function mergeOnLogin(userId: string) {
    if (!sessionId.value) return

    try {
      loading.value = true
      cart.value = await cartService.mergeCarts(sessionId.value, userId)
      error.value = null
    } catch (err) {
      console.error('Failed to merge carts:', err)
      error.value = 'Failed to merge carts'
      throw err
    } finally {
      loading.value = false
    }
  }

  function clearSession() {
    sessionId.value = null
    cart.value = null
    cartService.clearStoredSessionId()
  }

  return {
    // State
    cart,
    sessionId,
    loading,
    error,
    
    // Getters
    items,
    itemCount,
    subtotal,
    isEmpty,
    
    // Actions
    initializeCart,
    fetchCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
    syncCart,
    mergeOnLogin,
    clearSession,
  }
})
