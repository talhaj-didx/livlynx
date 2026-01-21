'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  Tag,
  ChevronRight,
} from 'lucide-react'
import { Navbar, Footer } from '@/components/layout'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { ConfirmDialog } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import {
  useGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
} from '@/lib/store/api/cartApi'
import { formatPrice } from '@/lib/utils'
import { useState } from 'react'

export default function CartPage() {
  const router = useRouter()
  const { success, error: showError } = useToast()
  const { data: cartItems, isLoading, error } = useGetCartQuery()
  const [updateCartItem] = useUpdateCartItemMutation()
  const [removeFromCart] = useRemoveFromCartMutation()

  const [itemToRemove, setItemToRemove] = useState<string | null>(null)
  const [couponCode, setCouponCode] = useState('')

  const handleQuantityChange = async (id: string, quantity: number) => {
    if (quantity <= 0) {
      setItemToRemove(id)
    } else {
      try {
        await updateCartItem({ id, quantity }).unwrap()
      } catch (err: any) {
        showError(err.error || 'Failed to update quantity')
      }
    }
  }

  const handleRemove = async () => {
    if (!itemToRemove) return
    try {
      await removeFromCart(itemToRemove).unwrap()
      success('Item removed from cart')
    } catch (err: any) {
      showError(err.error || 'Failed to remove item')
    } finally {
      setItemToRemove(null)
    }
  }

  const subtotal =
    cartItems?.reduce((sum, item) => {
      const price = item.variant?.price ?? item.product.price
      return sum + price * item.quantity
    }, 0) || 0

  const tax = subtotal * 0.1
  const shipping = subtotal >= 50 ? 0 : 10
  const total = subtotal + tax + shipping

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton width="30%" height={36} className="mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4 p-4 bg-white rounded-xl">
                  <Skeleton variant="rounded" className="w-24 h-24 flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton width="70%" height={18} />
                    <Skeleton width="40%" height={14} />
                    <Skeleton width="30%" height={16} />
                  </div>
                </div>
              ))}
            </div>
            <div>
              <Skeleton variant="rounded" className="h-64" />
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-md mx-auto"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-neutral-100 mb-6">
              <ShoppingBag className="h-10 w-10 text-neutral-400" />
            </div>
            <h1 className="text-2xl font-bold text-neutral-900 mb-2">Your cart is empty</h1>
            <p className="text-neutral-500 mb-8">
              Looks like you haven't added any items to your cart yet. Start shopping to fill it up!
            </p>
            <Button size="lg" asChild>
              <Link href="/products">
                Start Shopping
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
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
          <Link href="/" className="text-neutral-500 hover:text-neutral-900">
            Home
          </Link>
          <ChevronRight className="h-4 w-4 text-neutral-400" />
          <span className="text-neutral-900 font-medium">Shopping Cart</span>
        </nav>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-neutral-900 mb-8"
        >
          Shopping Cart ({cartItems.length} items)
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden">
              <AnimatePresence mode="popLayout">
                {cartItems.map((item, index) => {
                  const price = item.variant?.price ?? item.product.price
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 sm:p-6 border-b border-neutral-100 last:border-b-0"
                    >
                      {/* Image */}
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="relative w-full sm:w-24 h-32 sm:h-24 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0"
                      >
                        {item.product.product_images?.[0] ? (
                          <Image
                            src={item.product.product_images[0].image_url}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-neutral-300">
                            <ShoppingBag className="h-8 w-8" />
                          </div>
                        )}
                      </Link>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="font-semibold text-neutral-900 hover:text-primary-600 transition-colors line-clamp-1"
                        >
                          {item.product.name}
                        </Link>
                        {item.variant && (
                          <p className="text-sm text-neutral-500 mt-0.5">{item.variant.name}</p>
                        )}
                        <p className="text-lg font-bold text-primary-600 mt-1">
                          {formatPrice(price)}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden">
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                            className="p-2 hover:bg-neutral-100 transition-colors"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-10 text-center font-medium text-sm">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                            className="p-2 hover:bg-neutral-100 transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-neutral-900 min-w-[80px] text-right">
                            {formatPrice(price * item.quantity)}
                          </span>
                          <button
                            onClick={() => setItemToRemove(item.id)}
                            className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>

            {/* Continue Shopping */}
            <div className="mt-6">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-primary-600 font-medium hover:text-primary-700 transition-colors"
              >
                <ArrowRight className="h-4 w-4 rotate-180" />
                Continue Shopping
              </Link>
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="sticky top-24 space-y-6">
              {/* Summary Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6">
                <h2 className="text-lg font-semibold text-neutral-900 mb-6">Order Summary</h2>

                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Subtotal</span>
                    <span className="font-medium text-neutral-900">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Shipping</span>
                    <span className="font-medium text-neutral-900">
                      {shipping === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        formatPrice(shipping)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-600">Tax</span>
                    <span className="font-medium text-neutral-900">{formatPrice(tax)}</span>
                  </div>

                  <div className="pt-4 border-t border-neutral-200">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold text-neutral-900">Total</span>
                      <span className="text-lg font-bold text-primary-600">{formatPrice(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Coupon */}
                <div className="mt-6 pt-6 border-t border-neutral-200">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Coupon code"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-sm"
                      />
                    </div>
                    <Button variant="outline" size="md">
                      Apply
                    </Button>
                  </div>
                </div>

                {/* Checkout Button */}
                <Button
                  onClick={() => router.push('/checkout')}
                  size="lg"
                  fullWidth
                  className="mt-6"
                  rightIcon={<ArrowRight className="h-5 w-5" />}
                >
                  Proceed to Checkout
                </Button>

                {/* Free Shipping Notice */}
                {subtotal < 50 && (
                  <div className="mt-4 p-3 bg-amber-50 rounded-xl">
                    <p className="text-sm text-amber-800">
                      Add <span className="font-semibold">{formatPrice(50 - subtotal)}</span> more to get{' '}
                      <span className="font-semibold">free shipping!</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Trust Badges */}
              <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6">
                <div className="flex items-center gap-4">
                  <ShieldCheck className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="font-medium text-neutral-900">Secure Checkout</p>
                    <p className="text-sm text-neutral-500">SSL encrypted payment</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-neutral-100">
                  <Truck className="h-8 w-8 text-primary-600" />
                  <div>
                    <p className="font-medium text-neutral-900">Fast Delivery</p>
                    <p className="text-sm text-neutral-500">2-5 business days</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Remove Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!itemToRemove}
        onClose={() => setItemToRemove(null)}
        onConfirm={handleRemove}
        title="Remove Item"
        message="Are you sure you want to remove this item from your cart?"
        confirmText="Remove"
        variant="danger"
      />

      <Footer />
    </div>
  )
}
