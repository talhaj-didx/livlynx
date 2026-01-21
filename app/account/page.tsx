'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  User,
  Package,
  Heart,
  Settings,
  LogOut,
  ChevronRight,
  MapPin,
  CreditCard,
  Bell,
  ShoppingBag,
} from 'lucide-react'
import { Navbar, Footer } from '@/components/layout'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { useGetOrdersQuery } from '@/lib/store/api/ordersApi'
import { createClient } from '@/lib/supabase/client'
import { signOut } from '@/lib/auth/auth'
import { formatPrice, formatDate } from '@/lib/utils'
import type { Profile } from '@/types'

const sidebarLinks = [
  { href: '/account', icon: User, label: 'Dashboard', active: true },
  { href: '/account/orders', icon: Package, label: 'My Orders' },
  { href: '/account/wishlist', icon: Heart, label: 'Wishlist' },
  { href: '/account/addresses', icon: MapPin, label: 'Addresses' },
  { href: '/account/profile', icon: Settings, label: 'Settings' },
]

export default function AccountPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [userEmail, setUserEmail] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const { data: orders, isLoading: ordersLoading } = useGetOrdersQuery()

  useEffect(() => {
    const loadProfile = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login?redirect=/account')
        return
      }

      setUserEmail(user.email || '')

      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()

      setProfile(data)
      setLoading(false)
    }

    loadProfile()
  }, [router])

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
    router.refresh()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
              <Skeleton variant="rounded" className="h-64" />
            </div>
            <div className="lg:col-span-3">
              <Skeleton variant="rounded" className="h-48 mb-6" />
              <Skeleton variant="rounded" className="h-64" />
            </div>
          </div>
        </main>
      </div>
    )
  }

  const recentOrders = orders?.slice(0, 5) || []
  const totalSpent = orders?.reduce((sum, order) => sum + order.total, 0) || 0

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
          <span className="text-neutral-900 font-medium">My Account</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden">
              {/* Profile Card */}
              <div className="p-6 border-b border-neutral-100">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-xl font-bold">
                    {profile?.full_name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-neutral-900 truncate">
                      {profile?.full_name || 'User'}
                    </p>
                    <p className="text-sm text-neutral-500 truncate">{userEmail}</p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="p-3">
                {sidebarLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      link.active
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <link.icon className="h-5 w-5" />
                    {link.label}
                  </Link>
                ))}
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors mt-2"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </nav>
            </div>
          </motion.aside>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Welcome Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl p-6 text-white"
            >
              <h1 className="text-2xl font-bold mb-2">Welcome back, {profile?.full_name?.split(' ')[0] || 'there'}!</h1>
              <p className="text-primary-100">
                From your account dashboard, you can view your recent orders, manage your addresses,
                and update your profile settings.
              </p>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-100">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary-100 text-primary-600 mb-3">
                  <Package className="h-5 w-5" />
                </div>
                <p className="text-2xl font-bold text-neutral-900">{orders?.length || 0}</p>
                <p className="text-sm text-neutral-500">Total Orders</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-100">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-100 text-green-600 mb-3">
                  <CreditCard className="h-5 w-5" />
                </div>
                <p className="text-2xl font-bold text-neutral-900">{formatPrice(totalSpent)}</p>
                <p className="text-sm text-neutral-500">Total Spent</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-100">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-100 text-red-600 mb-3">
                  <Heart className="h-5 w-5" />
                </div>
                <p className="text-2xl font-bold text-neutral-900">12</p>
                <p className="text-sm text-neutral-500">Wishlist Items</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-100">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-100 text-amber-600 mb-3">
                  <MapPin className="h-5 w-5" />
                </div>
                <p className="text-2xl font-bold text-neutral-900">2</p>
                <p className="text-sm text-neutral-500">Saved Addresses</p>
              </div>
            </motion.div>

            {/* Recent Orders */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
            >
              <div className="flex items-center justify-between p-6 border-b border-neutral-100">
                <h2 className="text-lg font-semibold text-neutral-900">Recent Orders</h2>
                <Link
                  href="/account/orders"
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  View All
                </Link>
              </div>

              {ordersLoading ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} variant="rounded" className="h-20" />
                  ))}
                </div>
              ) : recentOrders.length > 0 ? (
                <div className="divide-y divide-neutral-100">
                  {recentOrders.map((order) => (
                    <Link
                      key={order.id}
                      href={`/account/orders/${order.id}`}
                      className="flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-neutral-100">
                          <ShoppingBag className="h-6 w-6 text-neutral-600" />
                        </div>
                        <div>
                          <p className="font-medium text-neutral-900">Order #{order.order_number}</p>
                          <p className="text-sm text-neutral-500">{formatDate(order.created_at)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-neutral-900">{formatPrice(order.total)}</p>
                        <StatusBadge status={order.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <ShoppingBag className="h-12 w-12 mx-auto text-neutral-300 mb-4" />
                  <p className="text-neutral-500 mb-4">You haven't placed any orders yet.</p>
                  <Button asChild variant="outline">
                    <Link href="/products">Start Shopping</Link>
                  </Button>
                </div>
              )}
            </motion.div>

            {/* Account Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-neutral-900">Account Details</h2>
                <Link
                  href="/account/profile"
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  Edit
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Full Name</p>
                  <p className="font-medium text-neutral-900">{profile?.full_name || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Email</p>
                  <p className="font-medium text-neutral-900">{userEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Phone</p>
                  <p className="font-medium text-neutral-900">{profile?.phone || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm text-neutral-500 mb-1">Member Since</p>
                  <p className="font-medium text-neutral-900">
                    {profile?.created_at ? formatDate(profile.created_at) : 'N/A'}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
