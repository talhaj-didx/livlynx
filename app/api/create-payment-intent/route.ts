import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-12-15.clover',
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // SECURITY FIX: Always calculate amount server-side from cart
    const { data: cartItems, error: cartError } = await supabase
      .from('cart_items')
      .select(`
        *,
        product:products(id, price, name, stock_quantity),
        variant:product_variants(id, price, stock_quantity)
      `)
      .eq('user_id', user.id)

    if (cartError) {
      console.error('Cart fetch error:', cartError)
      return NextResponse.json({ error: 'Failed to fetch cart' }, { status: 500 })
    }

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    // Validate stock availability
    for (const item of cartItems) {
      const stock = item.variant?.stock_quantity ?? item.product?.stock_quantity ?? 0
      if (item.quantity > stock) {
        return NextResponse.json(
          { error: `${item.product?.name || 'Product'} has insufficient stock` },
          { status: 400 }
        )
      }
    }

    // Calculate totals server-side (NEVER trust client-provided amounts)
    let subtotal = 0
    for (const item of cartItems) {
      const price = item.variant?.price ?? item.product?.price ?? 0
      subtotal += price * item.quantity
    }

    const tax = Math.round(subtotal * 0.1 * 100) / 100 // 10% tax
    const shipping = subtotal >= 50 ? 0 : 10 // Free shipping over $50
    const total = subtotal + tax + shipping
    const amountInCents = Math.round(total * 100)

    // Validate amount is reasonable
    if (amountInCents < 50) {
      return NextResponse.json({ error: 'Order total is too low' }, { status: 400 })
    }

    if (amountInCents > 99999999) { // $999,999.99 max
      return NextResponse.json({ error: 'Order total is too high' }, { status: 400 })
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        user_id: user.id,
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
    console.error('Payment intent error:', error)
    return NextResponse.json(
      { error: 'Failed to initialize payment' },
      { status: 500 }
    )
  }
}
