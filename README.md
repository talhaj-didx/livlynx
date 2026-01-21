# LivLynx E-commerce Platform

A full-stack e-commerce platform built with Next.js 16, Supabase, Redux Toolkit, and Stripe.

## Features

### Customer Storefront
- Product catalog with search and filters
- Product detail pages with variants
- Shopping cart functionality
- Secure checkout with Stripe
- User account management
- Order history and tracking

### Admin Panel
- Dashboard with analytics
- Product management (CRUD)
- Order management
- Inventory management
- Customer management
- Low stock alerts

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Authentication, Storage)
- **State Management**: Redux Toolkit with RTK Query
- **Payment**: Stripe
- **File Storage**: Supabase Storage

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Stripe account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd livlynx
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Fill in your Supabase and Stripe credentials in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Your Stripe publishable key
- `STRIPE_SECRET_KEY`: Your Stripe secret key

4. Set up Supabase:

   a. Create a new Supabase project
   
   b. Run the database migrations (create tables as per the schema in `types/database.types.ts`)
   
   c. Set up Row Level Security policies (see `docs/RLS_POLICIES.md`)
   
   d. Create a storage bucket named `product-images` with public access

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Setup

The database schema includes the following tables:
- `profiles` - User profiles with roles
- `categories` - Product categories
- `products` - Product information
- `product_images` - Product images
- `product_variants` - Product variants (size, color, etc.)
- `cart_items` - Shopping cart items
- `orders` - Customer orders
- `order_items` - Order line items
- `coupons` - Discount coupons
- `reviews` - Product reviews
- `inventory_logs` - Inventory change history

See `types/database.types.ts` for the complete schema definition.

## Security

- Row Level Security (RLS) policies are enforced on all tables
- Input validation using Zod schemas
- CSRF protection via Next.js
- XSS prevention through React's built-in escaping
- Secure file uploads with type and size validation

See `docs/RLS_POLICIES.md` for detailed RLS policy documentation.

## Project Structure

```
livlynx/
├── app/                    # Next.js app router pages
│   ├── account/           # User account pages
│   ├── admin/             # Admin panel pages
│   ├── auth/              # Authentication pages
│   ├── cart/              # Shopping cart
│   ├── checkout/          # Checkout process
│   ├── products/          # Product pages
│   └── api/               # API routes
├── components/            # React components
├── lib/                   # Utility libraries
│   ├── auth/             # Authentication utilities
│   ├── store/            # Redux store and slices
│   ├── supabase/         # Supabase clients
│   ├── utils/            # Helper functions
│   └── validations/      # Zod schemas
├── types/                # TypeScript type definitions
└── docs/                 # Documentation
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Deployment

1. Build the project:
```bash
npm run build
```

2. Deploy to Vercel, Netlify, or your preferred hosting platform

3. Set environment variables in your hosting platform

4. Ensure Supabase RLS policies are configured correctly

## License

MIT
