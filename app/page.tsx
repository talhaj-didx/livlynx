'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Truck,
  Shield,
  RefreshCw,
  Headphones,
  Star,
  ChevronRight,
  Sparkles,
  Zap,
  Gift,
} from 'lucide-react'
import { Navbar, Footer } from '@/components/layout'
import { ProductCard, ProductCardSkeleton } from '@/components/products/ProductCard'
import { Button } from '@/components/ui/Button'
import { useGetFeaturedProductsQuery, useGetCategoriesQuery } from '@/lib/store/api/productsApi'
import { useCart } from '@/lib/hooks/useCart'

const features = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'On orders over $50',
  },
  {
    icon: Shield,
    title: 'Secure Payment',
    description: '100% protected',
  },
  {
    icon: RefreshCw,
    title: 'Easy Returns',
    description: '30-day return policy',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Dedicated help center',
  },
]

const testimonials = [
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Verified Buyer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    content:
      'Amazing quality products and super fast delivery! The customer service team was incredibly helpful when I had questions.',
    rating: 5,
  },
  {
    id: 2,
    name: 'Michael Chen',
    role: 'Verified Buyer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    content:
      "Best online shopping experience I've ever had. The prices are unbeatable and everything arrived in perfect condition.",
    rating: 5,
  },
  {
    id: 3,
    name: 'Emily Davis',
    role: 'Verified Buyer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    content:
      "I'm a repeat customer for a reason - consistent quality and they always exceed my expectations. Highly recommended!",
    rating: 5,
  },
]

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

