import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import productsReducer from './slices/productsSlice'
import cartReducer from './slices/cartSlice'
import ordersReducer from './slices/ordersSlice'
import adminReducer from './slices/adminSlice'
import { productsApi } from './api/productsApi'
import { cartApi } from './api/cartApi'
import { ordersApi } from './api/ordersApi'
import { adminApi } from './api/adminApi'

export const makeStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      products: productsReducer,
      cart: cartReducer,
      orders: ordersReducer,
      admin: adminReducer,
      [productsApi.reducerPath]: productsApi.reducer,
      [cartApi.reducerPath]: cartApi.reducer,
      [ordersApi.reducerPath]: ordersApi.reducer,
      [adminApi.reducerPath]: adminApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        productsApi.middleware,
        cartApi.middleware,
        ordersApi.middleware,
        adminApi.middleware
      ),
  })
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
