'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/layout'
import { useGetOrderQuery } from '@/lib/store/api/ordersApi'

export default function AdminOrderDetailPage() {
  const params = useParams()
  const orderId = params.id as string
  const { data: order, isLoading } = useGetOrderQuery(orderId)

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p>Loading order...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p>Order not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/admin/orders" className="text-indigo-600 hover:text-indigo-800">
          ← Back to Orders
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-gray-900">Order #{order.order_number}</h1>
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">Order Items</h2>
              <div className="mt-4 space-y-4">
                {order.order_items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 border-b border-gray-200 pb-4">
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-gray-200">
                      <div className="flex h-full items-center justify-center text-gray-400">
                        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.product_name}</p>
                      <p className="text-sm text-gray-600">SKU: {item.product_sku}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">${item.subtotal.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">${item.price.toFixed(2)} each</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div>
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900">${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="text-gray-900">${order.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-gray-900">${order.shipping.toFixed(2)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Discount</span>
                    <span className="text-green-600">-${order.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="font-semibold text-indigo-600">${order.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <div className="mt-6">
                <p className="text-sm font-medium text-gray-900">Status</p>
                <p className="mt-1 text-sm text-gray-600">{order.status}</p>
                <p className="mt-4 text-sm font-medium text-gray-900">Payment Status</p>
                <p className="mt-1 text-sm text-gray-600">{order.payment_status}</p>
              </div>
            </div>
            <div className="mt-6 rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">Shipping Address</h2>
              <div className="mt-4 text-sm text-gray-600">
                <p>{typeof order.shipping_address === 'object' && order.shipping_address !== null ? (order.shipping_address as any).fullName : ''}</p>
                <p>{typeof order.shipping_address === 'object' && order.shipping_address !== null ? (order.shipping_address as any).address : ''}</p>
                <p>
                  {typeof order.shipping_address === 'object' && order.shipping_address !== null
                    ? `${(order.shipping_address as any).city}, ${(order.shipping_address as any).state} ${(order.shipping_address as any).zipCode}`
                    : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
