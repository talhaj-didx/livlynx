'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  CheckCircle,
  Package,
  ArrowRight,
  Home,
  Mail,
} from 'lucide-react'
import { Navbar, Footer } from '@/components/layout'
import { Button } from '@/components/ui/Button'
import confetti from 'canvas-confetti'

function SuccessContent() {
  const searchParams = useSearchParams()
  const paymentIntentId = searchParams.get('payment_intent')
  const [showContent, setShowContent] = useState(false)

  useEffect(() => {
    // Trigger confetti animation
    const duration = 2 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 }

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min
    }

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        return clearInterval(interval)
      }

      const particleCount = 50 * (timeLeft / duration)
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'],
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'],
      })
    }, 250)

    setTimeout(() => setShowContent(true), 500)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-100 mb-8"
          >
            <CheckCircle className="h-12 w-12 text-green-600" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: showContent ? 1 : 0, y: showContent ? 0 : 20 }}
            transition={{ delay: 0.3 }}
            className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4"
          >
            Order Confirmed!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: showContent ? 1 : 0, y: showContent ? 0 : 20 }}
            transition={{ delay: 0.4 }}
            className="text-lg text-neutral-600 mb-8"
          >
            Thank you for your purchase. Your order has been placed successfully.
          </motion.p>

          {/* Order Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: showContent ? 1 : 0, y: showContent ? 0 : 20 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 sm:p-8 mb-8 text-left"
          >
            <div className="flex items-center gap-4 pb-6 border-b border-neutral-100">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-100">
                <Package className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="font-semibold text-neutral-900">Order Processing</p>
                <p className="text-sm text-neutral-500">We'll send you shipping confirmation soon</p>
              </div>
            </div>

            <div className="pt-6 space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-neutral-400" />
                <p className="text-neutral-600">
                  A confirmation email has been sent to your inbox.
                </p>
              </div>
              {paymentIntentId && (
                <div className="p-4 bg-neutral-50 rounded-xl">
                  <p className="text-sm text-neutral-500 mb-1">Transaction ID</p>
                  <p className="font-mono text-sm text-neutral-700 break-all">
                    {paymentIntentId}
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: showContent ? 1 : 0, y: showContent ? 0 : 20 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button asChild variant="outline" size="lg" leftIcon={<Package className="h-5 w-5" />}>
              <Link href="/account/orders">View My Orders</Link>
            </Button>
            <Button asChild size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </motion.div>
        </motion.div>

        {/* What's Next Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: showContent ? 1 : 0, y: showContent ? 0 : 20 }}
          transition={{ delay: 0.7 }}
          className="mt-16"
        >
          <h2 className="text-xl font-semibold text-neutral-900 text-center mb-8">
            What happens next?
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-primary-600 font-bold mb-4">
                1
              </div>
              <h3 className="font-medium text-neutral-900 mb-2">Order Processing</h3>
              <p className="text-sm text-neutral-500">
                We'll prepare your items for shipping within 1-2 business days.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-primary-600 font-bold mb-4">
                2
              </div>
              <h3 className="font-medium text-neutral-900 mb-2">Shipping</h3>
              <p className="text-sm text-neutral-500">
                You'll receive tracking information once your order ships.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-100 text-primary-600 font-bold mb-4">
                3
              </div>
              <h3 className="font-medium text-neutral-900 mb-2">Delivery</h3>
              <p className="text-sm text-neutral-500">
                Expect your package within 3-5 business days.
              </p>
            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  )
}
