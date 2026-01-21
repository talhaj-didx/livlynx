import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { createClient } from '@/lib/supabase/client'
import type { Order, OrderWithItems } from '@/types'

export const ordersApi = createApi({
  reducerPath: 'ordersApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
  }),
  tagTypes: ['Order', 'Cart'],
  endpoints: (builder) => ({
    getOrders: builder.query<Order[], void>({
      queryFn: async () => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Order[] }
      },
      providesTags: ['Order'],
    }),
    getOrder: builder.query<OrderWithItems, string>({
      queryFn: async (orderId) => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        const { data: order, error: orderError } = await supabase
          .from('orders')
          .select('*')
          .eq('id', orderId)
          .eq('user_id', user.id)
          .single()

        if (orderError) return { error: { status: 'CUSTOM_ERROR', error: orderError.message } }

        const { data: items } = await supabase
          .from('order_items')
          .select(`
            *,
            product:products(*),
            variant:product_variants(*)
          `)
          .eq('order_id', orderId)

        return {
          data: {
            ...order,
            order_items: (items || []).map((item: any) => ({
              ...item,
              product: item.product,
              variant: item.variant || undefined,
            })),
          } as OrderWithItems,
        }
      },
      providesTags: (result, error, orderId) => [{ type: 'Order', id: orderId }],
    }),
    createOrder: builder.mutation<
      Order,
      {
        shipping_address: any
        billing_address: any
        payment_intent_id: string
        coupon_code?: string
      }
    >({
      queryFn: async (params) => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        // Get cart items
        const { data: cartItems } = await supabase
          .from('cart_items')
          .select(`
            *,
            product:products(*),
            variant:product_variants(*)
          `)
          .eq('user_id', user.id)

        if (!cartItems || cartItems.length === 0) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Cart is empty' } }
        }

        // Calculate totals
        let subtotal = 0
        const orderItems = []

        for (const item of cartItems) {
          const price = item.variant?.price ?? item.product.price
          const itemSubtotal = price * item.quantity
          subtotal += itemSubtotal

          orderItems.push({
            product_id: item.product_id,
            variant_id: item.variant_id,
            product_name: item.product.name,
            product_sku: item.variant?.sku ?? item.product.sku,
            quantity: item.quantity,
            price: price,
            subtotal: itemSubtotal,
          })
        }

        // Apply coupon if provided
        let discount = 0
        if (params.coupon_code) {
          const { data: coupon } = await supabase
            .from('coupons')
            .select('*')
            .eq('code', params.coupon_code)
            .eq('active', true)
            .single()

          if (coupon && new Date(coupon.valid_until) > new Date()) {
            if (coupon.type === 'percentage') {
              discount = (subtotal * coupon.value) / 100
              if (coupon.max_discount) {
                discount = Math.min(discount, coupon.max_discount)
              }
            } else {
              discount = coupon.value
            }
          }
        }

        const tax = subtotal * 0.1 // 10% tax (adjust as needed)
        const shipping = 10 // Fixed shipping (adjust as needed)
        const total = subtotal + tax + shipping - discount

        // Generate order number
        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

        // Create order
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .insert({
            order_number: orderNumber,
            user_id: user.id,
            status: 'pending',
            subtotal,
            tax,
            shipping,
            discount,
            total,
            payment_status: 'pending',
            payment_method: 'stripe',
            payment_intent_id: params.payment_intent_id,
            shipping_address: params.shipping_address,
            billing_address: params.billing_address,
          })
          .select()
          .single()

        if (orderError) return { error: { status: 'CUSTOM_ERROR', error: orderError.message } }

        // Create order items
        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItems.map((item) => ({ ...item, order_id: order.id })))

        if (itemsError) return { error: { status: 'CUSTOM_ERROR', error: itemsError.message } }

        // Clear cart
        await supabase.from('cart_items').delete().eq('user_id', user.id)

        return { data: order as Order }
      },
      invalidatesTags: ['Order', 'Cart'],
    }),
    updateOrderStatus: builder.mutation<Order, { id: string; status: Order['status'] }>({
      queryFn: async (params) => {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('orders')
          .update({ status: params.status })
          .eq('id', params.id)
          .select()
          .single()

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Order }
      },
      invalidatesTags: (result, error, params) => [{ type: 'Order', id: params.id }],
    }),
  }),
})

export const {
  useGetOrdersQuery,
  useGetOrderQuery,
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
} = ordersApi
