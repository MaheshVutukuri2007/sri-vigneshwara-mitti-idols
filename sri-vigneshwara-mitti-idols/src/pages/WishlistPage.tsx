import React, { useEffect, useState } from 'react';
import { Heart, ShoppingBag, Trash2, ArrowLeft, Sparkles, LogIn, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import { getProducts } from '../services/db';

interface WishlistPageProps {
  onNavigate: (tab: string, param?: string) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ onNavigate, onOpenAuth }) => {
  const { currentUser, userProfile } = useAuth();
  const { wishlist, toggleWishlist, addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const isLoggedIn = Boolean(currentUser || userProfile);

  useEffect(() => {
    let isMounted = true;
    getProducts().then((data) => {
      if (isMounted) {
        setProducts(data);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleMoveToCart = (product: Product) => {
    addToCart(product, 1);
    toggleWishlist(product.id);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('shop')}
            className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-orange-700 transition-colors bg-white px-3.5 py-2 rounded-xl border border-stone-200 shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" /> Continue Shopping
          </button>

          <span className="text-xs font-semibold text-stone-500 uppercase tracking-widest">
            Sri Vigneshwara Mitti Idols
          </span>
        </div>

        {/* Header Banner */}
        <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl border border-amber-500/20">
          <div className="relative z-10 space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Personal Saved Collection</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100 flex items-center gap-3">
              <Heart className="w-7 h-7 text-orange-500 fill-orange-500" /> My Saved Ganesh Idols
            </h1>
            
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Keep track of your favorite eco-friendly mitti idols, compare craftsmanship details, and move them to your cart whenever you are ready.
            </p>

            {/* Auth Sync Status Badge */}
            {isLoggedIn ? (
              <div className="pt-2 flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Synced to your account ({userProfile?.email || currentUser?.email}) in Firestore Cloud</span>
              </div>
            ) : (
              <div className="pt-3 flex flex-wrap items-center gap-3">
                <span className="text-xs text-amber-200">
                  Sign in to store your wishlist permanently in Firestore across all your devices.
                </span>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-stone-950 text-xs font-extrabold px-4 py-2 rounded-xl shadow-md transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" /> Sign In / Register
                </button>
              </div>
            )}
          </div>

          <div className="absolute right-[-20px] bottom-[-20px] opacity-10 text-amber-300 font-serif text-9xl pointer-events-none select-none">
            ॐ
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-semibold text-stone-500">Loading your saved idols...</p>
          </div>
        ) : wishlistedProducts.length === 0 ? (
          /* Empty Wishlist State */
          <div className="bg-white rounded-3xl border border-stone-200/90 p-12 text-center max-w-lg mx-auto shadow-xs space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              <Heart className="w-8 h-8 text-orange-600" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-serif font-bold text-stone-900 text-xl">Your Wishlist is Empty</h2>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                You haven't saved any Ganesh idols yet. Explore our 100% natural river clay catalog and tap the heart icon to save your favorites!
              </p>
            </div>
            <button
              onClick={() => onNavigate('shop')}
              className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold px-6 py-3 rounded-xl shadow-md transition-all uppercase tracking-wider inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" /> Browse Ganesh Idols
            </button>
          </div>
        ) : (
          /* Wishlist Items Grid */
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                {wishlistedProducts.length} Saved {wishlistedProducts.length === 1 ? 'Idol' : 'Idols'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistedProducts.map((product) => {
                const currentPrice = product.offerPrice || product.price;
                const isDiscounted = Boolean(product.offerPrice && product.offerPrice < product.price);

                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl border border-stone-200/90 hover:border-orange-500/30 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col justify-between"
                  >
                    {/* Top Image & Badge */}
                    <div className="relative w-full aspect-square bg-[#FAFAF8] overflow-hidden group">
                      <img
                        src={product.images && product.images[0] ? product.images[0] : ''}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onClick={() => onNavigate('product-detail', product.id)}
                      />
                      
                      {/* Remove Button */}
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-stone-500 hover:text-red-600 hover:bg-white border border-stone-200 shadow-xs transition-colors"
                        title="Remove from Wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {product.height && (
                        <span className="absolute bottom-3 left-3 bg-stone-900/80 text-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-xs">
                          Height: {product.height}
                        </span>
                      )}
                    </div>

                    {/* Card Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-orange-700 uppercase tracking-wider block">
                          {product.category}
                        </span>
                        <h3
                          onClick={() => onNavigate('product-detail', product.id)}
                          className="font-serif font-bold text-stone-900 text-sm hover:text-orange-700 transition-colors cursor-pointer line-clamp-1"
                        >
                          {product.name}
                        </h3>
                        <p className="text-[11px] text-stone-500 line-clamp-2">
                          {product.description}
                        </p>
                      </div>

                      {/* Pricing */}
                      <div className="flex items-baseline gap-2 pt-1 border-t border-stone-100">
                        <span className="text-base font-bold text-stone-900">
                          ₹{currentPrice.toLocaleString('en-IN')}
                        </span>
                        {isDiscounted && (
                          <span className="text-xs text-stone-400 line-through">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span className="ml-auto text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          Free Vijayawada Delivery
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                          onClick={() => addToCart(product, 1)}
                          disabled={product.stock <= 0}
                          className="py-2.5 px-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-stone-900 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-2xs"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-orange-700" />
                          <span>Add to Cart</span>
                        </button>

                        <button
                          onClick={() => handleMoveToCart(product)}
                          disabled={product.stock <= 0}
                          className="py-2.5 px-3 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-all shadow-2xs"
                        >
                          <span>Move to Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