export default function Home() {
  const { data: featuredProducts, isLoading: productsLoading } = useGetFeaturedProductsQuery()
  const { data: categories, isLoading: categoriesLoading } = useGetCategoriesQuery()
  const { addToCart } = useCart()

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-neutral-100 via-neutral-50 to-neutral-100">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-neutral-200 rounded-full blur-3xl opacity-50 animate-float" />
            <div className="absolute top-40 -left-40 w-96 h-96 bg-accent-200 rounded-full blur-3xl opacity-20 animate-float" style={{ animationDelay: '1s' }} />
            <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-neutral-200 rounded-full blur-3xl opacity-40 animate-float" style={{ animationDelay: '2s' }} />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left Content */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center lg:text-left"
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-900 text-neutral-50 rounded-full text-sm font-medium mb-6"
                >
                  <Sparkles className="h-4 w-4" />
                  New Arrivals Just Dropped
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 leading-tight"
                >
                  Discover Your
                  <span 
                    className="block text-transparent bg-clip-text"
                    style={{ 
                      backgroundImage: 'linear-gradient(135deg, #1a1a1a 0%, #515151 50%, #e6a817 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}
                  >
                    Perfect Style
                  </span>
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mt-6 text-lg text-neutral-600 max-w-lg mx-auto lg:mx-0"
                >
                  Explore our curated collection of premium products. Quality you can trust,
                  prices you'll love, and a shopping experience you'll remember.
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
                >
                  <Button size="lg" rightIcon={<ArrowRight className="h-5 w-5" />} asChild>
                    <Link href="/products">Shop Now</Link>
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <Link href="/categories">Browse Categories</Link>
                  </Button>
                </motion.div>

                {/* Stats */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-12 grid grid-cols-3 gap-8"
                >
                  <div>
                    <p className="text-3xl font-bold text-neutral-900">50K+</p>
                    <p className="text-sm text-neutral-500">Happy Customers</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-neutral-900">10K+</p>
                    <p className="text-sm text-neutral-500">Products</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-neutral-900">99%</p>
                    <p className="text-sm text-neutral-500">Satisfaction</p>
                  </div>
                </motion.div>
              </motion.div>

              {/* Right Content - Hero Image */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative hidden lg:block"
              >
                <div className="relative w-full aspect-square max-w-lg mx-auto">
                  {/* Decorative Elements */}
                  <div className="absolute inset-0 bg-gradient-to-br from-neutral-700 to-neutral-900 rounded-3xl transform rotate-6 opacity-20" />
                  <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 to-neutral-950 rounded-3xl transform -rotate-3 opacity-10" />
                  <div className="relative bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-3xl p-8 shadow-2xl">
                    <div className="aspect-square rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center">
                      <div className="text-center text-white">
                        <Gift className="h-24 w-24 mx-auto mb-4 opacity-80" />
                        <p className="text-2xl font-semibold">Premium Quality</p>
                        <p className="text-neutral-300 mt-2">Curated just for you</p>
                      </div>
                    </div>
                  </div>
                  {/* Floating Badges */}
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    className="absolute -top-4 -right-4 px-4 py-2 bg-white rounded-xl shadow-lg flex items-center gap-2"
                  >
                    <Zap className="h-5 w-5 text-amber-500" />
                    <span className="font-medium text-neutral-900">Flash Sale</span>
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ repeat: Infinity, duration: 3, delay: 0.5 }}
                    className="absolute -bottom-4 -left-4 px-4 py-2 bg-white rounded-xl shadow-lg flex items-center gap-2"
                  >
                    <Truck className="h-5 w-5 text-green-500" />
                    <span className="font-medium text-neutral-900">Free Delivery</span>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 border-y border-neutral-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  variants={fadeInUp}
                  className="text-center group"
                >
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-neutral-100 text-neutral-700 mb-4 group-hover:bg-neutral-900 group-hover:text-neutral-50 transition-colors duration-300">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-neutral-900">{feature.title}</h3>
                  <p className="mt-1 text-sm text-neutral-500">{feature.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Categories Section */}
        {categories && categories.length > 0 && (
          <section className="py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex items-end justify-between mb-10"
              >
                <div>
                  <h2 className="text-3xl font-bold text-neutral-900">Shop by Category</h2>
                  <p className="mt-2 text-neutral-500">Explore our wide range of categories</p>
                </div>
                <Link
                  href="/categories"
                  className="hidden sm:inline-flex items-center gap-1 text-neutral-900 font-medium hover:text-neutral-700 transition-colors"
                >
                  View All
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </motion.div>

              <motion.div
                variants={staggerContainer}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6"
              >
                {categories.slice(0, 8).map((category, index) => (
                  <motion.div key={category.id} variants={fadeInUp}>
                    <Link
                      href={`/products?category=${category.id}`}
                      className="group block relative overflow-hidden rounded-2xl bg-neutral-100 aspect-square"
                    >
                      {category.image_url ? (
                        <Image
                          src={category.image_url}
                          alt={category.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-neutral-700 to-neutral-900" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                      <div className="absolute inset-0 flex items-end p-4 lg:p-6">
                        <div>
                          <h3 className="text-lg lg:text-xl font-semibold text-white">
                            {category.name}
                          </h3>
                          <p className="mt-1 text-sm text-white/80 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            Shop now <ArrowRight className="h-4 w-4" />
                          </p>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </section>
        )}

        {/* Featured Products Section */}
        <section className="py-20 bg-neutral-50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-end justify-between mb-10"
            >
              <div>
                <h2 className="text-3xl font-bold text-neutral-900">Featured Products</h2>
                <p className="mt-2 text-neutral-500">Handpicked favorites just for you</p>
              </div>
              <Link
                href="/products"
                className="hidden sm:inline-flex items-center gap-1 text-neutral-900 font-medium hover:text-neutral-700 transition-colors"
              >
                View All Products
                <ChevronRight className="h-4 w-4" />
              </Link>
            </motion.div>

            {productsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : featuredProducts && featuredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.slice(0, 8).map((product, index) => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    index={index}
                    onAddToCart={(productId) => addToCart({ product_id: productId, quantity: 1 })}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-neutral-500">No featured products available.</p>
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-12 text-center sm:hidden"
            >
              <Button variant="outline" asChild>
                <Link href="/products">View All Products</Link>
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Promo Banner */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-neutral-900 to-neutral-800 p-8 lg:p-16"
            >
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-20 -right-20 w-60 h-60 bg-accent-500/20 rounded-full blur-2xl" />
                <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-accent-500/10 rounded-full blur-2xl" />
              </div>
              <div className="relative grid lg:grid-cols-2 gap-8 items-center">
                <div className="text-center lg:text-left">
                  <h2 className="text-3xl lg:text-4xl font-bold text-white">
                    Get 20% Off Your First Order
                  </h2>
                  <p className="mt-4 text-lg text-neutral-300">
                    Sign up for our newsletter and receive exclusive deals, early access to new
                    arrivals, and a 20% discount on your first purchase.
                  </p>
                  <form className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto lg:mx-0">
                    <input
                      type="email"
                      placeholder="Enter your email"
                      className="flex-1 px-4 py-3 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50"
                    />
                    <Button
                      variant="accent"
                      size="lg"
                    >
                      Subscribe
                    </Button>
                  </form>
                </div>
                <div className="hidden lg:flex justify-center">
                  <div className="relative">
                    <div className="w-64 h-64 bg-accent-500/20 rounded-3xl rotate-12 absolute -inset-4" />
                    <div className="relative w-64 h-64 bg-accent-500/30 rounded-3xl flex items-center justify-center">
                      <div className="text-center text-white">
                        <span className="text-6xl font-bold">20%</span>
                        <p className="text-xl mt-2">OFF</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-neutral-50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-neutral-900">What Our Customers Say</h2>
              <p className="mt-2 text-neutral-500">
                Join thousands of satisfied customers worldwide
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              className="grid md:grid-cols-3 gap-6"
            >
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={testimonial.id}
                  variants={fadeInUp}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= testimonial.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-neutral-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-neutral-600 leading-relaxed">{testimonial.content}</p>
                  <div className="mt-6 flex items-center gap-3">
                    <Image
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      width={48}
                      height={48}
                      className="rounded-full bg-neutral-100"
                    />
                    <div>
                      <p className="font-semibold text-neutral-900">{testimonial.name}</p>
                      <p className="text-sm text-neutral-500">{testimonial.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
