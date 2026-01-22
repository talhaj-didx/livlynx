import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAddToCartMutation } from '@/lib/store/api/cartApi'
import { addToGuestCart, getGuestCart } from '@/lib/utils/guest-cart'
import { useToast } from '@/components/ui/Toast'

export function useCart() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [addToCartMutation, { isLoading }] = useAddToCartMutation()
  const { success, error: showError } = useToast()

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      setIsAuthenticated(!!user)
    }
    checkAuth()
  }, [])

  const addToCart = async (params: {
    product_id: string
    variant_id?: string
    quantity: number
  }): Promise<void> => {
    if (isAuthenticated === null) {
      // Still checking auth status
      throw new Error('Checking authentication status...')
    }

    if (isAuthenticated) {
      // Use authenticated cart
      try {
        await addToCartMutation(params).unwrap()
        success('Added to cart successfully!')
      } catch (err: any) {
        if (err.error?.includes('Not authenticated')) {
          // User logged out, switch to guest cart
          setIsAuthenticated(false)
          addToGuestCart(params)
          success('Added to cart!')
        } else {
          showError(err.error || 'Failed to add to cart')
          throw err
        }
      }
    } else {
      // Use guest cart
      addToGuestCart(params)
      success('Added to cart!')
    }
  }

  return {
    addToCart,
    isLoading,
    isAuthenticated,
  }
}
