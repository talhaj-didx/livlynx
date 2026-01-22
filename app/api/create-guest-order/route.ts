import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      cartItems,
      shipping_address,
      billing_address,
      payment_intent_id,
      email,
    } = body

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Use admin client to bypass RLS for guest checkout
    const supabase = createAdminClient()

    // Fetch product details
    const productIds = cartItems.map((item: any) => item.product_id)
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, price, name, stock_quantity, sku')
      .in('id', productIds)

    if (productsError) {
      return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
    }

    // Fetch variants if needed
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

    // Calculate totals and prepare order items
    let subtotal = 0
    const orderItems = []

    for (const item of cartItems) {
      const product = products.find((p) => p.id === item.product_id)
      if (!product) continue

      const variant = item.variant_id
        ? variants.find((v) => v.id === item.variant_id)
        : null

      const price = variant?.price ?? product.price ?? 0
      const itemSubtotal = price * item.quantity
      subtotal += itemSubtotal

      orderItems.push({
        product_id: item.product_id,
        variant_id: item.variant_id || null,
        product_name: product.name,
        product_sku: variant?.sku ?? product.sku,
        quantity: item.quantity,
        price: price,
        subtotal: itemSubtotal,
      })
    }

    const tax = subtotal * 0.1
    const shipping = subtotal >= 50 ? 0 : 10
    const total = subtotal + tax + shipping

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    // For guest checkout, user_id can be NULL (requires DB migration)
    // We'll store the email in customer_email field for tracking
    const guestUserId: string | null = null

    // Check if user exists (optional - if they do, we can link the order)
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id, email')
      .eq('email', email)
      .maybeSingle()

    const finalUserId = existingProfile?.id || null

    // Create order (user_id can be NULL for guests)
    // Note: This requires the orders table to have nullable user_id
    // See docs/enable_guest_checkout.sql for migration
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: finalUserId, // NULL for guests, user ID if account exists
        customer_email: email, // Store email for guest orders
        status: 'pending',
        subtotal,
        tax,
        shipping,
        discount: 0,
        total,
        payment_status: 'paid',
        payment_method: 'stripe',
        payment_intent_id: payment_intent_id,
        shipping_address: { ...shipping_address, email },
        billing_address: billing_address,
      })
      .select()
      .single()

    if (orderError) {
      console.error('Order creation error:', orderError)
      return NextResponse.json({ error: orderError.message }, { status: 500 })
    }

    // Create order items
    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems.map((item) => ({ ...item, order_id: order.id })))

    if (itemsError) {
      console.error('Order items error:', itemsError)
      return NextResponse.json({ error: itemsError.message }, { status: 500 })
    }

    // Send order confirmation email
    try {
      const { sendOrderConfirmationEmail } = await import('@/lib/utils/email')
      await sendOrderConfirmationEmail({
        orderNumber: order.order_number,
        customerEmail: email,
        customerName: shipping_address.fullName || email,
        orderDate: new Date(order.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        items: orderItems.map((item) => ({
          name: item.product_name,
          quantity: item.quantity,
          price: item.price,
        })),
        subtotal,
        tax,
        shipping,
        total,
        shippingAddress: shipping_address,
      })
    } catch (emailError) {
      // Log email error but don't fail the order
      console.error('Failed to send order confirmation email:', emailError)
    }

    return NextResponse.json({ order })
  } catch (error: any) {
    console.error('Guest order creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
