import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(255),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().optional(),
  short_description: z.string().max(500).optional(),
  sku: z.string().min(1, 'SKU is required'),
  price: z.number().positive('Price must be positive'),
  compare_at_price: z.number().positive().optional().nullable(),
  cost_price: z.number().positive().optional().nullable(),
  stock_quantity: z.number().int().min(0, 'Stock quantity must be non-negative'),
  low_stock_threshold: z.number().int().min(0, 'Low stock threshold must be non-negative'),
  weight: z.number().positive().optional().nullable(),
  dimensions: z.record(z.string(), z.any()).optional().nullable(),
  status: z.enum(['draft', 'active', 'archived']),
  featured: z.boolean(),
  category_id: z.string().uuid().optional().nullable(),
})

export const orderSchema = z.object({
  shipping_address: z.object({
    fullName: z.string().min(1),
    address: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    zipCode: z.string().min(1),
    country: z.string().min(1),
    phone: z.string().min(1),
  }),
  billing_address: z.object({
    fullName: z.string().min(1),
    address: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    zipCode: z.string().min(1),
    country: z.string().min(1),
  }),
  payment_intent_id: z.string().min(1),
  coupon_code: z.string().optional(),
})

export const profileSchema = z.object({
  full_name: z.string().max(255).optional().nullable(),
  phone: z.string().max(20).optional().nullable(),
  address: z.record(z.string(), z.any()).optional().nullable(),
})

export const couponSchema = z.object({
  code: z.string().min(1).max(50),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().positive(),
  min_purchase: z.number().positive().optional().nullable(),
  max_discount: z.number().positive().optional().nullable(),
  usage_limit: z.number().int().positive().optional().nullable(),
  valid_from: z.string().datetime(),
  valid_until: z.string().datetime(),
  active: z.boolean(),
})

export const reviewSchema = z.object({
  product_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1).max(255),
  comment: z.string().min(1).max(2000),
})
