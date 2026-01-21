import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { DashboardStats, Order, Product } from '@/types'

interface AdminState {
  dashboardStats: DashboardStats | null
  recentOrders: Order[]
  lowStockProducts: Product[]
  loading: boolean
}

const initialState: AdminState = {
  dashboardStats: null,
  recentOrders: [],
  lowStockProducts: [],
  loading: false,
}

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    setDashboardStats: (state, action: PayloadAction<DashboardStats>) => {
      state.dashboardStats = action.payload
    },
    setRecentOrders: (state, action: PayloadAction<Order[]>) => {
      state.recentOrders = action.payload
    },
    setLowStockProducts: (state, action: PayloadAction<Product[]>) => {
      state.lowStockProducts = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
  },
})

export const { setDashboardStats, setRecentOrders, setLowStockProducts, setLoading } = adminSlice.actions
export default adminSlice.reducer
