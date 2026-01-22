import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { createClient } from '@/lib/supabase/client'
import type { Product, Order, Profile, DashboardStats, Coupon } from '@/types'

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
  }),
  tagTypes: ['Admin', 'Product', 'Order', 'User', 'Coupon'],
  endpoints: (builder) => ({
    getDashboardStats: builder.query<DashboardStats, void>({
      queryFn: async () => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        // Check admin role
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profile?.role !== 'admin') {
          return { error: { status: 'CUSTOM_ERROR', error: 'Unauthorized' } }
        }

        // Get stats
        const { data: orders } = await supabase
          .from('orders')
          .select('total, status, payment_status')

        const { data: customers } = await supabase.from('profiles').select('id').eq('role', 'customer')

        const { data: allProducts } = await supabase
          .from('products')
          .select('*')
          .eq('status', 'active')
        
        // Filter low stock products in JavaScript since Supabase JS doesn't support column-to-column comparison
        const lowStockProducts = allProducts?.filter(
          (product) => product.stock_quantity <= product.low_stock_threshold
        ) || []

        const { data: recentOrders } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10)

        const totalRevenue = orders?.filter((o) => o.payment_status === 'paid').reduce((sum, o) => sum + o.total, 0) || 0
        const totalOrders = orders?.length || 0
        const totalCustomers = customers?.length || 0

        // Get top products
        const { data: topProductsData } = await supabase
          .from('order_items')
          .select('product_id, quantity, product:products(*)')
          .limit(100)

        const productSales = new Map<string, { product: Product; totalSold: number }>()
        topProductsData?.forEach((item: any) => {
          const current = productSales.get(item.product_id) || { product: item.product, totalSold: 0 }
          current.totalSold += item.quantity
          productSales.set(item.product_id, current)
        })

        const topProducts = Array.from(productSales.values())
          .sort((a, b) => b.totalSold - a.totalSold)
          .slice(0, 5)
          .map((item) => item.product)

        return {
          data: {
            totalRevenue,
            totalOrders,
            totalCustomers,
            lowStockCount: lowStockProducts?.length || 0,
            recentOrders: (recentOrders as Order[]) || [],
            topProducts: topProducts || [],
          },
        }
      },
      providesTags: ['Admin'],
    }),
    getProducts: builder.query<Product[], { search?: string; status?: string }>({
      queryFn: async (params) => {
        const supabase = createClient()
        let query = supabase.from('products').select('*')

        if (params.search) {
          query = query.or(`name.ilike.%${params.search}%,sku.ilike.%${params.search}%`)
        }
        if (params.status) {
          query = query.eq('status', params.status)
        }

        const { data, error } = await query.order('created_at', { ascending: false })

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Product[] }
      },
      providesTags: ['Product'],
    }),
    createProduct: builder.mutation<Product, Partial<Product>>({
      queryFn: async (product) => {
        const supabase = createClient()
        const { data, error } = await supabase.from('products').insert(product).select().single()

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Product }
      },
      invalidatesTags: ['Product'],
    }),
    updateProduct: builder.mutation<Product, { id: string; updates: Partial<Product> }>({
      queryFn: async ({ id, updates }) => {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('products')
          .update(updates)
          .eq('id', id)
          .select()
          .single()

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Product }
      },
      invalidatesTags: (result, error, { id }) => [{ type: 'Product', id }],
    }),
    deleteProduct: builder.mutation<void, string>({
      queryFn: async (id) => {
        const supabase = createClient()
        const { error } = await supabase.from('products').delete().eq('id', id)

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: undefined }
      },
      invalidatesTags: ['Product'],
    }),
    getOrders: builder.query<Order[], { status?: string; search?: string }>({
      queryFn: async (params) => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        // Check admin role
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profile?.role !== 'admin') {
          return { error: { status: 'CUSTOM_ERROR', error: 'Unauthorized' } }
        }

        // Use admin client to bypass RLS and see all orders including guest orders
        const { createAdminClient } = await import('@/lib/supabase/admin')
        const adminSupabase = createAdminClient()
        
        let query = adminSupabase.from('orders').select('*')

        if (params.status) {
          query = query.eq('status', params.status)
        }
        if (params.search) {
          query = query.or(`order_number.ilike.%${params.search}%,customer_email.ilike.%${params.search}%`)
        }

        const { data, error } = await query.order('created_at', { ascending: false })

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Order[] }
      },
      providesTags: ['Order'],
    }),
    updateOrderStatus: builder.mutation<Order, { id: string; status: Order['status'] }>({
      queryFn: async (params) => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        // Check admin role
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profile?.role !== 'admin') {
          return { error: { status: 'CUSTOM_ERROR', error: 'Unauthorized' } }
        }

        const { data, error } = await supabase
          .from('orders')
          .update({ status: params.status })
          .eq('id', params.id)
          .select()
          .single()

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Order }
      },
      invalidatesTags: (result, error, params) => [{ type: 'Order', id: params.id }, 'Admin'],
    }),
    getUsers: builder.query<Profile[], void>({
      queryFn: async () => {
        const supabase = createClient()
        const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Profile[] }
      },
      providesTags: ['User'],
    }),
    updateUserRole: builder.mutation<Profile, { id: string; role: Profile['role'] }>({
      queryFn: async ({ id, role }) => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          return { error: { status: 'CUSTOM_ERROR', error: authError?.message || 'Not authenticated' } }
        }

        const { data, error } = await supabase
          .from('profiles')
          .update({ role })
          .eq('id', id)
          .select()
          .single()

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Profile }
      },
      invalidatesTags: ['User'],
    }),
  }),
})

export const {
  useGetDashboardStatsQuery,
  useGetProductsQuery: useAdminGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetOrdersQuery: useAdminGetOrdersQuery,
  useUpdateOrderStatusMutation,
  useGetUsersQuery,
  useUpdateUserRoleMutation,
} = adminApi
