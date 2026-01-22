import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  useGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
} from '@/lib/store/api/cartApi'
import {
  getGuestCart,
  updateGuestCartItem,
  removeFromGuestCart,
  clearGuestCart,
  type GuestCartItem,
} from '@/lib/utils/guest-cart'
import type { CartItemWithProduct } from '@/types'

interface CartItem {
  id?: string
  product_id: string
  variant_id?: string
  quantity: number
  product: any
  variant?: any
}

export function useCartWithGuest() {
  const [user, setUser] = useState<any>(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [guestCartItems, setGuestCartItems] = useState<CartItem[]>([])
  const [isLoadingGuestCart, setIsLoadingGuestCart] = useState(false)

  // Authenticated cart queries (only run if user exists)
  const { data: authenticatedCartItems, isLoading: isLoadingAuth } = useGetCartQuery(undefined, {
    skip: !user,
  })
  const [updateCartItem] = useUpdateCartItemMutation()
  const [removeFromCart] = useRemoveFromCartMutation()

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      setUser(currentUser)
      setIsCheckingAuth(false)
    }
    checkAuth()

    // Listen for auth changes
    const supabase = createClient()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Load guest cart items with product details
  useEffect(() => {
    const loadGuestCart = async () => {
      if (user) {
        // User is authenticated, don't load guest cart
        setGuestCartItems([])
        setIsLoadingGuestCart(false)
        return
      }

      setIsLoadingGuestCart(true)
      
      const guestCart = getGuestCart()
      if (guestCart.length === 0) {
        setGuestCartItems([])
        setIsLoadingGuestCart(false)
        return
      }

      try {
        const supabase = createClient()
        const productIds = guestCart.map((item) => item.product_id)
        
        // Fetch products (this should work with fixed RLS)
        const { data: products } = await supabase
          .from('products')
          .select('*, product_images(*), category:categories(*)')
          .in('id', productIds)

        const variantIds = guestCart
          .map((item) => item.variant_id)
          .filter((id): id is string => !!id)

        let variants: any[] = []
        if (variantIds.length > 0) {
          const { data: variantData } = await supabase
            .from('product_variants')
            .select('*')
            .in('id', variantIds)
          variants = variantData || []
        }

        // Map to full cart items
        const fullItems: CartItem[] = guestCart.map((item) => {
          const product = products?.find((p) => p.id === item.product_id)
          const variant = item.variant_id
            ? variants.find((v) => v.id === item.variant_id)
            : undefined

          return {
            id: `guest-${item.product_id}-${item.variant_id || 'none'}`, // Unique ID for guest items
            product_id: item.product_id,
            variant_id: item.variant_id,
            quantity: item.quantity,
            product: product || { 
              id: item.product_id, 
              price: 0, 
              name: 'Unknown Product', 
              slug: item.product_id, // Fallback to ID if no slug
              product_images: [],
            },
            variant,
          }
        })

        setGuestCartItems(fullItems)
      } catch (error) {
        console.error('Error loading guest cart:', error)
        setGuestCartItems([])
      } finally {
        setIsLoadingGuestCart(false)
      }
    }

    // Load guest cart when auth check is complete and user is not authenticated
    if (!isCheckingAuth && !user) {
      loadGuestCart()
    }

    // Also listen for guest cart updates
    const handleCartUpdate = () => {
      if (!user) {
        loadGuestCart()
      }
    }
    
    window.addEventListener('guestCartUpdated', handleCartUpdate)
    
    return () => {
      window.removeEventListener('guestCartUpdated', handleCartUpdate)
    }
  }, [user, isCheckingAuth])

  // Get cart items (authenticated or guest)
  const cartItems: CartItem[] = user
    ? (authenticatedCartItems as CartItem[]) || []
    : guestCartItems

  const isLoading = isCheckingAuth || (user ? isLoadingAuth : isLoadingGuestCart)

  // Update cart item quantity
  const updateQuantity = async (id: string, quantity: number) => {
    if (user) {
      // Authenticated: use mutation
      try {
        await updateCartItem({ id, quantity }).unwrap()
      } catch (err: any) {
        throw new Error(err.error || 'Failed to update quantity')
      }
    } else {
      // Guest: update localStorage
      // Parse guest ID format: guest-{product_id}-{variant_id}
      const match = id.match(/^guest-(.+?)-(none|[^-]+)$/)
      if (match) {
        const productId = match[1]
        const variantId = match[2] === 'none' ? undefined : match[2]
        updateGuestCartItem(productId, variantId, quantity)
        
        // Reload guest cart with product details
        const supabase = createClient()
        const guestCart = getGuestCart()
        const productIds = guestCart.map((item) => item.product_id)
        const { data: products } = await supabase
          .from('products')
          .select('*, product_images(*)')
          .in('id', productIds)

        const variantIds = guestCart
          .map((item) => item.variant_id)
          .filter((id): id is string => !!id)

        let variants: any[] = []
        if (variantIds.length > 0) {
          const { data: variantData } = await supabase
            .from('product_variants')
            .select('*')
            .in('id', variantIds)
          variants = variantData || []
        }

        const updatedItems: CartItem[] = guestCart.map((guestItem) => {
          const product = products?.find((p) => p.id === guestItem.product_id)
          const variant = guestItem.variant_id
            ? variants.find((v) => v.id === guestItem.variant_id)
            : undefined

          return {
            id: `guest-${guestItem.product_id}-${guestItem.variant_id || 'none'}`,
            product_id: guestItem.product_id,
            variant_id: guestItem.variant_id,
            quantity: guestItem.quantity,
            product: product || { 
              id: guestItem.product_id, 
              price: 0, 
              name: 'Unknown Product', 
              slug: guestItem.product_id,
              product_images: [],
            },
            variant,
          }
        })
        setGuestCartItems(updatedItems)
      }
    }
  }

  // Remove cart item
  const removeItem = async (id: string) => {
    if (user) {
      // Authenticated: use mutation
      try {
        await removeFromCart(id).unwrap()
      } catch (err: any) {
        throw new Error(err.error || 'Failed to remove item')
      }
    } else {
      // Guest: remove from localStorage
      // Parse guest ID format: guest-{product_id}-{variant_id}
      const match = id.match(/^guest-(.+?)-(none|[^-]+)$/)
      if (match) {
        const productId = match[1]
        const variantId = match[2] === 'none' ? undefined : match[2]
        removeFromGuestCart(productId, variantId)
        
        // Reload guest cart with product details
        const supabase = createClient()
        const guestCart = getGuestCart()
        const productIds = guestCart.map((item) => item.product_id)
        const { data: products } = await supabase
          .from('products')
          .select('*, product_images(*)')
          .in('id', productIds)

        const variantIds = guestCart
          .map((item) => item.variant_id)
          .filter((id): id is string => !!id)

        let variants: any[] = []
        if (variantIds.length > 0) {
          const { data: variantData } = await supabase
            .from('product_variants')
            .select('*')
            .in('id', variantIds)
          variants = variantData || []
        }

        const updatedItems: CartItem[] = guestCart.map((guestItem) => {
          const product = products?.find((p) => p.id === guestItem.product_id)
          const variant = guestItem.variant_id
            ? variants.find((v) => v.id === guestItem.variant_id)
            : undefined

          return {
            id: `guest-${guestItem.product_id}-${guestItem.variant_id || 'none'}`,
            product_id: guestItem.product_id,
            variant_id: guestItem.variant_id,
            quantity: guestItem.quantity,
            product: product || { 
              id: guestItem.product_id, 
              price: 0, 
              name: 'Unknown Product', 
              slug: guestItem.product_id,
              product_images: [],
            },
            variant,
          }
        })
        setGuestCartItems(updatedItems)
      }
    }
  }

  // Clear cart
  const clearCart = () => {
    if (user) {
      // For authenticated users, this would need an API call
      // But for now, guest clear is handled
    } else {
      clearGuestCart()
      setGuestCartItems([])
    }
  }

  // Get cart count
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  return {
    cartItems,
    isLoading,
    isAuthenticated: !!user,
    updateQuantity,
    removeItem,
    clearCart,
    cartCount,
  }
}
