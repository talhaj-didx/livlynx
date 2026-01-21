import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { Product, Category, ProductWithImages, FilterState } from '@/types'

interface ProductsState {
  products: Product[]
  featuredProducts: Product[]
  currentProduct: ProductWithImages | null
  categories: Category[]
  filters: FilterState
  loading: boolean
  error: string | null
}

const initialState: ProductsState = {
  products: [],
  featuredProducts: [],
  currentProduct: null,
  categories: [],
  filters: {
    category: null,
    minPrice: null,
    maxPrice: null,
    rating: null,
    search: '',
    sortBy: 'newest',
  },
  loading: false,
  error: null,
}

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload
    },
    setFeaturedProducts: (state, action: PayloadAction<Product[]>) => {
      state.featuredProducts = action.payload
    },
    setCurrentProduct: (state, action: PayloadAction<ProductWithImages | null>) => {
      state.currentProduct = action.payload
    },
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload
    },
    setFilters: (state, action: PayloadAction<Partial<FilterState>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
  },
})

export const { setProducts, setFeaturedProducts, setCurrentProduct, setCategories, setFilters, setLoading, setError } = productsSlice.actions
export default productsSlice.reducer
