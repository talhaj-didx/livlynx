# Setup Guide - Next Steps

Follow these steps to get your e-commerce platform up and running:

## Step 1: Configure Environment Variables

1. Open `.env.local` file
2. Fill in your credentials:

   **Supabase:**
   - Go to https://app.supabase.com
   - Create a new project or select existing one
   - Go to Settings → API
   - Copy `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - Copy `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   **Stripe:**
   - Go to https://dashboard.stripe.com
   - Go to Developers → API keys
   - Copy `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - Copy `Secret key` → `STRIPE_SECRET_KEY`

## Step 2: Set Up Supabase Database

### 2.1 Create Tables

Go to your Supabase project → SQL Editor and run the following SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE user_role AS ENUM ('customer', 'admin', 'staff');
CREATE TYPE product_status AS ENUM ('draft', 'active', 'archived');
CREATE TYPE order_status AS ENUM ('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
CREATE TYPE coupon_type AS ENUM ('percentage', 'fixed');
CREATE TYPE review_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE inventory_log_type AS ENUM ('sale', 'restock', 'adjustment', 'return');

-- Profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role DEFAULT 'customer',
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  address JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  parent_id UUID REFERENCES categories(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  short_description TEXT,
  sku TEXT NOT NULL UNIQUE,
  price DECIMAL(10, 2) NOT NULL,
  compare_at_price DECIMAL(10, 2),
  cost_price DECIMAL(10, 2),
  stock_quantity INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10,
  weight DECIMAL(10, 2),
  dimensions JSONB,
  status product_status DEFAULT 'draft',
  featured BOOLEAN DEFAULT FALSE,
  category_id UUID REFERENCES categories(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product images table
CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product variants table
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  price DECIMAL(10, 2),
  stock_quantity INTEGER DEFAULT 0,
  attributes JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cart items table
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  status order_status DEFAULT 'pending',
  subtotal DECIMAL(10, 2) NOT NULL,
  tax DECIMAL(10, 2) NOT NULL,
  shipping DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  payment_status payment_status DEFAULT 'pending',
  payment_method TEXT,
  payment_intent_id TEXT,
  shipping_address JSONB NOT NULL,
  billing_address JSONB NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  product_name TEXT NOT NULL,
  product_sku TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Coupons table
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  type coupon_type NOT NULL,
  value DECIMAL(10, 2) NOT NULL,
  min_purchase DECIMAL(10, 2),
  max_discount DECIMAL(10, 2),
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  valid_from TIMESTAMPTZ NOT NULL,
  valid_until TIMESTAMPTZ NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews table
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT NOT NULL,
  comment TEXT NOT NULL,
  verified_purchase BOOLEAN DEFAULT FALSE,
  status review_status DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory logs table
CREATE TABLE inventory_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  type inventory_log_type NOT NULL,
  quantity_change INTEGER NOT NULL,
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  reason TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_featured ON products(featured);
CREATE INDEX idx_cart_items_user ON cart_items(user_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_reviews_product ON reviews(product_id);
CREATE INDEX idx_reviews_status ON reviews(status);
```

### 2.2 Set Up Row Level Security (RLS)

Run the RLS policies from `docs/RLS_POLICIES.md` in your Supabase SQL Editor.

### 2.3 Create Storage Bucket

1. Go to Storage in your Supabase dashboard
2. Click "New bucket"
3. Name it: `product-images`
4. Set it to **Public bucket**
5. Click "Create bucket"

### 2.4 Set Up Profile Auto-Creation (IMPORTANT)

**You must run this SQL to automatically create profiles when users sign up:**

Go to your Supabase SQL Editor and run the script from `docs/fix_profile_creation.sql`. This creates a database trigger that automatically creates a profile for new users, bypassing RLS policies.

**Why use a trigger?**
- Automatically creates profiles when users sign up
- Bypasses RLS because it runs with SECURITY DEFINER privileges
- More reliable than client-side profile creation
- Prevents "new row violates row-level security policy" errors

### 2.5 Create Admin User

1. Go to Authentication → Users in Supabase
2. Create a new user with email/password
3. Note the user ID
4. Run this SQL to make them admin:

```sql
UPDATE profiles 
SET role = 'admin' 
WHERE id = 'YOUR_USER_ID_HERE';
```

**Note:** If you didn't set up the trigger (step 2.4), you'll also need to run the INSERT policy from `docs/fix_profiles_insert_policy.sql` to allow users to create their own profiles.

## Step 3: Test the Application

1. Start the development server:
```bash
npm run dev
```

2. Open http://localhost:3000

3. Test the following:
   - ✅ Register a new account
   - ✅ Login
   - ✅ Browse products (add some test products via SQL or admin panel)
   - ✅ Add products to cart
   - ✅ Checkout process
   - ✅ Admin panel access

## Step 4: Add Sample Data (Optional)

You can add sample categories and products via SQL:

```sql
-- Add sample category
INSERT INTO categories (name, slug, description) 
VALUES ('Electronics', 'electronics', 'Electronic products');

-- Add sample product
INSERT INTO products (name, slug, description, short_description, sku, price, stock_quantity, status, featured, category_id)
VALUES (
  'Sample Product',
  'sample-product',
  'This is a sample product description',
  'Short description',
  'SKU-001',
  99.99,
  100,
  'active',
  true,
  (SELECT id FROM categories WHERE slug = 'electronics' LIMIT 1)
);
```

## Step 5: Verify Everything Works

- [ ] Environment variables are set
- [ ] Database tables are created
- [ ] RLS policies are applied
- [ ] Storage bucket is created
- [ ] Admin user exists
- [ ] Application runs without errors
- [ ] Can register/login
- [ ] Can access admin panel
- [ ] Can create products
- [ ] Can add to cart
- [ ] Stripe checkout works (test mode)

## Troubleshooting

### Common Issues:

1. **"Invalid API key" errors:**
   - Check your `.env.local` file has correct values
   - Restart the dev server after changing env vars

2. **"Table doesn't exist" errors:**
   - Make sure you ran all the SQL migrations
   - Check table names match exactly

3. **"Permission denied" errors:**
   - Verify RLS policies are set up correctly
   - Check user role in profiles table

4. **Stripe errors:**
   - Make sure you're using test mode keys
   - Check Stripe dashboard for error logs

## Next Steps After Setup

1. Customize the design/branding
2. Add more product categories
3. Configure email templates (Supabase Auth)
4. Set up webhooks for Stripe (for production)
5. Add analytics tracking
6. Optimize images and performance
7. Set up production deployment
