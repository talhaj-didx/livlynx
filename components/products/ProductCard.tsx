'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Heart, ShoppingCart, Eye, Star } from 'lucide-react'
import { cn, formatPrice, getDiscountPercentage } from '@/lib/utils'
import type { ProductWithImages } from '@/types'

interface ProductCardProps {
  product: ProductWithImages
  index?: number
  onAddToCart?: (productId: string) => void
  onAddToWishlist?: (productId: string) => void
}

export function ProductCard({ product, index = 0, onAddToCart, onAddToWishlist }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  const hasDiscount = product.compare_at_price && product.compare_at_price > product.price
  const discountPercent = hasDiscount
    ? getDiscountPercentage(product.price, product.compare_at_price!)
    : 0
  const isOutOfStock = product.stock_quantity === 0
  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 5

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link
        href={`/products/${product.slug}`}
        className="group block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-neutral-100">
          {/* Image Container */}
          <div className="relative aspect-square overflow-hidden bg-neutral-100">
            {/* Skeleton while loading */}
            {!imageLoaded && (
              <div className="absolute inset-0 animate-shimmer" />
            )}

            {product.product_images?.[0] ? (
              <Image
                src={product.product_images[0].image_url}
                alt={product.product_images[0].alt_text || product.name}
                fill
                className={cn(
                  'object-cover transition-all duration-700',
                  isHovered ? 'scale-110' : 'scale-100',
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                )}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                onLoad={() => setImageLoaded(true)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-neutral-100">
                <div className="text-neutral-300">
                  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>
            )}

            {/* Discount Badge */}
            {hasDiscount && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="absolute top-3 left-3 px-2.5 py-1 bg-red-500 text-white text-xs font-bold rounded-full shadow-lg"
              >
                -{discountPercent}%
              </motion.div>
            )}

            {/* Featured Badge */}
            {product.featured && !hasDiscount && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="absolute top-3 left-3 px-2.5 py-1 bg-neutral-900 text-neutral-50 text-xs font-bold rounded-full shadow-lg"
              >
                Featured
              </motion.div>
            )}

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : 20 }}
              transition={{ duration: 0.2 }}
              className="absolute top-3 right-3 flex flex-col gap-2"
            >
              <button
                onClick={(e) => {
                  e.preventDefault()
                  onAddToWishlist?.(product.id)
                }}
                className="p-2.5 bg-white rounded-full shadow-lg hover:bg-red-50 hover:text-red-500 transition-colors"
                aria-label="Add to wishlist"
              >
                <Heart className="h-4 w-4" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault()
                  // Quick view functionality
                }}
                className="p-2.5 bg-white rounded-full shadow-lg hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
                aria-label="Quick view"
              >
                <Eye className="h-4 w-4" />
              </button>
            </motion.div>

            {/* Add to Cart Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isHovered && !isOutOfStock ? 1 : 0, y: isHovered ? 0 : 20 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-3 left-3 right-3"
            >
              <button
                onClick={(e) => {
                  e.preventDefault()
                  onAddToCart?.(product.id)
                }}
                className="w-full py-2.5 bg-neutral-900 text-neutral-50 text-sm font-medium rounded-xl shadow-lg hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
            </motion.div>

            {/* Out of Stock Overlay */}
            {isOutOfStock && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                <span className="px-4 py-2 bg-neutral-900 text-white text-sm font-medium rounded-full">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Category */}
            {product.category && (
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wide">
                {product.category.name}
              </span>
            )}

            {/* Product Name */}
            <h3 className="mt-1 font-semibold text-neutral-900 line-clamp-2 group-hover:text-neutral-600 transition-colors">
              {product.name}
            </h3>

            {/* Short Description */}
            {product.short_description && (
              <p className="mt-1 text-sm text-neutral-500 line-clamp-2">
                {product.short_description}
              </p>
            )}

            {/* Rating (placeholder) */}
            <div className="mt-2 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    'h-3.5 w-3.5',
                    star <= 4 ? 'text-amber-400 fill-amber-400' : 'text-neutral-300'
                  )}
                />
              ))}
              <span className="ml-1 text-xs text-neutral-500">(24)</span>
            </div>

            {/* Price */}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-neutral-900">
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-neutral-400 line-through">
                    {formatPrice(product.compare_at_price!)}
                  </span>
                )}
              </div>

              {isLowStock && (
                <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                  Only {product.stock_quantity} left
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

// Skeleton Loading Component
export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-neutral-100">
      <div className="aspect-square bg-neutral-200 animate-shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-neutral-200 rounded w-1/3 animate-shimmer" />
        <div className="h-5 bg-neutral-200 rounded w-3/4 animate-shimmer" />
        <div className="h-4 bg-neutral-200 rounded w-1/2 animate-shimmer" />
        <div className="flex items-center gap-1 mt-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-3.5 w-3.5 bg-neutral-200 rounded animate-shimmer" />
          ))}
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="h-6 bg-neutral-200 rounded w-1/4 animate-shimmer" />
          <div className="h-5 bg-neutral-200 rounded w-1/5 animate-shimmer" />
        </div>
      </div>
    </div>
  )
}

// Grid Component
export function ProductGrid({
  products,
  isLoading,
  onAddToCart,
  onAddToWishlist,
}: {
  products?: ProductWithImages[]
  isLoading?: boolean
  onAddToCart?: (productId: string) => void
  onAddToWishlist?: (productId: string) => void
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-neutral-100 mb-4">
          <ShoppingCart className="h-8 w-8 text-neutral-400" />
        </div>
        <h3 className="text-lg font-semibold text-neutral-900">No products found</h3>
        <p className="mt-1 text-neutral-500">Try adjusting your search or filter criteria.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
          onAddToCart={onAddToCart}
          onAddToWishlist={onAddToWishlist}
        />
      ))}
    </div>
  )
}
