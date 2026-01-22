'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import {
  ChevronRight,
  ShoppingBag,
  MapPin,
  CreditCard,
  ShieldCheck,
  Lock,
  ArrowLeft,
  Mail,
} from 'lucide-react'
import { Navbar, Footer } from '@/components/layout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { useGetCartQuery, useClearCartMutation } from '@/lib/store/api/cartApi'
import { useCreateOrderMutation } from '@/lib/store/api/ordersApi'
import { createClient } from '@/lib/supabase/client'
import { formatPrice } from '@/lib/utils'
import { getGuestCart, clearGuestCart } from '@/lib/utils/guest-cart'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface CartItem {
  id?: string
  product_id: string
  variant_id?: string
  quantity: number
  product: any
  variant?: any
}

function CheckoutForm({
  cartItems,
  isGuest,
  guestEmail,
}: {
  cartItems: CartItem[]
  isGuest: boolean
  guestEmail?: string
}) {
  const stripe = useStripe()
  const elements = useElements()
  const router = useRouter()
  const { success, error: showError } = useToast()
  const [createOrder] = useCreateOrderMutation()
  const [clearCart] = useClearCartMutation()
  const [loading, setLoading] = useState(false)

  const [shippingInfo, setShippingInfo] = useState({
    fullName: '',
    email: guestEmail || '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
    phone: '',
  })

  const [billingInfo, setBillingInfo] = useState({
    sameAsShipping: true,
    fullName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
  })

  useEffect(() => {
    if (billingInfo.sameAsShipping) {
      setBillingInfo({
        ...billingInfo,
        fullName: shippingInfo.fullName,
        address: shippingInfo.address,
        city: shippingInfo.city,
        state: shippingInfo.state,
        zipCode: shippingInfo.zipCode,
        country: shippingInfo.country,
      })
    }
  }, [shippingInfo, billingInfo.sameAsShipping])

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.variant?.price ?? item.product.price
    return sum + price * item.quantity
  }, 0)

  const tax = subtotal * 0.1
  const shipping = subtotal >= 50 ? 0 : 10
  const total = subtotal + tax + shipping

  const validateShipping = () => {
    const { fullName, email, address, city, state, zipCode, phone } = shippingInfo
    return fullName && email && address && city && state && zipCode && phone
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements || loading) {
      if (loading) {
        showError('Payment is already being processed. Please wait...')
      } else {
        showError('Payment system not ready. Please wait...')
      }
      return
    }

    setLoading(true)

    try {
      const { error: paymentError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/checkout/success`,
          payment_method_data: {
            billing_details: {
              name: billingInfo.fullName || shippingInfo.fullName,
              email: shippingInfo.email,
              phone: shippingInfo.phone || undefined,
              address: {
                line1: billingInfo.address || shippingInfo.address,
                city: billingInfo.city || shippingInfo.city,
                state: billingInfo.state || shippingInfo.state,
                postal_code: billingInfo.zipCode || shippingInfo.zipCode,
                country: billingInfo.country || shippingInfo.country,
              },
            },
          },
        },
        redirect: 'if_required',
      })

      if (paymentError) {
        // Check if error is because payment already succeeded
        if (paymentError.code === 'payment_intent_unexpected_state' && 
            paymentError.payment_intent?.status === 'succeeded') {
          // Payment already succeeded, proceed with order creation
          const succeededIntent = paymentError.payment_intent
          if (succeededIntent) {
            if (isGuest) {
              const response = await fetch('/api/create-guest-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  cartItems: cartItems.map((item) => ({
                    product_id: item.product_id,
                    variant_id: item.variant_id,
                    quantity: item.quantity,
                  })),
                  shipping_address: shippingInfo,
                  billing_address: billingInfo,
                  payment_intent_id: succeededIntent.id,
                  email: shippingInfo.email,
                }),
              })

              if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || 'Failed to create order')
              }

              clearGuestCart()
            } else {
              await createOrder({
                shipping_address: shippingInfo,
                billing_address: billingInfo,
                payment_intent_id: succeededIntent.id,
              }).unwrap()

              try {
                await clearCart().unwrap()
              } catch (clearError) {
                console.error('Error clearing cart:', clearError)
              }
            }

            success('Order placed successfully!')
            router.push(`/checkout/success?payment_intent=${succeededIntent.id}`)
            return
          }
        }
        throw new Error(paymentError.message || 'Payment failed')
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        if (isGuest) {
          // Create guest order
          const response = await fetch('/api/create-guest-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              cartItems: cartItems.map((item) => ({
                product_id: item.product_id,
                variant_id: item.variant_id,
                quantity: item.quantity,
              })),
              shipping_address: shippingInfo,
              billing_address: billingInfo,
              payment_intent_id: paymentIntent.id,
              email: shippingInfo.email,
            }),
          })

          if (!response.ok) {
            const error = await response.json()
            throw new Error(error.error || 'Failed to create order')
          }

          // Clear guest cart
          clearGuestCart()
        } else {
          // Create authenticated order
          await createOrder({
            shipping_address: shippingInfo,
            billing_address: billingInfo,
            payment_intent_id: paymentIntent.id,
          }).unwrap()

          try {
            await clearCart().unwrap()
          } catch (clearError) {
            console.error('Error clearing cart:', clearError)
          }
        }

        success('Order placed successfully!')
        router.push(`/checkout/success?payment_intent=${paymentIntent.id}`)
      }
    } catch (err: any) {
      showError(err.message || 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  if (!cartItems || cartItems.length === 0) {
    router.push('/cart')
    return null
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-neutral-900 text-neutral-50 text-sm font-bold">
                1
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">Shipping Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={shippingInfo.fullName}
                onChange={(e) => setShippingInfo({ ...shippingInfo, fullName: e.target.value })}
                required
                fullWidth
              />
              <Input
                label={isGuest ? 'Email *' : 'Email'}
                type="email"
                value={shippingInfo.email}
                onChange={(e) => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                required={isGuest}
                fullWidth
                leftIcon={<Mail className="h-5 w-5" />}
              />
              <Input
                label="Phone"
                type="tel"
                value={shippingInfo.phone}
                onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                required
                fullWidth
              />
              <div className="sm:col-span-2">
                <Input
                  label="Address"
                  value={shippingInfo.address}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                  required
                  fullWidth
                />
              </div>
              <Input
                label="City"
                value={shippingInfo.city}
                onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                required
                fullWidth
              />
              <Input
                label="State"
                value={shippingInfo.state}
                onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
                required
                fullWidth
              />
              <Input
                label="ZIP Code"
                value={shippingInfo.zipCode}
                onChange={(e) => setShippingInfo({ ...shippingInfo, zipCode: e.target.value })}
                required
                fullWidth
              />
              <Input
                label="Country"
                value={shippingInfo.country}
                onChange={(e) => setShippingInfo({ ...shippingInfo, country: e.target.value })}
                required
                fullWidth
              />
            </div>
          </motion.div>

          {/* Billing Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-neutral-900 text-neutral-50 text-sm font-bold">
                2
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">Billing Information</h2>
            </div>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={billingInfo.sameAsShipping}
                onChange={(e) => setBillingInfo({ ...billingInfo, sameAsShipping: e.target.checked })}
                className="w-5 h-5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
              />
              <span className="text-sm text-neutral-700">Same as shipping address</span>
            </label>

            {!billingInfo.sameAsShipping && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div className="sm:col-span-2">
                  <Input
                    label="Full Name"
                    value={billingInfo.fullName}
                    onChange={(e) => setBillingInfo({ ...billingInfo, fullName: e.target.value })}
                    required
                    fullWidth
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Address"
                    value={billingInfo.address}
                    onChange={(e) => setBillingInfo({ ...billingInfo, address: e.target.value })}
                    required
                    fullWidth
                  />
                </div>
                <Input
                  label="City"
                  value={billingInfo.city}
                  onChange={(e) => setBillingInfo({ ...billingInfo, city: e.target.value })}
                  required
                  fullWidth
                />
                <Input
                  label="State"
                  value={billingInfo.state}
                  onChange={(e) => setBillingInfo({ ...billingInfo, state: e.target.value })}
                  required
                  fullWidth
                />
                <Input
                  label="ZIP Code"
                  value={billingInfo.zipCode}
                  onChange={(e) => setBillingInfo({ ...billingInfo, zipCode: e.target.value })}
                  required
                  fullWidth
                />
              </div>
            )}
          </motion.div>

          {/* Payment */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-neutral-900 text-neutral-50 text-sm font-bold">
                3
              </div>
              <h2 className="text-lg font-semibold text-neutral-900">Payment</h2>
            </div>

            <PaymentElement
              options={{
                layout: 'tabs',
              }}
            />

            <div className="flex items-center gap-2 mt-4 text-sm text-neutral-500">
              <Lock className="h-4 w-4" />
              <span>Your payment information is encrypted and secure</span>
            </div>
          </motion.div>
        </div>

        {/* Right Column - Order Summary */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="sticky top-24 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6">
              <h2 className="text-lg font-semibold text-neutral-900 mb-6">Order Summary</h2>

              {/* Items */}
              <div className="space-y-4 max-h-64 overflow-y-auto">
                {cartItems.map((item, index) => {
                  const price = item.variant?.price ?? item.product.price
                  return (
                    <div key={item.id || index} className="flex gap-3">
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-neutral-100 flex-shrink-0">
                        {item.product.product_images?.[0] ? (
                          <Image
                            src={item.product.product_images[0].image_url}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-neutral-300">
                            <ShoppingBag className="h-6 w-6" />
                          </div>
                        )}
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-neutral-900 text-neutral-50 text-xs rounded-full flex items-center justify-center">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-900 truncate">
                          {item.product.name}
                        </p>
                        {item.variant && (
                          <p className="text-xs text-neutral-500">{item.variant.name}</p>
                        )}
                        <p className="text-sm font-semibold text-neutral-900 mt-1">
                          {formatPrice(price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="border-t border-neutral-200 mt-6 pt-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Shipping</span>
                  <span className="font-medium">
                    {shipping === 0 ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      formatPrice(shipping)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Tax</span>
                  <span className="font-medium">{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-neutral-200">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-bold text-neutral-900">{formatPrice(total)}</span>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                fullWidth
                className="mt-6"
                isLoading={loading}
                disabled={!stripe || !validateShipping()}
              >
                {loading ? 'Processing...' : `Pay ${formatPrice(total)}`}
              </Button>
            </div>

            {/* Trust Badge */}
            <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
              <ShieldCheck className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-medium text-green-800">Secure Checkout</p>
                <p className="text-sm text-green-600">Protected by SSL encryption</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </form>
  )
}

export default function CheckoutPage() {
  const router = useRouter()
  const { data: authenticatedCartItems } = useGetCartQuery()
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [isGuest, setIsGuest] = useState(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [guestEmail, setGuestEmail] = useState('')

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        // Guest checkout - load from localStorage
        setIsGuest(true)
        setIsCheckingAuth(false)
        
        // Load guest cart and fetch product details
        const guestCart = getGuestCart()
        if (guestCart.length === 0) {
          router.push('/cart')
          return
        }

        // Fetch product details for guest cart
        const productIds = guestCart.map((item) => item.product_id)
        const { data: products } = await supabase
          .from('products')
          .select('*, product_images(*)')
          .in('id', productIds)

        const variantIds = guestCart
          .map((item) => item.variant_id)
          .filter((id): id is string => !!id)

        let variants: any[] = []
        if (variantIds.length > 0) {
          const { data: variantData } = await supabase
            .from('product_variants')
            .select('*')
            .in('id', variantIds)
          variants = variantData || []
        }

        // Map guest cart to full cart items
        const fullCartItems: CartItem[] = guestCart.map((item) => {
          const product = products?.find((p) => p.id === item.product_id)
          const variant = item.variant_id
            ? variants.find((v) => v.id === item.variant_id)
            : undefined

          return {
            product_id: item.product_id,
            variant_id: item.variant_id,
            quantity: item.quantity,
            product: product || { id: item.product_id, price: 0, name: 'Unknown Product' },
            variant,
          }
        })

        setCartItems(fullCartItems)
        setLoading(false)
        return
      }

      // Authenticated user
      setIsGuest(false)
      setIsCheckingAuth(false)
    }

    checkAuth()
  }, [router])

  // Load cart items for authenticated users
  useEffect(() => {
    if (!isGuest && authenticatedCartItems) {
      setCartItems(authenticatedCartItems as CartItem[])
    }
  }, [isGuest, authenticatedCartItems])

  // Create payment intent
  useEffect(() => {
    const createPaymentIntent = async () => {
      if (isCheckingAuth || cartItems.length === 0) {
        setLoading(false)
        return
      }

      try {
        const subtotal = cartItems.reduce((sum, item) => {
          const price = item.variant?.price ?? item.product.price
          return sum + price * item.quantity
        }, 0)
        const tax = subtotal * 0.1
        const shipping = subtotal >= 50 ? 0 : 10
        const total = subtotal + tax + shipping

        if (isGuest) {
          // Guest payment intent
          if (!guestEmail) {
            setLoading(false)
            return
          }

          const response = await fetch('/api/create-guest-payment-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              cartItems: cartItems.map((item) => ({
                product_id: item.product_id,
                variant_id: item.variant_id,
                quantity: item.quantity,
              })),
              email: guestEmail,
            }),
          })

          if (!response.ok) {
            throw new Error('Failed to create payment intent')
          }

          const { clientSecret: secret } = await response.json()
          setClientSecret(secret)
        } else {
          // Authenticated payment intent
          const response = await fetch('/api/create-payment-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: Math.round(total * 100) }),
          })

          if (!response.ok) {
            throw new Error('Failed to create payment intent')
          }

          const { clientSecret: secret } = await response.json()
          setClientSecret(secret)
        }
      } catch (err) {
        console.error('Error creating payment intent:', err)
      } finally {
        setLoading(false)
      }
    }

    createPaymentIntent()
  }, [cartItems, isGuest, guestEmail, isCheckingAuth])

  if (isCheckingAuth || loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-neutral-900 border-t-transparent mb-4" />
            <p className="text-neutral-600">
              {isCheckingAuth ? 'Checking authentication...' : 'Loading checkout...'}
            </p>
          </div>
        </main>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-center">
          <ShoppingBag className="h-16 w-16 mx-auto text-neutral-300 mb-4" />
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">Your cart is empty</h1>
          <p className="text-neutral-500 mb-8">Add some products to proceed with checkout.</p>
          <Button asChild>
            <Link href="/products">Browse Products</Link>
          </Button>
        </main>
        <Footer />
      </div>
    )
  }

  // Guest checkout - require email first
  if (isGuest && !guestEmail && !clientSecret) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <nav className="flex items-center gap-2 text-sm mb-6">
            <Link href="/cart" className="text-neutral-500 hover:text-neutral-900 flex items-center gap-1">
              <ArrowLeft className="h-4 w-4" />
              Back to Cart
            </Link>
            <ChevronRight className="h-4 w-4 text-neutral-400" />
            <span className="text-neutral-900 font-medium">Checkout</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-neutral-100 p-8"
          >
            <h1 className="text-2xl font-bold text-neutral-900 mb-2">Guest Checkout</h1>
            <p className="text-neutral-600 mb-6">
              Enter your email to continue with checkout. We'll use this to send your order confirmation.
            </p>
            <Input
              label="Email Address"
              type="email"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              placeholder="you@example.com"
              required
              fullWidth
              leftIcon={<Mail className="h-5 w-5" />}
            />
            <Button
              size="lg"
              fullWidth
              className="mt-6"
              onClick={() => {
                if (guestEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
                  // Email is valid, payment intent will be created in useEffect
                  // Just ensure we have the email set
                }
              }}
              disabled={!guestEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)}
            >
              Continue to Checkout
            </Button>
            <div className="mt-6 text-center">
              <p className="text-sm text-neutral-600">
                Already have an account?{' '}
                <Link href="/auth/login?redirect=/checkout" className="text-neutral-900 font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </motion.div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm mb-6">
          <Link href="/cart" className="text-neutral-500 hover:text-neutral-900 flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </Link>
          <ChevronRight className="h-4 w-4 text-neutral-400" />
          <span className="text-neutral-900 font-medium">Checkout</span>
        </nav>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-neutral-900 mb-8"
        >
          {isGuest ? 'Guest Checkout' : 'Checkout'}
        </motion.h1>

        {clientSecret ? (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm cartItems={cartItems} isGuest={isGuest} guestEmail={guestEmail} />
          </Elements>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-800">Failed to initialize payment. Please refresh the page.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
