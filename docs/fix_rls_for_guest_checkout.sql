-- Fix RLS policies to support guest checkout and resolve warnings
-- Run this in your Supabase SQL Editor

-- ============================================
-- 1. FIX PRODUCTS TABLE RLS
-- ============================================
-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Anyone can view active products" ON products;
DROP POLICY IF EXISTS "Authenticated users can view all products" ON products;

-- Create a single policy that allows everyone (including guests) to view active products
CREATE POLICY "Public can view active products"
  ON products FOR SELECT
  USING (status = 'active');

-- Authenticated users can view all products (including drafts)
CREATE POLICY "Authenticated users can view all products"
  ON products FOR SELECT
  USING (auth.role() = 'authenticated');

-- ============================================
-- 2. FIX PROFILES TABLE RLS
-- ============================================
-- Allow service role to query profiles by email (for guest checkout)
-- This is handled by service role key, but we need to ensure policies don't block it
-- The existing policies are fine, but we need to ensure they're properly set up

-- Ensure profiles can be queried by email for guest order linking
-- Service role bypasses RLS, so this is mainly for documentation

-- ============================================
-- 3. FIX CART_ITEMS TABLE RLS
-- ============================================
-- Cart items are user-specific, so current policies are fine
-- But ensure they're properly enabled
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. FIX ORDERS TABLE RLS FOR GUEST CHECKOUT
-- ============================================
-- Update orders policies to allow guest orders (user_id = NULL)
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
DROP POLICY IF EXISTS "Users can insert own orders" ON orders;

-- Users can view their own orders
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (
    auth.uid() = user_id OR
    (user_id IS NULL AND customer_email IS NOT NULL) -- Allow viewing guest orders by email (handled via API)
  );

-- Users can insert their own orders
CREATE POLICY "Users can insert own orders"
  ON orders FOR INSERT
  WITH CHECK (
    auth.uid() = user_id OR
    user_id IS NULL -- Allow guest orders
  );

-- ============================================
-- 5. FIX PRODUCT_VARIANTS TABLE RLS
-- ============================================
-- Ensure variants are publicly readable
DROP POLICY IF EXISTS "Anyone can view product variants" ON product_variants;

CREATE POLICY "Public can view product variants"
  ON product_variants FOR SELECT
  USING (true);

-- ============================================
-- 6. VERIFY RLS IS ENABLED
-- ============================================
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- ============================================
-- NOTES:
-- ============================================
-- 1. Guest checkout APIs use service role key (via server-side createClient)
--    which bypasses RLS, so they can create orders with user_id = NULL
-- 2. Public product viewing is now properly configured
-- 3. The "Auth RLS Initialization Plan" warnings should disappear after
--    running this migration and ensuring all tables have proper policies
