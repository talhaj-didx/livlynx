-- Fix RLS policies to allow admins to view all orders including guest orders
-- Run this in your Supabase SQL Editor

-- ============================================
-- 1. ADD ADMIN POLICY FOR ORDERS
-- ============================================
-- Allow admins to view all orders (including guest orders with user_id = NULL)
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;

CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- 2. ADD ADMIN POLICY FOR ORDER ITEMS
-- ============================================
-- Allow admins to view all order items
DROP POLICY IF EXISTS "Admins can view all order items" ON order_items;

CREATE POLICY "Admins can view all order items"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- 3. VERIFY RLS IS ENABLED
-- ============================================
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- ============================================
-- NOTES:
-- ============================================
-- 1. This policy allows users with role = 'admin' in the profiles table
--    to view all orders, including guest orders (where user_id IS NULL)
-- 2. The admin API endpoint uses the admin client (service role) which
--    bypasses RLS, but this policy ensures the client-side queries work too
-- 3. Guest orders are identified by user_id = NULL and customer_email IS NOT NULL
