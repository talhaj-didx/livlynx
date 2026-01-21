import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { Order, OrderWithItems } from '@/types'

interface OrdersState {
  orders: Order[]
  currentOrder: OrderWithItems | null
  loading: boolean
  error: string | null
}

const initialState: OrdersState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
}

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setOrders: (state, action: PayloadAction<Order[]>) => {
      state.orders = action.payload
    },
    addOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload)
    },
    setCurrentOrder: (state, action: PayloadAction<OrderWithItems | null>) => {
      state.currentOrder = action.payload
    },
    updateOrder: (state, action: PayloadAction<Order>) => {
      const index = state.orders.findIndex((order) => order.id === action.payload.id)
      if (index !== -1) {
        state.orders[index] = action.payload
      }
      if (state.currentOrder?.id === action.payload.id) {
        state.currentOrder = { ...state.currentOrder, ...action.payload }
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
  },
})

export const { setOrders, addOrder, setCurrentOrder, updateOrder, setLoading, setError } = ordersSlice.actions
export default ordersSlice.reducer
