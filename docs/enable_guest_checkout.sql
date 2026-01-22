-- Migration to enable guest checkout
-- This makes user_id nullable in the orders table to support guest orders

-- Step 1: Make user_id nullable in orders table
ALTER TABLE orders 
ALTER COLUMN user_id DROP NOT NULL;

-- Step 2: Add email column to orders table for guest orders (optional but recommended)
-- This allows us to track guest orders by email
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS customer_email TEXT;

-- Step 3: Create index on customer_email for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);

-- Step 4: Update RLS policies to allow guest orders
-- Note: Adjust these policies based on your security requirements

-- Allow users to view their own orders
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
CREATE POLICY "Users can view own orders" ON orders
  FOR SELECT
  USING (
    auth.uid() = user_id OR 
    (user_id IS NULL AND customer_email = (SELECT email FROM auth.users WHERE id = auth.uid())::text)
  );

-- Allow service role to insert orders (for guest checkout via API)
-- Note: This is handled by service role key, not RLS policy
-- But we should allow authenticated users to create orders
DROP POLICY IF EXISTS "Users can create orders" ON orders;
CREATE POLICY "Users can create orders" ON orders
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id OR 
    user_id IS NULL -- Allow guest orders
  );

-- Note: After running this migration, guest checkout will work
-- Guest orders will have user_id = NULL and customer_email set
