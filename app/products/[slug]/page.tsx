'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Heart,
  ShoppingCart,
  Share2,
  Truck,
  Shield,
  RefreshCw,
  Star,
  Check,
} from 'lucide-react'
import { Navbar, Footer } from '@/components/layout'
import { ProductCard, ProductCardSkeleton } from '@/components/products/ProductCard'
import { Button } from '@/components/ui/Button'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { useGetProductQuery, useGetProductsQuery } from '@/lib/store/api/productsApi'
import { useAddToCartMutation } from '@/lib/store/api/cartApi'
import { useToast } from '@/components/ui/Toast'
import { cn, formatPrice, getDiscountPercentage } from '@/lib/utils'

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const { success, error: showError } = useToast()

  const { data: product, isLoading } = useGetProductQuery(slug)
  const { data: relatedProducts } = useGetProductsQuery(
    { category: product?.category_id || undefined },
    { skip: !product?.category_id }
  )
  const [addToCart, { isLoading: isAddingToCart }] = useAddToCartMutation()

  const [selectedVariant, setSelectedVariant] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isWishlisted, setIsWishlisted] = useState(false)

  const handleAddToCart = async () => {
    if (!product) return

    try {
      await addToCart({
        product_id: product.id,
        variant_id: selectedVariant || undefined,
        quantity,
      }).unwrap()
      success('Added to cart successfully!')
    } catch (err: any) {
      if (err.error?.includes('Not authenticated')) {
        showError('Please sign in to add items to cart')
        router.push(`/auth/login?redirect=/products/${slug}`)
      } else {
        showError(err.error || 'Failed to add to cart')
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton variant="rectangular" className="aspect-square rounded-2xl" />
            <div className="space-y-6">
              <Skeleton width="30%" height={20} />
              <Skeleton width="80%" height={36} />
              <Skeleton width="40%" height={32} />
              <Skeleton count={4} />
              <Skeleton width="100%" height={48} className="mt-8" />
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-2xl font-bold text-neutral-900 mb-4">Product Not Found</h1>
          <p className="text-neutral-500 mb-8">The product you're looking for doesn't exist.</p>
          <Button asChild>
            <Link href="/products">Browse Products</Link>
          </Button>
        </main>
      </div>
    )
  }

  const price = selectedVariant
    ? product.product_variants?.find((v) => v.id === selectedVariant)?.price ?? product.price
    : product.price

  const stock = selectedVariant
    ? product.product_variants?.find((v) => v.id === selectedVariant)?.stock_quantity ??
      product.stock_quantity
    : product.stock_quantity

  const hasDiscount = product.compare_at_price && product.compare_at_price > price
  const discountPercent = hasDiscount ? getDiscountPercentage(price, product.compare_at_price!) : 0
  const images = product.product_images || []

  const filteredRelated = relatedProducts?.filter((p) => p.id !== product.id).slice(0, 4) || []

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main>
        {/* Breadcrumb */}
        <div className="bg-neutral-50 border-b border-neutral-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
            <nav className="flex items-center gap-2 text-sm">
              <Link href="/" className="text-neutral-500 hover:text-neutral-900 transition-colors">
                Home
              </Link>
              <ChevronRight className="h-4 w-4 text-neutral-400" />
              <Link href="/products" className="text-neutral-500 hover:text-neutral-900 transition-colors">
                Products
              </Link>
              {product.category && (
                <>
                  <ChevronRight className="h-4 w-4 text-neutral-400" />
                  <Link
                    href={`/products?category=${product.category_id}`}
                    className="text-neutral-500 hover:text-neutral-900 transition-colors"
                  >
                    {product.category.name}
                  </Link>
                </>
              )}
              <ChevronRight className="h-4 w-4 text-neutral-400" />
              <span className="text-neutral-900 font-medium truncate">{product.name}</span>
            </nav>
          </div>
        </div>

        {/* Product Section */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-neutral-100">
                {images.length > 0 ? (
                  <>
                    <Image
                      src={images[selectedImageIndex].image_url}
                      alt={images[selectedImageIndex].alt_text || product.name}
                      fill
                      className="object-cover"
                      priority
                    />
                    {images.length > 1 && (
                      <>
                        <button
                          onClick={() =>
                            setSelectedImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
                          }
                          className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 backdrop-blur rounded-full shadow-lg hover:bg-white transition-colors"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() =>
                            setSelectedImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 backdrop-blur rounded-full shadow-lg hover:bg-white transition-colors"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-neutral-300">
                    <div className="text-center">
                      <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <p className="mt-2">No image available</p>
                    </div>
                  </div>
                )}

                {/* Discount Badge */}
                {hasDiscount && (
                  <div className="absolute top-4 left-4 px-3 py-1.5 bg-red-500 text-white text-sm font-bold rounded-full">
                    -{discountPercent}% OFF
                  </div>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto no-scrollbar">
                  {images.map((image, index) => (
                    <button
                      key={image.id}
                      onClick={() => setSelectedImageIndex(index)}
                      className={cn(
                        'relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all',
                        selectedImageIndex === index
                          ? 'border-primary-600 ring-2 ring-primary-600/20'
                          : 'border-transparent hover:border-neutral-300'
                      )}
                    >
                      <Image
                        src={image.image_url}
                        alt={image.alt_text || `${product.name} ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col"
            >
              {/* Category & Status */}
              <div className="flex items-center gap-3 mb-4">
                {product.category && (
                  <Badge variant="primary">{product.category.name}</Badge>
                )}
                {product.featured && <Badge variant="info">Featured</Badge>}
              </div>

              {/* Title */}
              <h1 className="text-2xl lg:text-3xl font-bold text-neutral-900">{product.name}</h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        'h-5 w-5',
                        star <= 4 ? 'text-amber-400 fill-amber-400' : 'text-neutral-300'
                      )}
                    />
                  ))}
                </div>
                <span className="text-sm text-neutral-500">(24 reviews)</span>
              </div>

              {/* Price */}
              <div className="mt-6 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-neutral-900">{formatPrice(price)}</span>
                {hasDiscount && (
                  <span className="text-xl text-neutral-400 line-through">
                    {formatPrice(product.compare_at_price!)}
                  </span>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div className="mt-6">
                  <p className="text-neutral-600 leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Variants */}
              {product.product_variants && product.product_variants.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-medium text-neutral-900 mb-3">Select Variant</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.product_variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant.id)}
                        className={cn(
                          'px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                          selectedVariant === variant.id
                            ? 'border-primary-600 bg-primary-50 text-primary-600'
                            : 'border-neutral-200 text-neutral-700 hover:border-primary-300'
                        )}
                      >
                        {variant.name}
                        {variant.price && variant.price !== product.price && (
                          <span className="ml-2 text-neutral-500">
                            {formatPrice(variant.price)}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="mt-6">
                <h3 className="text-sm font-medium text-neutral-900 mb-3">Quantity</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 hover:bg-neutral-100 transition-colors"
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                      className="p-3 hover:bg-neutral-100 transition-colors"
                      disabled={quantity >= stock}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-sm text-neutral-500">
                    {stock > 0 ? (
                      stock <= 10 ? (
                        <span className="text-amber-600">Only {stock} left in stock</span>
                      ) : (
                        <span className="text-green-600">In stock</span>
                      )
                    ) : (
                      <span className="text-red-600">Out of stock</span>
                    )}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleAddToCart}
                  disabled={stock === 0 || isAddingToCart}
                  isLoading={isAddingToCart}
                  size="lg"
                  fullWidth
                  leftIcon={<ShoppingCart className="h-5 w-5" />}
                >
                  {stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={cn(isWishlisted && 'border-red-500 text-red-500 bg-red-50')}
                >
                  <Heart className={cn('h-5 w-5', isWishlisted && 'fill-red-500')} />
                </Button>
                <Button variant="outline" size="lg">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>

              {/* Features */}
              <div className="mt-8 grid grid-cols-3 gap-4 pt-8 border-t border-neutral-200">
                <div className="text-center">
                  <Truck className="h-6 w-6 mx-auto text-primary-600 mb-2" />
                  <p className="text-xs text-neutral-600">Free Shipping</p>
                </div>
                <div className="text-center">
                  <Shield className="h-6 w-6 mx-auto text-primary-600 mb-2" />
                  <p className="text-xs text-neutral-600">Secure Payment</p>
                </div>
                <div className="text-center">
                  <RefreshCw className="h-6 w-6 mx-auto text-primary-600 mb-2" />
                  <p className="text-xs text-neutral-600">Easy Returns</p>
                </div>
              </div>

              {/* SKU */}
              <div className="mt-6 pt-6 border-t border-neutral-200">
                <p className="text-sm text-neutral-500">
                  <span className="font-medium text-neutral-700">SKU:</span> {product.sku}
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Related Products */}
        {filteredRelated.length > 0 && (
          <section className="bg-neutral-50 py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold text-neutral-900 mb-8">Related Products</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredRelated.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
