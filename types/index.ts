import { Database } from './database.types'

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Product = Database['public']['Tables']['products']['Row']
export type ProductImage = Database['public']['Tables']['product_images']['Row']
export type ProductVariant = Database['public']['Tables']['product_variants']['Row']
export type CartItem = Database['public']['Tables']['cart_items']['Row']
export type Order = Database['public']['Tables']['orders']['Row']
export type OrderItem = Database['public']['Tables']['order_items']['Row']
export type Coupon = Database['public']['Tables']['coupons']['Row']
export type Review = Database['public']['Tables']['reviews']['Row']
export type InventoryLog = Database['public']['Tables']['inventory_logs']['Row']

export type ProductWithImages = Product & {
  product_images: ProductImage[]
  product_variants?: ProductVariant[]
  category?: Category
}

export type CartItemWithProduct = CartItem & {
  product: ProductWithImages
  variant?: ProductVariant
}

export type OrderWithItems = Order & {
  order_items: (OrderItem & {
    product: Product
    variant?: ProductVariant
  })[]
}

export type User = {
  id: string
  email: string
  profile?: Profile
}

export type FilterState = {
  category: string | null
  minPrice: number | null
  maxPrice: number | null
  rating: number | null
  search: string
  sortBy: 'price_asc' | 'price_desc' | 'name' | 'newest'
}

export type DashboardStats = {
  totalRevenue: number
  totalOrders: number
  totalCustomers: number
  lowStockCount: number
  recentOrders: Order[]
  topProducts: Product[]
}
