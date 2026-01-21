import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { createClient } from '@/lib/supabase/client'
import type { Product, Category, ProductWithImages } from '@/types'

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
  }),
  tagTypes: ['Product', 'Category'],
  endpoints: (builder) => ({
    getProducts: builder.query<ProductWithImages[], { category?: string; search?: string; featured?: boolean }>({
      queryFn: async (params) => {
        const supabase = createClient()
        let query = supabase
          .from('products')
          .select('*')
          .eq('status', 'active')

        if (params.category) {
          query = query.eq('category_id', params.category)
        }
        if (params.search) {
          query = query.or(`name.ilike.%${params.search}%,description.ilike.%${params.search}%`)
        }
        if (params.featured) {
          query = query.eq('featured', true)
        }

        const { data: products, error } = await query.order('created_at', { ascending: false })

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }

        // Fetch images for each product
        const productsWithImages = await Promise.all(
          (products || []).map(async (product) => {
            const { data: images } = await supabase
              .from('product_images')
              .select('*')
              .eq('product_id', product.id)
              .order('display_order')
              .limit(1) // Get first image for catalog

            return {
              ...product,
              product_images: images || [],
            } as ProductWithImages
          })
        )

        return { data: productsWithImages }
      },
      providesTags: ['Product'],
    }),
    getProduct: builder.query<ProductWithImages, string>({
      queryFn: async (slug) => {
        const supabase = createClient()
        const { data: product, error: productError } = await supabase
          .from('products')
          .select('*')
          .eq('slug', slug)
          .single()

        if (productError) return { error: { status: 'CUSTOM_ERROR', error: productError.message } }

        const { data: images } = await supabase
          .from('product_images')
          .select('*')
          .eq('product_id', product.id)
          .order('display_order')

        const { data: variants } = await supabase
          .from('product_variants')
          .select('*')
          .eq('product_id', product.id)

        const { data: category } = product.category_id
          ? await supabase.from('categories').select('*').eq('id', product.category_id).single()
          : { data: null }

        return {
          data: {
            ...product,
            product_images: images || [],
            product_variants: variants || [],
            category: category || undefined,
          } as ProductWithImages,
        }
      },
      providesTags: (result, error, slug) => [{ type: 'Product', id: slug }],
    }),
    getFeaturedProducts: builder.query<ProductWithImages[], void>({
      queryFn: async () => {
        const supabase = createClient()
        const { data: products, error } = await supabase
          .from('products')
          .select('*')
          .eq('status', 'active')
          .eq('featured', true)
          .order('created_at', { ascending: false })
          .limit(10)

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }

        // Fetch images for each product
        const productsWithImages = await Promise.all(
          (products || []).map(async (product) => {
            const { data: images } = await supabase
              .from('product_images')
              .select('*')
              .eq('product_id', product.id)
              .order('display_order')
              .limit(1) // Get first image for catalog

            return {
              ...product,
              product_images: images || [],
            } as ProductWithImages
          })
        )

        return { data: productsWithImages }
      },
      providesTags: ['Product'],
    }),
    getCategories: builder.query<Category[], void>({
      queryFn: async () => {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('name')

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Category[] }
      },
      providesTags: ['Category'],
    }),
    searchProducts: builder.query<Product[], string>({
      queryFn: async (searchTerm) => {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('status', 'active')
          .or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,sku.ilike.%${searchTerm}%`)
          .limit(20)

        if (error) return { error: { status: 'CUSTOM_ERROR', error: error.message } }
        return { data: data as Product[] }
      },
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useGetFeaturedProductsQuery,
  useGetCategoriesQuery,
  useSearchProductsQuery,
} = productsApi
