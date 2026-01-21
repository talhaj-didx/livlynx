'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  Search,
  Grid3X3,
  LayoutGrid,
  ArrowUpDown,
} from 'lucide-react'
import { Navbar, Footer } from '@/components/layout'
import { ProductCard, ProductCardSkeleton, ProductGrid } from '@/components/products/ProductCard'
import { Button } from '@/components/ui/Button'
import { useGetProductsQuery, useGetCategoriesQuery } from '@/lib/store/api/productsApi'
import { useAddToCartMutation } from '@/lib/store/api/cartApi'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A to Z' },
]

function ProductsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { success, error: showError } = useToast()
  
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [gridCols, setGridCols] = useState<3 | 4>(4)

  const { data: products, isLoading } = useGetProductsQuery({
    category: selectedCategory || undefined,
    search: searchTerm || undefined,
  })
  const { data: categories } = useGetCategoriesQuery()
  const [addToCart] = useAddToCartMutation()

  // Update URL with filters
  useEffect(() => {
    const params = new URLSearchParams()
    if (selectedCategory) params.set('category', selectedCategory)
    if (searchTerm) params.set('search', searchTerm)
    if (sortBy !== 'newest') params.set('sort', sortBy)
    
    const newUrl = params.toString() ? `/products?${params.toString()}` : '/products'
    router.replace(newUrl, { scroll: false })
  }, [selectedCategory, searchTerm, sortBy, router])

  // Sort products
  const sortedProducts = products ? [...products].sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return a.price - b.price
      case 'price_desc':
        return b.price - a.price
      case 'name':
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  }) : []

  const handleAddToCart = async (productId: string) => {
    try {
      await addToCart({ product_id: productId, quantity: 1 }).unwrap()
      success('Added to cart successfully!')
    } catch (err: any) {
      if (err.error?.includes('Not authenticated')) {
        showError('Please sign in to add items to cart')
        router.push('/auth/login?redirect=/products')
      } else {
        showError(err.error || 'Failed to add to cart')
      }
    }
  }

  const clearFilters = () => {
    setSelectedCategory('')
    setSearchTerm('')
    setSortBy('newest')
  }

  const activeFiltersCount = [selectedCategory, searchTerm].filter(Boolean).length

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navbar />
      
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-neutral-900">Products</h1>
          <p className="mt-2 text-neutral-500">
            {isLoading
              ? 'Loading products...'
              : `Showing ${sortedProducts.length} products`}
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar Filters */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden lg:block w-64 flex-shrink-0"
          >
            <div className="sticky top-24 bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-neutral-900">Filters</h2>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Search
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Categories */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-3">
                  Categories
                </label>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                      !selectedCategory
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-neutral-600 hover:bg-neutral-100'
                    )}
                  >
                    All Categories
                  </button>
                  {categories?.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={cn(
                        'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                        selectedCategory === category.id
                          ? 'bg-primary-50 text-primary-600 font-medium'
                          : 'text-neutral-600 hover:bg-neutral-100'
                      )}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-wrap items-center justify-between gap-4 mb-6"
            >
              {/* Mobile Filter Button */}
              <button
                onClick={() => setIsFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl border border-neutral-200 text-sm font-medium hover:bg-neutral-50 transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFiltersCount > 0 && (
                  <span className="flex items-center justify-center w-5 h-5 text-xs bg-primary-600 text-white rounded-full">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-3 ml-auto">
                {/* Sort Dropdown */}
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none px-4 py-2.5 pr-10 bg-white rounded-xl border border-neutral-200 text-sm font-medium cursor-pointer hover:bg-neutral-50 transition-colors"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
                </div>

                {/* Grid Toggle */}
                <div className="hidden md:flex items-center bg-white rounded-xl border border-neutral-200 p-1">
                  <button
                    onClick={() => setGridCols(3)}
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      gridCols === 3 ? 'bg-primary-600 text-white' : 'text-neutral-400 hover:text-neutral-600'
                    )}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setGridCols(4)}
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      gridCols === 4 ? 'bg-primary-600 text-white' : 'text-neutral-400 hover:text-neutral-600'
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Active Filters */}
            <AnimatePresence>
              {(selectedCategory || searchTerm) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-wrap items-center gap-2 mb-6"
                >
                  {selectedCategory && (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full text-sm">
                      {categories?.find((c) => c.id === selectedCategory)?.name}
                      <button onClick={() => setSelectedCategory('')}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  )}
                  {searchTerm && (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full text-sm">
                      Search: {searchTerm}
                      <button onClick={() => setSearchTerm('')}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Products Grid */}
            {isLoading ? (
              <div className={cn(
                'grid gap-6',
                gridCols === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              )}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : sortedProducts.length > 0 ? (
              <div className={cn(
                'grid gap-6',
                gridCols === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              )}>
                {sortedProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-neutral-100 mb-4">
                  <Search className="h-8 w-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900">No products found</h3>
                <p className="mt-1 text-neutral-500 mb-6">
                  Try adjusting your search or filter criteria.
                </p>
                <Button onClick={clearFilters} variant="outline">
                  Clear Filters
                </Button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        <AnimatePresence>
          {isFilterOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 lg:hidden"
                onClick={() => setIsFilterOpen(false)}
              />
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white z-50 lg:hidden overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Filters</h2>
                    <button
                      onClick={() => setIsFilterOpen(false)}
                      className="p-2 -m-2 text-neutral-400 hover:text-neutral-600"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>

                  {/* Search */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Search
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search products..."
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                      />
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-neutral-700 mb-3">
                      Categories
                    </label>
                    <div className="space-y-2">
                      <button
                        onClick={() => setSelectedCategory('')}
                        className={cn(
                          'w-full text-left px-4 py-3 rounded-xl text-sm transition-colors',
                          !selectedCategory
                            ? 'bg-primary-50 text-primary-600 font-medium'
                            : 'bg-neutral-100 text-neutral-600'
                        )}
                      >
                        All Categories
                      </button>
                      {categories?.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.id)}
                          className={cn(
                            'w-full text-left px-4 py-3 rounded-xl text-sm transition-colors',
                            selectedCategory === category.id
                              ? 'bg-primary-50 text-primary-600 font-medium'
                              : 'bg-neutral-100 text-neutral-600'
                          )}
                        >
                          {category.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" fullWidth onClick={clearFilters}>
                      Clear All
                    </Button>
                    <Button fullWidth onClick={() => setIsFilterOpen(false)}>
                      Apply Filters
                    </Button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent" />
      </div>
    }>
      <ProductsContent />
    </Suspense>
  )
}
