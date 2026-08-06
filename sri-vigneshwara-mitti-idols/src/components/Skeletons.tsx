import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-stone-200/90 overflow-hidden flex flex-col justify-between shadow-2xs animate-pulse">
      {/* Image Placeholder */}
      <div className="aspect-square bg-stone-200/80 relative w-full flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-stone-300/60" />
      </div>

      {/* Details Placeholder */}
      <div className="p-4 space-y-3">
        {/* Category & Badge */}
        <div className="flex items-center justify-between">
          <div className="h-3.5 bg-amber-100 rounded-md w-24" />
          <div className="h-3.5 bg-stone-100 rounded-md w-12" />
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <div className="h-5 bg-stone-200/90 rounded-lg w-4/5" />
          <div className="h-3 bg-stone-100 rounded-md w-2/3" />
        </div>

        {/* Specs Pill */}
        <div className="flex items-center gap-2 pt-1">
          <div className="h-4 bg-amber-50 rounded-md w-16 border border-amber-100" />
          <div className="h-4 bg-amber-50 rounded-md w-20 border border-amber-100" />
        </div>

        {/* Price & Action Button */}
        <div className="flex items-center justify-between pt-3 border-t border-stone-100">
          <div className="space-y-1">
            <div className="h-6 bg-stone-200/90 rounded-lg w-20" />
            <div className="h-3 bg-emerald-100 rounded-md w-16" />
          </div>
          <div className="h-9 w-28 bg-amber-600/30 rounded-xl" />
        </div>
      </div>
    </div>
  );
};

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
};

export const CategoryCardSkeleton: React.FC = () => {
  return (
    <div className="rounded-2xl overflow-hidden aspect-16/9 sm:aspect-4/3 bg-stone-200/80 animate-pulse relative p-4 flex flex-col justify-end">
      <div className="space-y-2">
        <div className="h-5 bg-stone-300/80 rounded-md w-1/2" />
        <div className="h-3 bg-stone-300/50 rounded-md w-3/4" />
      </div>
    </div>
  );
};

export const ProductDetailSkeleton: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="flex items-center gap-2">
        <div className="h-4 bg-stone-200 rounded-md w-16" />
        <span className="text-stone-300">/</span>
        <div className="h-4 bg-stone-200 rounded-md w-24" />
        <span className="text-stone-300">/</span>
        <div className="h-4 bg-stone-300 rounded-md w-36" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        {/* Left Column: Image Gallery Skeleton */}
        <div className="space-y-4">
          <div className="aspect-square bg-stone-200/80 rounded-3xl border border-stone-200 w-full flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-stone-300/60" />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-20 h-20 bg-stone-200/80 rounded-xl shrink-0" />
            ))}
          </div>
        </div>

        {/* Right Column: Information Skeleton */}
        <div className="space-y-6">
          {/* Badge & Category */}
          <div className="flex items-center gap-2">
            <div className="h-5 bg-amber-100 rounded-full w-28" />
            <div className="h-5 bg-emerald-100 rounded-full w-20" />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <div className="h-8 bg-stone-300/80 rounded-xl w-4/5" />
            <div className="h-4 bg-amber-100/80 rounded-md w-1/3" />
          </div>

          {/* Price Box */}
          <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-100 flex items-center justify-between">
            <div className="space-y-1">
              <div className="h-8 bg-stone-300/90 rounded-lg w-32" />
              <div className="h-3 bg-stone-200 rounded-md w-24" />
            </div>
            <div className="h-6 bg-amber-200/60 rounded-lg w-28" />
          </div>

          {/* Description */}
          <div className="space-y-2 pt-2">
            <div className="h-3.5 bg-stone-200 rounded-md w-full" />
            <div className="h-3.5 bg-stone-200 rounded-md w-11/12" />
            <div className="h-3.5 bg-stone-200 rounded-md w-4/5" />
          </div>

          {/* Highlights Grid */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 bg-stone-100 rounded-2xl p-3 space-y-1.5 border border-stone-200/60">
                <div className="h-3 bg-stone-200 rounded w-16" />
                <div className="h-4 bg-stone-300 rounded w-24" />
              </div>
            ))}
          </div>

          {/* Add to Cart & Buy Buttons */}
          <div className="space-y-3 pt-4 border-t border-stone-200/80">
            <div className="flex gap-3">
              <div className="h-12 bg-amber-800/30 rounded-2xl flex-1" />
              <div className="h-12 bg-orange-700/30 rounded-2xl flex-1" />
            </div>
            <div className="h-10 bg-emerald-600/20 rounded-2xl w-full" />
          </div>

          {/* Trust Features */}
          <div className="p-4 bg-stone-100/80 rounded-2xl h-20" />
        </div>
      </div>
    </div>
  );
};
