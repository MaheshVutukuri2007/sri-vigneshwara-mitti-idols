import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  MessageSquare,
  Star,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Mail,
  Phone,
  Search,
  Filter,
  X,
  SlidersHorizontal,
  Flame,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { Product, Banner, Review } from '../types';
import { getProducts, getBanners, getReviews } from '../services/db';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeletons';

interface HomePageProps {
  onNavigate: (tab: string, param?: string) => void;
  onSelectProduct?: (p: Product) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectProduct }) => {
  const handleSelectProduct = (p: Product) => {
    if (onSelectProduct) {
      onSelectProduct(p);
    } else {
      onNavigate('product-detail', p.id);
    }
  };
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loadingBanners, setLoadingBanners] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);

  // Explore Idols Dashboard State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedTag, setSelectedTag] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');

  useEffect(() => {
    setLoadingBanners(true);
    getBanners()
      .then(setBanners)
      .finally(() => setLoadingBanners(false));

    getReviews().then((revs) => setReviews(revs.filter((r) => r.isApproved)));

    setLoadingProducts(true);
    getProducts()
      .then(setProducts)
      .finally(() => setLoadingProducts(false));
  }, []);

  // Banner autoplay
  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners]);

  const featuredProducts = products.filter((p) => p.isFeatured && p.isEnabled !== false);
  const bestSellerProducts = products.filter((p) => p.isBestSeller && p.isEnabled !== false);
  const displayBestSellers = bestSellerProducts.length > 0 ? bestSellerProducts : products.filter((p) => p.isEnabled !== false);

  // Dashboard Idol Filtering
  let dashboardProducts = products.filter((p) => p.isEnabled !== false);

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    dashboardProducts = dashboardProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.height.toLowerCase().includes(q)
    );
  }

  if (selectedSize !== 'All') {
    if (selectedSize === 'Below 12 Inch' || selectedSize === 'below 12 inch') {
      dashboardProducts = dashboardProducts.filter((p) => {
        const hNum = parseInt(p.height, 10);
        return !isNaN(hNum) && hNum < 12;
      });
    } else if (selectedSize === '12 Inch' || selectedSize === '12 inch') {
      dashboardProducts = dashboardProducts.filter((p) => {
        const hNum = parseInt(p.height, 10);
        return !isNaN(hNum) && hNum === 12;
      });
    } else if (selectedSize === 'Above 12 Inch' || selectedSize === 'above 12 inch') {
      dashboardProducts = dashboardProducts.filter((p) => {
        const hNum = parseInt(p.height, 10);
        return !isNaN(hNum) && hNum > 12;
      });
    } else if (selectedSize === '9-12 Inch') {
      dashboardProducts = dashboardProducts.filter(
        (p) => p.height.includes('9') || p.height.includes('12')
      );
    } else if (selectedSize === '14-18 Inch') {
      dashboardProducts = dashboardProducts.filter(
        (p) => p.height.includes('14') || p.height.includes('18')
      );
    } else if (selectedSize === '18+ Inch') {
      dashboardProducts = dashboardProducts.filter((p) => {
        const hNum = parseInt(p.height, 10);
        return !isNaN(hNum) && hNum >= 18;
      });
    }
  }

  if (selectedTag !== 'All') {
    if (selectedTag === 'Best Sellers') {
      dashboardProducts = dashboardProducts.filter((p) => p.isBestSeller);
    } else if (selectedTag === 'Featured') {
      dashboardProducts = dashboardProducts.filter((p) => p.isFeatured);
    } else if (selectedTag === 'Low Stock') {
      dashboardProducts = dashboardProducts.filter((p) => p.stock > 0 && p.stock < 5);
    }
  }

  if (sortBy === 'price-low') {
    dashboardProducts.sort((a, b) => (a.offerPrice || a.price) - (b.offerPrice || b.price));
  } else if (sortBy === 'price-high') {
    dashboardProducts.sort((a, b) => (b.offerPrice || b.price) - (a.offerPrice || a.price));
  }

  const hasActiveFilters = searchQuery !== '' || selectedSize !== 'All' || selectedTag !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSize('All');
    setSelectedTag('All');
    setSortBy('recommended');
  };

  return (
    <div className="space-y-16 pb-20 bg-warm-canvas">
      {/* Hero Banner Section */}
      {loadingBanners ? (
        <section className="relative w-full h-[180px] sm:h-[280px] md:h-[380px] bg-stone-950 text-amber-400 flex items-center justify-center m-0 p-0 border-b border-amber-900/40">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
            <span className="text-xs font-mono text-amber-200/80">Loading banners...</span>
          </div>
        </section>
      ) : banners.length === 0 ? null : (
        <section className="relative w-full h-[280px] md:h-[420px] lg:h-[520px] bg-black text-amber-50 overflow-hidden shadow-2xl border-b border-amber-900/40 m-0 p-0 flex items-center justify-center">
          <div className="relative w-full h-full overflow-hidden bg-black m-0 p-0 flex items-center justify-center">
            {/* Clickable Banner Container displaying full artwork edge-to-edge */}
            <div
              onClick={() => onNavigate(banners[activeBannerIdx]?.targetUrl?.replace('/', '') || 'shop')}
              className="cursor-pointer relative w-full h-full bg-black overflow-hidden m-0 p-0 flex items-center justify-center"
            >
              {banners[activeBannerIdx]?.imageUrl ? (
                <img
                  src={banners[activeBannerIdx]?.imageUrl}
                  alt={banners[activeBannerIdx]?.title || 'Website Hero Banner'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain md:object-cover object-center block transition-all duration-300"
                />
              ) : null}

              {/* Text Overlay - Only rendered if showTextOverlay is explicitly turned on by Admin */}
              {banners[activeBannerIdx]?.showTextOverlay && (
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent flex items-center px-6 sm:px-12 lg:px-16 py-6 z-10">
                  <div className="w-[85%] sm:w-[65%] md:w-[60%] space-y-2 sm:space-y-3 text-amber-50">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[10px] sm:text-xs font-bold rounded-full backdrop-blur-md">
                      <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" /> Sanctified Handcrafted Idols
                    </div>
                    <h1 className="text-lg sm:text-2xl lg:text-3xl font-serif font-bold text-amber-50 tracking-tight leading-tight">
                      {banners[activeBannerIdx]?.title}
                    </h1>
                    <div className="pt-1">
                      <button className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold px-4 py-2 sm:px-6 sm:py-2.5 rounded-xl shadow-md text-[10px] sm:text-xs uppercase tracking-wider flex items-center gap-2">
                        <span>Explore Collection</span>
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Slider Navigation Arrows & Dots */}
            {banners.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveBannerIdx((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-2.5 rounded-full bg-stone-950/80 hover:bg-stone-900 text-amber-300 border border-amber-500/30 shadow-lg backdrop-blur-md transition-transform active:scale-90"
                  aria-label="Previous banner"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveBannerIdx((prev) => (prev + 1) % banners.length);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-2.5 rounded-full bg-stone-950/80 hover:bg-stone-900 text-amber-300 border border-amber-500/30 shadow-lg backdrop-blur-md transition-transform active:scale-90"
                  aria-label="Next banner"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                {/* Slider Dots */}
                <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 bg-stone-950/80 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full backdrop-blur-md border border-amber-500/20">
                  {banners.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveBannerIdx(idx);
                      }}
                      className={`h-1.5 sm:h-2 rounded-full transition-all ${
                        idx === activeBannerIdx ? 'w-4 sm:w-6 bg-amber-400' : 'w-1.5 sm:w-2 bg-white/40 hover:bg-white/80'
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Explore Idols Dashboard */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-gradient-to-br from-amber-50/80 via-white to-orange-50/50 rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-md space-y-6">
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200/60 pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold uppercase tracking-widest rounded-full mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                Explore Idols Dashboard
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                Handcrafted Mitti Ganesh Catalog
              </h2>
              <p className="text-xs text-stone-600 mt-1">
                Filter by idol height, posture styles, special offers, and low stock availability.
              </p>
            </div>

            {/* Quick Action Button */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate('shop')}
                className="bg-amber-900 hover:bg-amber-800 text-amber-100 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <span>Full Shop Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Controls Bar: Search, Filters, Sorting */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Search Box */}
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search idols by name, height, or posture..."
                  className="w-full pl-10 pr-9 py-2.5 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Tag Quick Filter Pills */}
              <div className="md:col-span-4 flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
                {['All', 'Best Sellers', 'Featured', 'Low Stock'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                      selectedTag === tag
                        ? 'bg-amber-900 text-white border-amber-900 shadow-xs'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-amber-50'
                    }`}
                  >
                    {tag === 'Low Stock' && <Flame className="w-3 h-3 text-red-500 inline mr-1 fill-red-500" />}
                    {tag}
                  </button>
                ))}
              </div>

              {/* Sort By Dropdown */}
              <div className="md:col-span-3 flex items-center gap-2 justify-end">
                <SlidersHorizontal className="w-4 h-4 text-amber-800" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Size Height Selector Pills */}
            <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-amber-200/40">
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mr-1">
                Height Size:
              </span>
              {['All', 'Below 12 Inch', '12 Inch', 'Above 12 Inch'].map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border cursor-pointer ${
                    selectedSize === size
                      ? 'bg-orange-800 text-amber-50 border-orange-800'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-amber-400'
                  }`}
                >
                  {size}
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="ml-auto text-xs text-red-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="flex items-center justify-between text-xs text-stone-600 bg-white/70 px-4 py-2 rounded-xl border border-stone-200/60 font-medium">
            <span>
              Showing <strong className="text-amber-900">{dashboardProducts.length}</strong> Eco-Friendly Clay Idols
            </span>
            <span className="hidden sm:inline text-amber-800 font-semibold">
              🚚 Free Doorstep Delivery in Vijayawada
            </span>
          </div>

          {/* Products Grid */}
          {loadingProducts ? (
            <ProductGridSkeleton count={4} />
          ) : dashboardProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {dashboardProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelectProduct={handleSelectProduct}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white/80 rounded-2xl border border-dashed border-amber-300 p-8 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 flex items-center justify-center text-amber-800 text-xl font-serif">
                🪔
              </div>
              <h3 className="font-serif font-bold text-stone-900 text-base">No idols match your filters</h3>
              <p className="text-xs text-stone-600 max-w-sm mx-auto">
                Try searching with different terms or reset your active filters to view all available Ganesha idols.
              </p>
              <button
                onClick={resetFilters}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-amber-800 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-amber-900 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </motion.section>

      {/* Best Sellers */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-end justify-between mb-8 border-b border-amber-900/10 pb-4">
          <div>
            <span className="text-[11px] uppercase font-extrabold tracking-widest text-amber-800">Most Devoted</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">Best Selling Idols</h2>
          </div>
          <button
            onClick={() => onNavigate('shop')}
            className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1 transition-colors cursor-pointer"
          >
            Explore Our Products <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loadingProducts ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayBestSellers.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} onSelectProduct={handleSelectProduct} />
            ))}
          </div>
        )}
      </motion.section>

      {/* Value Proposition Callout Banner */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5 }}
        className="bg-[#F8F5F0] border-y border-stone-200/80 py-12 sm:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-center">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-8 bg-white rounded-2xl border border-stone-200/80 shadow-2xs space-y-3"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-900 text-amber-200 flex items-center justify-center mx-auto mb-2 font-bold text-xl shadow-xs">
                ॐ
              </div>
              <h3 className="font-serif font-bold text-stone-900 text-lg">100% Eco Biodegradable</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Handcrafted from pure natural river clay (mitti) and organic water colors. Safe immersion in water tanks at home.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-8 bg-white rounded-2xl border border-stone-200/80 shadow-2xs space-y-3"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-900 text-amber-200 flex items-center justify-center mx-auto mb-2 font-bold text-xl shadow-xs">
                <Truck className="w-6 h-6 text-amber-300" />
              </div>
              <h3 className="font-serif font-bold text-stone-900 text-lg">Safe Doorstep Delivery</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Every idol is packed inside shock-absorbent eco crates. In the rare case of damage, we replace it immediately.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-8 bg-white rounded-2xl border border-stone-200/80 shadow-2xs space-y-3"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-900 text-amber-200 flex items-center justify-center mx-auto mb-2 font-bold text-xl shadow-xs">
                <ShieldCheck className="w-6 h-6 text-amber-300" />
              </div>
              <h3 className="font-serif font-bold text-stone-900 text-lg">Verified Payment Support</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Seamless checkout with Google Pay, PhonePe, Paytm or UPI QR. Instant order confirmation and tracking.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Featured Collection Grid */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-end justify-between mb-8 border-b border-amber-900/10 pb-4">
          <div>
            <span className="text-[11px] uppercase font-extrabold tracking-widest text-amber-800">Artisan Spotlight</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">Featured Collections</h2>
          </div>
          <button
            onClick={() => onNavigate('shop')}
            className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1 transition-colors cursor-pointer"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loadingProducts ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} onSelectProduct={handleSelectProduct} />
            ))}
          </div>
        )}
      </motion.section>

      {/* Store Location & Direct Contact Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-gradient-to-br from-amber-950 via-stone-900 to-amber-900 text-amber-50 rounded-3xl p-8 sm:p-10 shadow-xl border border-amber-800/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-full border border-amber-400/30">
                <MapPin className="w-3.5 h-3.5" /> Visit Our Vijayawada Store
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100">
                Sri Vigneshwara Mitti Idols Store
              </h2>
              <div className="space-y-2.5 text-xs sm:text-sm text-amber-200/90 pt-1">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <span className="font-medium leading-relaxed">
                    D.No. 73-1-5, MG Road, Patamata, Opp. High School Road Bus Stop, Vijayawada - 520010
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="font-mono font-semibold">+91 9390538027</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-amber-400 shrink-0" />
                  <span className="font-mono font-semibold">mahesh.vutukuri2647@gmail.com</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
              <a
                href="https://www.google.com/maps/search/?api=1&query=D.No.+73-1-5,+MG+Road,+Patamata,+Vijayawada"
                target="_blank"
                rel="noreferrer"
                className="w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold py-3 px-5 rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-stone-950" />
                <span>Open Google Maps Location</span>
              </a>
              <a
                href="https://wa.me/919390538027?text=Hello%20Sri%20Vigneshwara%20Mitti%20Idols,%20I%20want%20to%20visit%20your%20Vijayawada%20store."
                target="_blank"
                rel="noreferrer"
                className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3 px-5 rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Contact via WhatsApp</span>
              </a>
              <button
                onClick={() => onNavigate('contact')}
                className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-3 px-5 rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <span>Get Directions & Inquiry</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Customer Reviews Showcase */}
      {reviews.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4"
        >
          <div className="text-center max-w-xl mx-auto mb-10 space-y-1">
            <span className="text-[11px] uppercase font-extrabold tracking-widest text-amber-800">Customer Devotion</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">Devotee Testimonials</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev, idx) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                className="luxury-card p-6 rounded-2xl space-y-3"
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-stone-700 italic leading-relaxed">"{rev.comment}"</p>
                <div className="pt-3 border-t border-amber-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-950">{rev.userName}</span>
                  <span className="text-[10px] text-amber-800 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80">Verified Buyer</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
};
