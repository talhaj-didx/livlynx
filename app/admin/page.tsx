'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Eye,
  Box,
  Settings,
} from 'lucide-react'
import { Navbar, Footer } from '@/components/layout'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { useGetDashboardStatsQuery } from '@/lib/store/api/adminApi'
import { createClient } from '@/lib/supabase/client'
import { formatPrice, formatDate } from '@/lib/utils'

const sidebarLinks = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard', active: true },
  { href: '/admin/products', icon: Package, label: 'Products' },
  { href: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
  { href: '/admin/customers', icon: Users, label: 'Customers' },
  { href: '/admin/inventory', icon: Box, label: 'Inventory' },
  { href: '/admin/settings', icon: Settings, label: 'Settings' },
]

export default function AdminDashboard() {
  const router = useRouter()
  const { data: stats, isLoading } = useGetDashboardStatsQuery()
  const [isChecking, setIsChecking] = useState(true)
  const [hasAccess, setHasAccess] = useState(false)

  useEffect(() => {
    const checkAdmin = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'admin') {
        router.push('/')
        return
      }

      setHasAccess(true)
      setIsChecking(false)
    }

    checkAdmin()
  }, [router])

  if (isChecking) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent" />
        </div>
      </div>
    )
  }

  if (!hasAccess) {
    return null
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Navbar />

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 min-h-[calc(100vh-5rem)] bg-white border-r border-neutral-200">
          <nav className="p-4 space-y-1">
            {sidebarLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  link.active
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <link.icon className="h-5 w-5" />
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-neutral-900">Dashboard</h1>
            <p className="mt-1 text-neutral-500">Welcome back! Here's what's happening with your store.</p>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} variant="rounded" className="h-32" />
              ))}
            </div>
          ) : stats ? (
            <>
              {/* Stats Grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
              >
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-green-100 rounded-xl">
                      <DollarSign className="h-6 w-6 text-green-600" />
                    </div>
                    <span className="flex items-center text-sm font-medium text-green-600">
                      <ArrowUpRight className="h-4 w-4 mr-1" />
                      12%
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-neutral-900">
                    {formatPrice(stats.totalRevenue)}
                  </p>
                  <p className="text-sm text-neutral-500">Total Revenue</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-100 rounded-xl">
                      <ShoppingCart className="h-6 w-6 text-blue-600" />
                    </div>
                    <span className="flex items-center text-sm font-medium text-green-600">
                      <ArrowUpRight className="h-4 w-4 mr-1" />
                      8%
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-neutral-900">{stats.totalOrders}</p>
                  <p className="text-sm text-neutral-500">Total Orders</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-purple-100 rounded-xl">
                      <Users className="h-6 w-6 text-purple-600" />
                    </div>
                    <span className="flex items-center text-sm font-medium text-green-600">
                      <ArrowUpRight className="h-4 w-4 mr-1" />
                      23%
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-neutral-900">{stats.totalCustomers}</p>
                  <p className="text-sm text-neutral-500">Total Customers</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-red-100 rounded-xl">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-red-600">{stats.lowStockCount}</p>
                  <p className="text-sm text-neutral-500">Low Stock Items</p>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                      href="/admin/orders"
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="divide-y divide-neutral-100">
                    {stats.recentOrders.slice(0, 5).map((order) => (
                      <Link
                        key={order.id}
                        href={`/admin/orders/${order.id}`}
                        className="flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors"
                      >
                        <div>
                          <p className="font-medium text-neutral-900">#{order.order_number}</p>
                          <p className="text-sm text-neutral-500">{formatDate(order.created_at)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-neutral-900">{formatPrice(order.total)}</p>
                          <StatusBadge status={order.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                </motion.div>

                {/* Top Products */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
                >
                  <div className="flex items-center justify-between p-6 border-b border-neutral-100">
                    <h2 className="text-lg font-semibold text-neutral-900">Top Products</h2>
                    <Link
                      href="/admin/products"
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="divide-y divide-neutral-100">
                    {stats.topProducts.map((product, index) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-4"
                      >
                        <div className="flex items-center gap-4">
                          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-600 text-sm font-bold">
                            {index + 1}
                          </span>
                          <div>
                            <p className="font-medium text-neutral-900">{product.name}</p>
                            <p className="text-sm text-neutral-500">{product.sku}</p>
                          </div>
                        </div>
                        <p className="font-semibold text-neutral-900">{formatPrice(product.price)}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8"
              >
                <h2 className="text-lg font-semibold text-neutral-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Link
                    href="/admin/products/new"
                    className="flex items-center gap-4 p-4 bg-white rounded-xl border border-neutral-100 hover:shadow-md transition-shadow"
                  >
                    <div className="p-3 bg-primary-100 rounded-lg">
                      <Package className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">Add Product</p>
                      <p className="text-sm text-neutral-500">Create new product</p>
                    </div>
                  </Link>
                  <Link
                    href="/admin/orders"
                    className="flex items-center gap-4 p-4 bg-white rounded-xl border border-neutral-100 hover:shadow-md transition-shadow"
                  >
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <ShoppingCart className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">View Orders</p>
                      <p className="text-sm text-neutral-500">Manage orders</p>
                    </div>
                  </Link>
                  <Link
                    href="/admin/customers"
                    className="flex items-center gap-4 p-4 bg-white rounded-xl border border-neutral-100 hover:shadow-md transition-shadow"
                  >
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <Users className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">Customers</p>
                      <p className="text-sm text-neutral-500">View customer list</p>
                    </div>
                  </Link>
                  <Link
                    href="/admin/inventory"
                    className="flex items-center gap-4 p-4 bg-white rounded-xl border border-neutral-100 hover:shadow-md transition-shadow"
                  >
                    <div className="p-3 bg-amber-100 rounded-lg">
                      <Box className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">Inventory</p>
                      <p className="text-sm text-neutral-500">Stock management</p>
                    </div>
                  </Link>
                </div>
              </motion.div>
            </>
          ) : null}
        </main>
      </div>
    </div>
  )
}
