export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: 'customer' | 'admin' | 'staff'
          full_name: string | null
          phone: string | null
          avatar_url: string | null
          address: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          role?: 'customer' | 'admin' | 'staff'
          full_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          address?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          role?: 'customer' | 'admin' | 'staff'
          full_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          address?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          image_url: string | null
          parent_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          image_url?: string | null
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          image_url?: string | null
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          short_description: string | null
          sku: string
          price: number
          compare_at_price: number | null
          cost_price: number | null
          stock_quantity: number
          low_stock_threshold: number
          weight: number | null
          dimensions: Json | null
          status: 'draft' | 'active' | 'archived'
          featured: boolean
          category_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          short_description?: string | null
          sku: string
          price: number
          compare_at_price?: number | null
          cost_price?: number | null
          stock_quantity?: number
          low_stock_threshold?: number
          weight?: number | null
          dimensions?: Json | null
          status?: 'draft' | 'active' | 'archived'
          featured?: boolean
          category_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          short_description?: string | null
          sku?: string
          price?: number
          compare_at_price?: number | null
          cost_price?: number | null
          stock_quantity?: number
          low_stock_threshold?: number
          weight?: number | null
          dimensions?: Json | null
          status?: 'draft' | 'active' | 'archived'
          featured?: boolean
          category_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          image_url: string
          alt_text: string | null
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          image_url: string
          alt_text?: string | null
          display_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          image_url?: string
          alt_text?: string | null
          display_order?: number
          created_at?: string
        }
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          sku: string
          name: string
          price: number | null
          stock_quantity: number
          attributes: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          sku: string
          name: string
          price?: number | null
          stock_quantity?: number
          attributes: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          sku?: string
          name?: string
          price?: number | null
          stock_quantity?: number
          attributes?: Json
          created_at?: string
          updated_at?: string
        }
      }
      cart_items: {
        Row: {
          id: string
          user_id: string
          product_id: string
          variant_id: string | null
          quantity: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          variant_id?: string | null
          quantity?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          variant_id?: string | null
          quantity?: number
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          order_number: string
          user_id: string
          status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal: number
          tax: number
          shipping: number
          discount: number
          total: number
          payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
          payment_method: string | null
          payment_intent_id: string | null
          shipping_address: Json
          billing_address: Json
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_number: string
          user_id: string
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal: number
          tax: number
          shipping: number
          discount: number
          total: number
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded'
          payment_method?: string | null
          payment_intent_id?: string | null
          shipping_address: Json
          billing_address: Json
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_number?: string
          user_id?: string
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal?: number
          tax?: number
          shipping?: number
          discount?: number
          total?: number
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded'
          payment_method?: string | null
          payment_intent_id?: string | null
          shipping_address?: Json
          billing_address?: Json
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          variant_id: string | null
          product_name: string
          product_sku: string
          quantity: number
          price: number
          subtotal: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          variant_id?: string | null
          product_name: string
          product_sku: string
          quantity: number
          price: number
          subtotal: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          variant_id?: string | null
          product_name?: string
          product_sku?: string
          quantity?: number
          price?: number
          subtotal?: number
          created_at?: string
        }
      }
      coupons: {
        Row: {
          id: string
          code: string
          type: 'percentage' | 'fixed'
          value: number
          min_purchase: number | null
          max_discount: number | null
          usage_limit: number | null
          used_count: number
          valid_from: string
          valid_until: string
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          code: string
          type: 'percentage' | 'fixed'
          value: number
          min_purchase?: number | null
          max_discount?: number | null
          usage_limit?: number | null
          used_count?: number
          valid_from: string
          valid_until: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          code?: string
          type?: 'percentage' | 'fixed'
          value?: number
          min_purchase?: number | null
          max_discount?: number | null
          usage_limit?: number | null
          used_count?: number
          valid_from?: string
          valid_until?: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          product_id: string
          user_id: string
          order_id: string | null
          rating: number
          title: string
          comment: string
          verified_purchase: boolean
          status: 'pending' | 'approved' | 'rejected'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          user_id: string
          order_id?: string | null
          rating: number
          title: string
          comment: string
          verified_purchase?: boolean
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          user_id?: string
          order_id?: string | null
          rating?: number
          title?: string
          comment?: string
          verified_purchase?: boolean
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          updated_at?: string
        }
      }
      inventory_logs: {
        Row: {
          id: string
          product_id: string
          variant_id: string | null
          type: 'sale' | 'restock' | 'adjustment' | 'return'
          quantity_change: number
          previous_quantity: number
          new_quantity: number
          reason: string | null
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          variant_id?: string | null
          type: 'sale' | 'restock' | 'adjustment' | 'return'
          quantity_change: number
          previous_quantity: number
          new_quantity: number
          reason?: string | null
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          variant_id?: string | null
          type?: 'sale' | 'restock' | 'adjustment' | 'return'
          quantity_change?: number
          previous_quantity?: number
          new_quantity?: number
          reason?: string | null
          created_by?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'customer' | 'admin' | 'staff'
      product_status: 'draft' | 'active' | 'archived'
      order_status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
      payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
      coupon_type: 'percentage' | 'fixed'
      review_status: 'pending' | 'approved' | 'rejected'
      inventory_log_type: 'sale' | 'restock' | 'adjustment' | 'return'
    }
  }
}
