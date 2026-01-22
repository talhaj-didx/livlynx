// Guest cart utilities for localStorage
export interface GuestCartItem {
  product_id: string
  variant_id?: string
  quantity: number
}

const GUEST_CART_KEY = 'livlynx_guest_cart'

export function getGuestCart(): GuestCartItem[] {
  if (typeof window === 'undefined') return []
  
  try {
    const cart = localStorage.getItem(GUEST_CART_KEY)
    return cart ? JSON.parse(cart) : []
  } catch {
    return []
  }
}

export function setGuestCart(items: GuestCartItem[]): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items))
  } catch (error) {
    console.error('Failed to save guest cart:', error)
  }
}

export function addToGuestCart(item: GuestCartItem): void {
  const cart = getGuestCart()
  const existingIndex = cart.findIndex(
    (i) => i.product_id === item.product_id && i.variant_id === item.variant_id
  )

  if (existingIndex >= 0) {
    cart[existingIndex].quantity += item.quantity
  } else {
    cart.push(item)
  }

  setGuestCart(cart)
  
  // Dispatch event for cart count updates
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('guestCartUpdated'))
  }
}

export function updateGuestCartItem(productId: string, variantId: string | undefined, quantity: number): void {
  const cart = getGuestCart()
  const index = cart.findIndex(
    (i) => i.product_id === productId && i.variant_id === variantId
  )

  if (index >= 0) {
    if (quantity <= 0) {
      cart.splice(index, 1)
    } else {
      cart[index].quantity = quantity
    }
    setGuestCart(cart)
    
    // Dispatch event for cart count updates
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('guestCartUpdated'))
    }
  }
}

export function removeFromGuestCart(productId: string, variantId: string | undefined): void {
  const cart = getGuestCart()
  const filtered = cart.filter(
    (i) => !(i.product_id === productId && i.variant_id === variantId)
  )
  setGuestCart(filtered)
  
  // Dispatch event for cart count updates
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('guestCartUpdated'))
  }
}

export function clearGuestCart(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(GUEST_CART_KEY)
  
  // Dispatch event for cart count updates
  window.dispatchEvent(new Event('guestCartUpdated'))
}
