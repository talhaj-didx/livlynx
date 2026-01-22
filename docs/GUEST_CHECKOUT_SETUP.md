# Guest Checkout Setup Guide

## Overview
Guest checkout has been implemented to allow customers to complete purchases without creating an account.

## Required Setup Steps

### 1. Environment Variables
Add the following to your `.env.local` file:

```env
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

**Where to find it:**
- Go to your Supabase project dashboard
- Navigate to Settings → API
- Copy the "service_role" key (NOT the anon key)
- ⚠️ **Keep this secret!** Never expose it in client-side code.

### 2. Database Migration
Run the SQL migration in `docs/enable_guest_checkout.sql`:

1. Open Supabase SQL Editor
2. Copy and paste the contents of `docs/enable_guest_checkout.sql`
3. Execute the migration

This will:
- Make `user_id` nullable in the `orders` table
- Add `customer_email` column for tracking guest orders
- Update RLS policies to allow guest orders

### 3. Fix RLS Warnings
Run the SQL migration in `docs/fix_rls_for_guest_checkout.sql`:

1. Open Supabase SQL Editor
2. Copy and paste the contents of `docs/fix_rls_for_guest_checkout.sql`
3. Execute the migration

This will:
- Fix RLS policies for products, profiles, and cart_items
- Allow public access to active products (for guest browsing)
- Resolve "Auth RLS Initialization Plan" warnings

## How It Works

### Guest Cart
- Guest cart items are stored in `localStorage`
- Cart persists across browser sessions
- When user logs in, guest cart can be merged with account cart (future enhancement)

### Guest Checkout Flow
1. User adds items to cart (stored in localStorage)
2. User proceeds to checkout
3. System detects no authentication
4. User enters email address
5. Payment intent is created via `/api/create-guest-payment-intent`
6. User completes payment
7. Order is created via `/api/create-guest-order` with:
   - `user_id = NULL` (for new guests)
   - `user_id = existing_user_id` (if email matches existing account)
   - `customer_email = email` (for tracking)

### Order Tracking
- Guest orders are tracked by `customer_email`
- If guest later creates an account with the same email, orders can be linked
- Orders can be looked up by order number or email

## Testing Guest Checkout

1. **Clear your browser's localStorage** (or use incognito mode)
2. **Add items to cart** (without logging in)
3. **Go to checkout**
4. **Enter email address**
5. **Complete payment**
6. **Verify order is created** in Supabase dashboard

## Troubleshooting

### "Auth session is missing" error
- ✅ **Fixed**: APIs now use service role key to bypass RLS
- Make sure `SUPABASE_SERVICE_ROLE_KEY` is set in `.env.local`

### "RLS policy violation" errors
- ✅ **Fixed**: Run `docs/fix_rls_for_guest_checkout.sql`
- Verify RLS policies are properly configured

### "Payment intent already succeeded" error
- ✅ **Fixed**: Added error handling to detect already-confirmed payments
- System will now create order even if payment was already confirmed

### Products not loading for guests
- Run the RLS fix migration
- Verify products table has "Public can view active products" policy

## Next Steps (Future Enhancements)

1. **Merge guest cart on login** - When user logs in, merge localStorage cart with account cart
2. **Order lookup by email** - Allow guests to look up orders using email + order number
3. **Account creation from guest order** - Offer to create account after guest checkout
4. **Guest cart sync** - Sync guest cart to server for cross-device access
