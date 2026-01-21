import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { CartItemWithProduct } from '@/types'

interface CartState {
  items: CartItemWithProduct[]
  total: number
  itemCount: number
  loading: boolean
}

const initialState: CartState = {
  items: [],
  total: 0,
  itemCount: 0,
  loading: false,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartItems: (state, action: PayloadAction<CartItemWithProduct[]>) => {
      state.items = action.payload
      state.itemCount = action.payload.reduce((sum, item) => sum + item.quantity, 0)
      state.total = action.payload.reduce((sum, item) => {
        const price = item.variant?.price ?? item.product.price
        return sum + price * item.quantity
      }, 0)
    },
    addItem: (state, action: PayloadAction<CartItemWithProduct>) => {
      const existingItem = state.items.find(
        (item) => item.product_id === action.payload.product_id && item.variant_id === action.payload.variant_id
      )
      if (existingItem) {
        existingItem.quantity += action.payload.quantity
      } else {
        state.items.push(action.payload)
      }
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
      state.total = state.items.reduce((sum, item) => {
        const price = item.variant?.price ?? item.product.price
        return sum + price * item.quantity
      }, 0)
    },
    updateItemQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find((item) => item.id === action.payload.id)
      if (item) {
        item.quantity = action.payload.quantity
        state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
        state.total = state.items.reduce((sum, item) => {
          const price = item.variant?.price ?? item.product.price
          return sum + price * item.quantity
        }, 0)
      }
    },
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
      state.total = state.items.reduce((sum, item) => {
        const price = item.variant?.price ?? item.product.price
        return sum + price * item.quantity
      }, 0)
    },
    clearCart: (state) => {
      state.items = []
      state.total = 0
      state.itemCount = 0
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
  },
})

export const { setCartItems, addItem, updateItemQuantity, removeItem, clearCart, setLoading } = cartSlice.actions
export default cartSlice.reducer
