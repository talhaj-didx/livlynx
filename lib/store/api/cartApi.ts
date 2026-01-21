import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { createClient } from '@/lib/supabase/client'
import type { CartItemWithProduct } from '@/types'

export const cartApi = createApi({
  reducerPath: 'cartApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
  }),
  tagTypes: ['Cart'],
  endpoints: (builder) => ({
    getCart: builder.query<CartItemWithProduct[], void>({
      queryFn: async () => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        // Return empty array if no user instead of error - this is expected for unauthenticated users
        if (authError || !user) {
          return { data: [] }
        }

        const { data: cartItems, error } = await supabase
          .from('cart_items')
          .select(`
            *,
            product:products(*),
            variant:product_variants(*)
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }

        const itemsWithProducts = await Promise.all(
          (cartItems || []).map(async (item: any) => {
            const { data: images } = await supabase
              .from('product_images')
              .select('*')
              .eq('product_id', item.product_id)
              .order('display_order')
              .limit(1)

            return {
              ...item,
              product: {
                ...item.product,
                product_images: images || [],
              },
            } as CartItemWithProduct
          })
        )

        return { data: itemsWithProducts }
      },
      providesTags: ['Cart'],
    }),
    addToCart: builder.mutation<
      CartItemWithProduct,
      { product_id: string; variant_id?: string; quantity: number }
    >({
      queryFn: async (params) => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        // Check if item already exists
        const { data: existing } = await supabase
          .from('cart_items')
          .select('*')
          .eq('user_id', user.id)
          .eq('product_id', params.product_id)
          .eq('variant_id', params.variant_id || null)
          .single()

        if (existing) {
          const { data, error } = await supabase
            .from('cart_items')
            .update({ quantity: existing.quantity + params.quantity })
            .eq('id', existing.id)
            .select()
            .single()

          if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
          return { data: data as any }
        }

        const { data, error } = await supabase
          .from('cart_items')
          .insert({
            user_id: user.id,
            product_id: params.product_id,
            variant_id: params.variant_id || null,
            quantity: params.quantity,
          })
          .select()
          .single()

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as any }
      },
      invalidatesTags: ['Cart'],
    }),
    updateCartItem: builder.mutation<CartItemWithProduct, { id: string; quantity: number }>({
      queryFn: async (params) => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        const { data, error } = await supabase
          .from('cart_items')
          .update({ quantity: params.quantity })
          .eq('id', params.id)
          .eq('user_id', user.id)
          .select()
          .single()

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as any }
      },
      invalidatesTags: ['Cart'],
    }),
    removeFromCart: builder.mutation<{ success: boolean }, string>({
      queryFn: async (id) => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        const { error } = await supabase
          .from('cart_items')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id)

        if (error) {
          return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        }
        
        // Return success object
        return { data: { success: true } }
      },
      invalidatesTags: ['Cart'],
    }),
    clearCart: builder.mutation<{ success: boolean }, void>({
      queryFn: async () => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        const { error } = await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user.id)

        if (error) {
          return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        }
        
        // Return success object
        return { data: { success: true } }
      },
      invalidatesTags: ['Cart'],
    }),
  }),
})

export const {
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
  useClearCartMutation,
} = cartApi
