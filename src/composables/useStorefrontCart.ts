import { ref, computed, watch } from 'vue'

interface CartItem {
  productId: string
  productName: string
  unitPrice: number
  quantity: number
  stockQuantity: number
}

const CART_STORAGE_KEY = 'storefront_cart'
const CART_EXPIRY_KEY = 'storefront_cart_expiry'
const CART_EXPIRY_TIME = 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds

// Shared state across all instances
const cartItems = ref<CartItem[]>([])

// Load cart from localStorage on initialization
const loadCart = () => {
  try {
    const expiryTime = localStorage.getItem(CART_EXPIRY_KEY)
    
    if (expiryTime && Date.now() > parseInt(expiryTime)) {
      // Cart expired, clear it
      localStorage.removeItem(CART_STORAGE_KEY)
      localStorage.removeItem(CART_EXPIRY_KEY)
      cartItems.value = []
      return
    }

    const savedCart = localStorage.getItem(CART_STORAGE_KEY)
    if (savedCart) {
      cartItems.value = JSON.parse(savedCart)
    }
  } catch (error) {
    console.error('Error loading cart from localStorage:', error)
    cartItems.value = []
  }
}

// Save cart to localStorage
const saveCart = () => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems.value))
    
    // Set expiry time if not already set
    if (!localStorage.getItem(CART_EXPIRY_KEY)) {
      const expiryTime = Date.now() + CART_EXPIRY_TIME
      localStorage.setItem(CART_EXPIRY_KEY, expiryTime.toString())
    }
  } catch (error) {
    console.error('Error saving cart to localStorage:', error)
  }
}

// Initialize cart on module load
loadCart()

// Watch for changes and save to localStorage
watch(cartItems, saveCart, { deep: true })

export function useStorefrontCart() {
  const cartTotal = computed(() => {
    return cartItems.value.reduce((total, item) => {
      return total + (item.unitPrice * item.quantity)
    }, 0)
  })

  const cartItemCount = computed(() => {
    return cartItems.value.reduce((count, item) => count + item.quantity, 0)
  })

  const addToCart = (product: any) => {
    const existingItem = cartItems.value.find(item => item.productId === product.id)

    if (existingItem) {
      // Check stock before incrementing
      if (existingItem.quantity < product.stockQuantity) {
        existingItem.quantity++
      }
    } else {
      cartItems.value.push({
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity: 1,
        stockQuantity: product.stockQuantity
      })
    }
  }

  const updateQuantity = (productId: string, quantity: number) => {
    const item = cartItems.value.find(item => item.productId === productId)
    
    if (!item) return

    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    // Check stock limit
    if (quantity <= item.stockQuantity) {
      item.quantity = quantity
    }
  }

  const removeFromCart = (productId: string) => {
    const index = cartItems.value.findIndex(item => item.productId === productId)
    if (index > -1) {
      cartItems.value.splice(index, 1)
    }
  }

  const clearCart = () => {
    cartItems.value = []
    localStorage.removeItem(CART_STORAGE_KEY)
    localStorage.removeItem(CART_EXPIRY_KEY)
  }

  const getCartForCheckout = () => {
    return cartItems.value.map(item => ({
      productId: item.productId,
      quantity: item.quantity
    }))
  }

  return {
    cartItems,
    cartTotal,
    cartItemCount,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartForCheckout
  }
}
