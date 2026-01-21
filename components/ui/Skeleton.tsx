'use client'

import { cn } from '@/lib/utils'

interface SkeletonProps {
  className?: string
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded'
  width?: string | number
  height?: string | number
  count?: number
}

export function Skeleton({
  className,
  variant = 'text',
  width,
  height,
  count = 1,
}: SkeletonProps) {
  const baseClasses = 'animate-shimmer bg-neutral-200'

  const variantClasses = {
    text: 'rounded h-4',
    circular: 'rounded-full',
    rectangular: 'rounded-none',
    rounded: 'rounded-lg',
  }

  const style: React.CSSProperties = {
    width: width,
    height: height,
  }

  if (count === 1) {
    return (
      <div
        className={cn(baseClasses, variantClasses[variant], className)}
        style={style}
      />
    )
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn(baseClasses, variantClasses[variant], className)}
          style={style}
        />
      ))}
    </div>
  )
}

// Pre-built skeleton components
export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      <Skeleton variant="rectangular" className="aspect-square w-full" />
      <div className="p-4 space-y-3">
        <Skeleton width="40%" height={12} />
        <Skeleton width="80%" height={18} />
        <Skeleton width="60%" height={14} />
        <div className="flex items-center justify-between pt-2">
          <Skeleton width="30%" height={20} />
          <Skeleton width="20%" height={14} />
        </div>
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function CartItemSkeleton() {
  return (
    <div className="flex gap-4 p-4 bg-white rounded-xl">
      <Skeleton variant="rounded" className="w-24 h-24 flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton width="70%" height={18} />
        <Skeleton width="40%" height={14} />
        <Skeleton width="30%" height={16} />
      </div>
      <div className="flex flex-col items-end gap-2">
        <Skeleton width={60} height={16} />
        <Skeleton width={80} height={32} />
      </div>
    </div>
  )
}

export function OrderSkeleton() {
  return (
    <div className="p-6 bg-white rounded-xl space-y-4">
      <div className="flex justify-between">
        <Skeleton width="30%" height={20} />
        <Skeleton width="20%" height={16} />
      </div>
      <div className="flex gap-4">
        <Skeleton variant="rounded" className="w-16 h-16" />
        <div className="flex-1 space-y-2">
          <Skeleton width="60%" height={16} />
          <Skeleton width="40%" height={14} />
        </div>
      </div>
      <div className="flex justify-between pt-2 border-t">
        <Skeleton width="25%" height={18} />
        <Skeleton width="20%" height={18} />
      </div>
    </div>
  )
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <Skeleton width={i === 0 ? '70%' : '50%'} height={16} />
        </td>
      ))}
    </tr>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="p-6 bg-white rounded-xl">
      <Skeleton width="50%" height={14} className="mb-2" />
      <Skeleton width="40%" height={32} />
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton variant="circular" width={48} height={48} />
      <div className="space-y-2">
        <Skeleton width={120} height={18} />
        <Skeleton width={180} height={14} />
      </div>
    </div>
  )
}
