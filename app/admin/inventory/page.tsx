'use client'

import { Navbar } from '@/components/layout'
import { useAdminGetProductsQuery } from '@/lib/store/api/adminApi'

export default function AdminInventoryPage() {
  const { data: products, isLoading } = useAdminGetProductsQuery({})

  const lowStockProducts = products?.filter(
    (product) => product.stock_quantity <= product.low_stock_threshold
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
        {lowStockProducts && lowStockProducts.length > 0 && (
          <div className="mt-6 rounded-lg bg-yellow-50 border border-yellow-200 p-4">
            <h2 className="text-lg font-semibold text-yellow-800">Low Stock Alert</h2>
            <p className="text-sm text-yellow-700">
              {lowStockProducts.length} product(s) are below the low stock threshold.
            </p>
          </div>
        )}
        {isLoading ? (
          <div className="mt-8 text-center">
            <p>Loading inventory...</p>
          </div>
        ) : products && products.length > 0 ? (
          <div className="mt-8 overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
            <table className="min-w-full divide-y divide-gray-300">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    SKU
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Current Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Low Stock Threshold
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {products.map((product) => {
                  const isLowStock = product.stock_quantity <= product.low_stock_threshold
                  return (
                    <tr key={product.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                        {product.name}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{product.sku}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {product.stock_quantity}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {product.low_stock_threshold}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {isLowStock ? (
                          <span className="inline-flex rounded-full bg-red-100 px-2 text-xs font-semibold text-red-800">
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold text-green-800">
                            In Stock
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-8 text-center">
            <p className="text-gray-600">No products found.</p>
          </div>
        )}
      </main>
    </div>
  )
}
