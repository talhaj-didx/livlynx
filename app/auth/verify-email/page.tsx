'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Mail, ArrowRight, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full text-center"
      >
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 mb-6">
            <Mail className="h-8 w-8 text-primary-600" />
          </div>

          <h1 className="text-2xl font-bold text-neutral-900 mb-2">Check your email</h1>
          <p className="text-neutral-500 mb-8">
            We've sent you a verification link to your email address. Please check your inbox and
            click the link to verify your account.
          </p>

          <div className="space-y-4">
            <Button asChild fullWidth>
              <Link href="/auth/login">
                Continue to Sign In
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>

            <p className="text-sm text-neutral-500">
              Didn't receive the email?{' '}
              <button className="text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1">
                <RefreshCw className="h-3 w-3" />
                Resend
              </button>
            </p>
          </div>
        </div>

        <p className="mt-8 text-sm text-neutral-500">
          Wrong email?{' '}
          <Link href="/auth/register" className="text-primary-600 hover:underline">
            Sign up with a different email
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
