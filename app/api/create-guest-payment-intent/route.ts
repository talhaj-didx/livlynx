import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createAdminClient } from '@/lib/supabase/admin'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-12-15.clover',
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { cartItems, email } = body

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Use admin client to bypass RLS for guest checkout
    const supabase = createAdminClient()

    // Fetch product details for cart items
    const productIds = cartItems.map((item: any) => item.product_id)
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, price, name, stock_quantity, sku')
      .in('id', productIds)

    if (productsError) {
      return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
    }

    // Fetch variant details if needed
    const variantIds = cartItems
      .map((item: any) => item.variant_id)
      .filter((id: string) => id)
    
    let variants: any[] = []
    if (variantIds.length > 0) {
      const { data: variantData } = await supabase
        .from('product_variants')
        .select('id, price, stock_quantity, sku')
        .in('id', variantIds)
      variants = variantData || []
    }

    // Validate stock and calculate totals
    let subtotal = 0
    for (const item of cartItems) {
      const product = products.find((p) => p.id === item.product_id)
      if (!product) {
        return NextResponse.json(
          { error: `Product ${item.product_id} not found` },
          { status: 400 }
        )
      }

      const variant = item.variant_id
        ? variants.find((v) => v.id === item.variant_id)
        : null

      const stock = variant?.stock_quantity ?? product.stock_quantity ?? 0
      if (item.quantity > stock) {
        return NextResponse.json(
          { error: `${product.name} has insufficient stock` },
          { status: 400 }
        )
      }

      const price = variant?.price ?? product.price ?? 0
      subtotal += price * item.quantity
    }

    const tax = Math.round(subtotal * 0.1 * 100) / 100 // 10% tax
    const shipping = subtotal >= 50 ? 0 : 10 // Free shipping over $50
    const total = subtotal + tax + shipping
    const amountInCents = Math.round(total * 100)

    // Validate amount
    if (amountInCents < 50) {
      return NextResponse.json({ error: 'Order total is too low' }, { status: 400 })
    }

    if (amountInCents > 99999999) {
      return NextResponse.json({ error: 'Order total is too high' }, { status: 400 })
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        guest_email: email,
        subtotal: subtotal.toString(),
        tax: tax.toString(),
        shipping: shipping.toString(),
        item_count: cartItems.length.toString(),
      },
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      amount: total,
    })
  } catch (error: any) {
    console.error('Guest payment intent error:', error)
    return NextResponse.json(
      { error: 'Failed to initialize payment' },
      { status: 500 }
    )
  }
}
