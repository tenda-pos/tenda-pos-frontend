import api from './api'

export interface CartItem {
  productId: string
  quantity: number
  unitPrice: number
  productName?: string
  productImage?: string
}

export interface CartResponse {
  id: string
  sessionId: string
  userId?: string
  items: CartItem[]
  expiresAt: string
  createdAt: string
  updatedAt: string
}

export interface AddToCartRequest {
  item: {
    productId: string
    quantity: number
    unitPrice?: number
  }
}

export interface SyncCartRequest {
  items: Array<{
    productId: string
    quantity: number
    unitPrice?: number
  }>
}

const CART_SESSION_ID_KEY = 'cart_session_id'

export const cartService = {
  /**
   * Generate a new session ID for guest cart
   */
  async generateSessionId(): Promise<string> {
    const response = await api.post<{ sessionId: string }>('/cart/session')
    return response.sessionId
  },

  /**
   * Get or create cart
   */
  async getCart(sessionId: string): Promise<CartResponse> {
    const response = await api.get<CartResponse>('/cart', {
      params: { sessionId }
    })
    return response
  },

  /**
   * Add item to cart
   */
  async addItem(sessionId: string, data: AddToCartRequest): Promise<CartResponse> {
    const response = await api.post<CartResponse>('/cart/items', data, {
      params: { sessionId }
    })
    return response
  },

  /**
   * Update item quantity
   */
  async updateItemQuantity(sessionId: string, productId: string, quantity: number): Promise<CartResponse> {
    const response = await api.put<CartResponse>(`/cart/items/${productId}`, { quantity }, {
      params: { sessionId }
    })
    return response
  },

  /**
   * Remove item from cart
   */
  async removeItem(sessionId: string, productId: string): Promise<CartResponse> {
    const response = await api.delete<CartResponse>(`/cart/items/${productId}`, {
      params: { sessionId }
    })
    return response
  },

  /**
   * Clear cart
   */
  async clearCart(sessionId: string): Promise<void> {
    await api.delete('/cart', { params: { sessionId } })
  },

  /**
   * Sync cart items
   */
  async syncCart(sessionId: string, data: SyncCartRequest): Promise<CartResponse> {
    const response = await api.post<CartResponse>('/cart/sync', data, {
      params: { sessionId }
    })
    return response
  },

  /**
   * Merge guest cart with user cart on login
   */
  async mergeCarts(sessionId: string, userId: string): Promise<CartResponse> {
    const response = await api.post<CartResponse>('/cart/merge', { userId }, {
      params: { sessionId }
    })
    return response
  },

  /**
   * Get stored session ID
   */
  getStoredSessionId(): string | null {
    return localStorage.getItem(CART_SESSION_ID_KEY)
  },

  /**
   * Store session ID
   */
  storeSessionId(sessionId: string): void {
    localStorage.setItem(CART_SESSION_ID_KEY, sessionId)
  },

  /**
   * Clear stored session ID
   */
  clearStoredSessionId(): void {
    localStorage.removeItem(CART_SESSION_ID_KEY)
  }
}

export default cartService
