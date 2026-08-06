import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, ShoppingBag, Star, Sparkles, Scale, ZoomIn, Flame } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (p: Product) => void;
  onBuyNow?: (p: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelectProduct }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { addToCompare, isInCompare } = useCompare();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isWishlisted = isInWishlist(product.id);
  const isCompared = isInCompare(product.id);

  const rawImage = product.images && product.images[0] ? product.images[0] : '';
  // Do not inject default placeholder image URLs before or instead of the actual image
  const imageUrl = rawImage && !rawImage.includes('plant') ? rawImage : '';

  const isDiscounted = product.offerPrice && product.offerPrice < product.price;
  const discountPercent = isDiscounted
    ? Math.round(((product.price - product.offerPrice) / product.price) * 100)
    : 0;

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent trigger if clicking action buttons inside card
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    onSelectProduct(product);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1.0] }}
      whileHover={{ y: -5 }}
      onClick={handleCardClick}
      className="group bg-white rounded-2xl border border-stone-200/90 hover:border-orange-500/30 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between relative cursor-pointer"
    >
      {/* Top Image Container with Smooth Zoom-on-Hover */}
      <div className="relative w-full aspect-square bg-[#FAF8F5] overflow-hidden">
        {(!imageLoaded || !imageUrl || imageError) && (
          <div className="absolute inset-0 bg-gradient-to-br from-amber-100/70 via-orange-50 to-stone-100 flex items-center justify-center animate-pulse z-0">
            <div className="text-center p-3 space-y-1.5">
              <div className="w-10 h-10 mx-auto rounded-full bg-amber-200/80 border border-amber-300 flex items-center justify-center text-amber-900 font-serif text-lg shadow-inner">
                🪔
              </div>
              <p className="text-[10px] font-extrabold text-amber-900/70 uppercase tracking-widest">
                Sri Ganesha Idol
              </p>
            </div>
          </div>
        )}
        {imageUrl && !imageError && (
          <img
            src={imageUrl}
            alt={product.name}
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setImageError(true);
              setImageLoaded(true);
            }}
            className={`w-full h-full object-cover group-hover:scale-115 group-hover:brightness-[1.03] transition-all duration-500 ease-out transform-gpu ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            loading="lazy"
          />
        )}

        {/* Hover Inspect Detail Badge */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1.5 group-hover:translate-y-0 pointer-events-none">
          <span className="bg-stone-900/90 text-amber-200 text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border border-amber-500/30 flex items-center gap-1.5 backdrop-blur-md">
            <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
            <span>Hover to Inspect Craft</span>
          </span>
        </div>

        {/* Top-Left Badge Tags */}
        <div className="absolute top-3 left-3 z-10 flex flex-col items-start gap-1">
          {product.stock > 0 && product.stock < 5 && (
            <span className="bg-gradient-to-r from-red-600 to-rose-600 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-md tracking-wider uppercase flex items-center gap-1 backdrop-blur-xs border border-white/20 animate-pulse">
              <Flame className="w-3 h-3 text-amber-300 fill-amber-300" />
              <span>Low Stock: Only {product.stock} Left!</span>
            </span>
          )}

          {isDiscounted ? (
            <span className="bg-orange-700 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-xs tracking-wider uppercase">
              {discountPercent}% OFF
            </span>
          ) : product.isBestSeller ? (
            <span className="bg-stone-900/90 text-amber-300 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-xs tracking-wider uppercase flex items-center gap-1 backdrop-blur-xs border border-amber-500/20">
              <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400" /> Best Seller
            </span>
          ) : product.isFeatured ? (
            <span className="bg-orange-900/90 text-amber-100 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs tracking-wider uppercase backdrop-blur-xs">
              Featured
            </span>
          ) : null}
        </div>

        {/* Top-Right Action Buttons: Wishlist & Compare */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCompare(product);
            }}
            className={`p-2 rounded-full transition-all shadow-xs ${
              isCompared
                ? 'bg-amber-900 text-amber-200 border border-amber-600'
                : 'bg-white/90 text-stone-600 hover:bg-white hover:text-amber-800 border border-stone-200/80'
            }`}
            title={isCompared ? 'Remove from comparison' : 'Compare idol size & price'}
          >
            <Scale className={`w-4 h-4 ${isCompared ? 'text-amber-300' : ''}`} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`p-2 rounded-full transition-all shadow-xs ${
              isWishlisted
                ? 'bg-orange-50 text-orange-600 border border-orange-200'
                : 'bg-white/90 text-stone-600 hover:bg-white hover:text-orange-600 border border-stone-200/80'
            }`}
            title="Wishlist"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-orange-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-orange-800 font-semibold tracking-wide">
            <span>{product.category}</span>
            {product.height && <span className="text-stone-500 font-medium">{product.height}</span>}
          </div>

          <h3 className="font-serif font-bold text-stone-900 text-sm sm:text-base line-clamp-1 group-hover:text-orange-800 transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center gap-1.5 text-xs text-amber-600 pt-0.5">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            </div>
            <span className="text-xs font-bold text-stone-800">4.9</span>
            <span className="text-[10px] text-stone-400">(124)</span>
          </div>
        </div>

        {/* Price & Action Button */}
        <div className="pt-2 border-t border-stone-100 space-y-3">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-stone-900">
                ₹{product.offerPrice ? product.offerPrice.toLocaleString('en-IN') : product.price.toLocaleString('en-IN')}
              </span>
              {isDiscounted && (
                <span className="text-xs text-stone-400 line-through">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            {product.stock <= 0 ? (
              <span className="text-[10px] text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-md border border-red-200">
                Sold Out
              </span>
            ) : product.stock < 5 ? (
              <span className="text-[10px] text-red-700 font-extrabold bg-red-50 px-2 py-0.5 rounded-md border border-red-200/80 flex items-center gap-1">
                <Flame className="w-3 h-3 text-red-600 fill-red-600" />
                <span>Only {product.stock} left</span>
              </span>
            ) : null}
          </div>

          {/* Single Primary Action Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (product.stock > 0) {
                addToCart(product, 1);
              } else {
                onSelectProduct(product);
              }
            }}
            disabled={product.stock <= 0}
            className={`w-full py-2.5 px-4 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs ${
              product.stock > 0
                ? 'bg-orange-700 text-white hover:bg-orange-800 active:scale-98'
                : 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};


