import React, { useEffect, useState } from 'react';
import {
  Heart,
  ShoppingBag,
  Share2,
  ShieldCheck,
  Truck,
  Star,
  Check,
  MessageSquare,
  Sparkles,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Award,
  Zap,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Scale,
  MessageCircle,
  Facebook,
  Instagram,
  Copy,
  Send,
  Flame,
} from 'lucide-react';
import { Product, Review } from '../types';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { getProducts, getReviews, addReview, getProductById, subscribeToProductReviews } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailSkeleton } from '../components/Skeletons';

interface ProductDetailPageProps {
  product?: Product;
  productId?: string;
  onNavigate: (tab: string, param?: string) => void;
  onSelectProduct?: (p: Product) => void;
  onOpenAuth?: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product: initialProduct,
  productId,
  onNavigate,
  onSelectProduct,
  onOpenAuth,
}) => {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { addToCompare, isInCompare, setIsCompareModalOpen } = useCompare();
  const { currentUser, userProfile } = useAuth();
  const [product, setProduct] = useState<Product | null>(initialProduct || null);
  const [loading, setLoading] = useState<boolean>(!initialProduct);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [mainImgLoaded, setMainImgLoaded] = useState(false);
  const [mainImgError, setMainImgError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [zoomModalOpen, setZoomModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [zoomScale, setZoomScale] = useState(1);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    if (!zoomModalOpen || !product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomModalOpen(false);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev > 0 ? prev - 1 : (product.images.length ? product.images.length - 1 : 0)));
        setZoomScale(1);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev < (product.images.length ? product.images.length - 1 : 0) ? prev + 1 : 0));
        setZoomScale(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomModalOpen, product]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [instagramNotice, setInstagramNotice] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');

  useEffect(() => {
    window.scrollTo(0, 0);
    let isMounted = true;
    let unsubscribeReviews: (() => void) | undefined;

    async function loadData() {
      let activeProd = initialProduct;
      if (!activeProd && productId) {
        setLoading(true);
        activeProd = await getProductById(productId);
      }
      if (!activeProd && productId) {
        // Fallback: search in products list
        const allProds = await getProducts();
        activeProd = allProds.find((p) => p.id === productId) || null;
      }

      if (isMounted) {
        setProduct(activeProd || null);
        setLoading(false);

        if (activeProd) {
          unsubscribeReviews = subscribeToProductReviews(activeProd.id, (revs) => {
            if (isMounted) setReviews(revs);
          });
          getProducts().then((prods) => {
            if (isMounted && activeProd) {
              setRelatedProducts(
                prods.filter((p) => p.category === activeProd.category && p.id !== activeProd.id).slice(0, 4)
              );
            }
          });
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
      if (unsubscribeReviews) unsubscribeReviews();
    };
  }, [productId, initialProduct]);

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-amber-950">Ganesh Idol Not Found</h2>
        <p className="text-xs text-amber-800">The idol you are looking for is unavailable or has been removed.</p>
        <button
          onClick={() => onNavigate('shop')}
          className="px-6 py-2.5 bg-amber-800 text-white font-bold text-xs rounded-xl hover:bg-amber-900 transition-colors"
        >
          Back to Our Products
        </button>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const isDiscounted = product.offerPrice && product.offerPrice < product.price;

  const avgRatingNum =
    reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 5.0;
  const avgRatingDisplay = avgRatingNum.toFixed(1);

  // Rating counts breakdown
  const ratingCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    if (r.rating >= 1 && r.rating <= 5) {
      ratingCounts[r.rating] = (ratingCounts[r.rating] || 0) + 1;
    }
  });

  const filteredReviews = reviews.filter((r) => {
    if (ratingFilter === 'all') return true;
    return r.rating === ratingFilter;
  });

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    onNavigate('checkout');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `🙏 Jai Ganesha! Check out ${product.name} - 100% Eco-Friendly Mitti Idol!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleShareWhatsApp = () => {
    const text = `🙏 Jai Ganesha! Look at this beautiful 100% Eco-Friendly Clay Idol: *${product.name}* (${product.height}) - ₹${product.offerPrice || product.price}.\n\nExplore & Order here: ${window.location.href}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareFacebook = () => {
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`;
    window.open(shareUrl, '_blank', 'width=600,height=400');
  };

  const handleShareInstagram = () => {
    navigator.clipboard.writeText(window.location.href);
    setInstagramNotice(true);
    setTimeout(() => setInstagramNotice(false), 4000);
  };

  const handleAddReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    if (!newComment.trim()) return;

    setSubmittingReview(true);
    try {
      await addReview({
        productId: product.id,
        productName: product.name,
        userId: currentUser.uid,
        userName: userProfile?.displayName || currentUser.email?.split('@')[0] || 'Devotee',
        rating: newRating,
        comment: newComment.trim(),
      });
      setNewComment('');
      setNewRating(5);
      setReviewSuccessMsg('Thank you! Your devotee review has been published.');
      setTimeout(() => setReviewSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const rawImg = product?.images && product.images[selectedImageIdx] ? product.images[selectedImageIdx] : (product?.images && product.images[0] ? product.images[0] : '');
  const currentImage = rawImg && !rawImg.includes('plant') && !rawImg.includes('1542838132') && !rawImg.includes('grocery') ? rawImg : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Back button */}
      <button
        onClick={() => onNavigate('shop')}
        className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-950 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Our Products
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Gallery & Zoom */}
        <div className="space-y-4">
          <div
            onClick={() => {
              if (currentImage) {
                setLightboxIndex(selectedImageIdx);
                setZoomScale(1);
                setZoomModalOpen(true);
              }
            }}
            className="relative aspect-4/3 bg-amber-50/60 rounded-3xl overflow-hidden border border-amber-200/80 group cursor-zoom-in flex items-center justify-center"
          >
            {(!mainImgLoaded || !currentImage || mainImgError) && (
              <div className="absolute inset-0 bg-gradient-to-br from-amber-100/70 via-orange-50 to-stone-100 flex items-center justify-center animate-pulse z-0">
                <div className="text-center p-4 space-y-2">
                  <div className="w-12 h-12 mx-auto rounded-full bg-amber-200/80 border border-amber-300 flex items-center justify-center text-amber-900 font-serif text-xl shadow-inner">
                    🪔
                  </div>
                  <p className="text-xs font-extrabold text-amber-900/70 uppercase tracking-widest">
                    Sri Ganesha Idol
                  </p>
                </div>
              </div>
            )}
            {currentImage && !mainImgError && (
              <img
                src={currentImage}
                alt={product.name}
                onLoad={() => setMainImgLoaded(true)}
                onError={() => {
                  setMainImgError(true);
                  setMainImgLoaded(true);
                }}
                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                  mainImgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
            {/* Hover expand badge */}
            <div className="absolute inset-0 bg-black/15 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
              <span className="bg-amber-950/85 text-amber-100 text-xs font-bold px-3.5 py-2 rounded-full backdrop-blur-xs flex items-center gap-2 shadow-xl border border-amber-500/30">
                <Maximize2 className="w-3.5 h-3.5 text-amber-400" /> Click for High-Res Lightbox
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(selectedImageIdx);
                setZoomScale(1);
                setZoomModalOpen(true);
              }}
              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 hover:bg-white text-amber-950 shadow-md backdrop-blur-xs transition-colors z-10"
              title="Expand High-Res Lightbox"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImageIdx === idx ? 'border-amber-800 ring-2 ring-amber-500/20' : 'border-amber-200'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Order Controls */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-800 uppercase tracking-widest">
                {product.category}
              </span>
              <span className="text-xs font-mono font-semibold text-amber-700 bg-amber-100/70 px-2.5 py-1 rounded-full">
                SKU: {product.sku}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950 mt-1 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-amber-500">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(avgRatingNum) ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                    }`}
                  />
                ))}
                <span className="text-xs font-bold text-amber-950 ml-1">{avgRatingDisplay} / 5.0</span>
              </div>
              <span className="text-amber-300">•</span>
              <span className="text-xs text-amber-800">{reviews.length} {reviews.length === 1 ? 'Devotee Review' : 'Devotee Reviews'}</span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200/80 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-amber-950">
                  ₹{(product.offerPrice || product.price).toLocaleString('en-IN')}
                </span>
                {isDiscounted && (
                  <span className="text-sm text-amber-700/60 line-through">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-amber-800 mt-0.5">Includes all taxes & shockproof eco-crate packaging</p>
            </div>

            {product.stock > 0 ? (
              product.stock < 5 ? (
                <span className="bg-red-100 text-red-800 border border-red-300/80 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 animate-pulse">
                  <Flame className="w-4 h-4 text-red-600 fill-red-600" /> Low Stock: Only {product.stock} Left!
                </span>
              ) : (
                <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> In Stock ({product.stock})
                </span>
              )
            ) : (
              <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1.5 rounded-full">
                Out of Stock
              </span>
            )}
          </div>

          {/* Free Delivery Vijayawada Highlight */}
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-2.5 text-xs text-emerald-950 font-bold">
            <Truck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <span>🚚 100% FREE Delivery All Over Vijayawada</span>
              <span className="block text-[11px] text-emerald-800 font-normal">Same day or 24-48 hours direct home delivery across all Vijayawada areas.</span>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed font-sans">
            {product.description}
          </p>

          {/* Quantity Selector & Wishlist & Share */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center border border-amber-300 rounded-xl bg-white p-1">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-lg text-amber-900 font-bold hover:bg-amber-100 flex items-center justify-center text-sm"
              >
                -
              </button>
              <span className="w-10 text-center font-bold text-amber-950 text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}
                className="w-8 h-8 rounded-lg text-amber-900 font-bold hover:bg-amber-100 flex items-center justify-center text-sm"
              >
                +
              </button>
            </div>

            <button
              onClick={() => toggleWishlist(product.id)}
              className={`p-3 rounded-xl border transition-colors flex items-center gap-1.5 text-xs font-bold ${
                isWishlisted
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : 'bg-white text-amber-950 border-amber-300 hover:bg-amber-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-600' : ''}`} />
              <span>{isWishlisted ? 'Wishlisted' : 'Save to Wishlist'}</span>
            </button>

            <button
              onClick={() => {
                if (!isInCompare(product.id)) {
                  addToCompare(product);
                }
                setIsCompareModalOpen(true);
              }}
              className={`p-3 rounded-xl border transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                isInCompare(product.id)
                  ? 'bg-amber-900 text-amber-200 border-amber-800'
                  : 'bg-white text-amber-950 border-amber-300 hover:bg-amber-50'
              }`}
            >
              <Scale className="w-4 h-4 text-amber-600" />
              <span>{isInCompare(product.id) ? 'Comparing Idol' : 'Compare Side-by-Side'}</span>
            </button>

            <button
              onClick={handleShare}
              className="p-3 rounded-xl border border-amber-300 bg-white text-amber-950 hover:bg-amber-50 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-amber-700" />
              <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3.5 rounded-xl shadow-md text-xs sm:text-sm transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Shopping Cart
            </button>

            <button
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3.5 rounded-xl shadow-md text-xs sm:text-sm transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Sparkles className="w-4 h-4" /> Buy Now
            </button>
          </div>

          {/* WhatsApp Direct Inquiry Link */}
          <div className="pt-2">
            <a
              href={`https://wa.me/919390538027?text=${encodeURIComponent(
                `Hello Sri Vigneshwara Mitti Idols! I am interested in ordering: ${product.name} (SKU: ${product.sku}). Please send live idol images.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <MessageSquare className="w-4 h-4" /> Ask Artisan on WhatsApp for Live Photo
            </a>
          </div>

          {/* Dedicated Social Media Sharing Section */}
          <div className="pt-4 border-t border-amber-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-950 font-serif flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-amber-700" /> Share with Family & Devotees
              </span>
              <span className="text-[11px] text-amber-800 font-mono">Spread Eco Blessings</span>
            </div>

            {/* Social Buttons Grid */}
            <div className="grid grid-cols-4 gap-2">
              {/* WhatsApp Share */}
              <button
                onClick={handleShareWhatsApp}
                className="py-2.5 px-3 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Share on WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="text-[11px]">WhatsApp</span>
              </button>

              {/* Facebook Share */}
              <button
                onClick={handleShareFacebook}
                className="py-2.5 px-3 bg-[#1877F2] hover:bg-[#166fe5] text-white rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Share on Facebook"
              >
                <Facebook className="w-4 h-4" />
                <span className="text-[11px]">Facebook</span>
              </button>

              {/* Instagram Share */}
              <button
                onClick={handleShareInstagram}
                className="py-2.5 px-3 bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 hover:opacity-95 text-white rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Share link on Instagram"
              >
                <Instagram className="w-4 h-4" />
                <span className="text-[11px]">Instagram</span>
              </button>

              {/* Copy Direct Link */}
              <button
                onClick={handleShare}
                className="py-2.5 px-3 bg-stone-800 hover:bg-stone-900 text-stone-100 rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Copy Product Link"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span className="text-[11px]">{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>

            {/* Toast / Notice for Instagram */}
            {instagramNotice && (
              <div className="bg-gradient-to-r from-purple-900 to-rose-900 text-amber-100 p-2.5 rounded-xl text-xs flex items-center justify-between border border-rose-500/30 animate-fade-in shadow-md">
                <span className="flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-rose-300" />
                  <span>Link copied to clipboard! Paste it into your Instagram Story or DM.</span>
                </span>
                <button onClick={() => setInstagramNotice(false)} className="text-amber-200 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Specifications Table */}
          <div className="pt-6 border-t border-amber-200/80 space-y-3">
            <h3 className="font-serif font-bold text-amber-950 text-base">Idol Specifications</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-stone-500 block text-[10px] uppercase font-bold">Material</span>
                <span className="font-bold text-amber-950">{product.material}</span>
              </div>
              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-stone-500 block text-[10px] uppercase font-bold">Height</span>
                <span className="font-bold text-amber-950">{product.height}</span>
              </div>
              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-stone-500 block text-[10px] uppercase font-bold">Weight</span>
                <span className="font-bold text-amber-950">{product.weight}</span>
              </div>
              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-stone-500 block text-[10px] uppercase font-bold">Delivery Time</span>
                <span className="font-bold text-amber-950">{product.deliveryTime}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Devotee Reviews Section */}
      <section className="pt-10 border-t border-amber-200 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-serif font-bold text-amber-950">Devotee Reviews & Ratings</h2>
            <p className="text-xs text-amber-800">Verified buyer experiences with {product.name}</p>
          </div>
        </div>

        {/* Rating Breakdown & Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-amber-50/50 p-6 rounded-3xl border border-amber-200/80">
          {/* Average Rating Score Big Box */}
          <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-amber-200/80 text-center shadow-2xs">
            <span className="text-4xl sm:text-5xl font-extrabold text-amber-950 tracking-tight">
              {avgRatingDisplay}
            </span>
            <div className="flex items-center gap-1 text-amber-400 my-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${
                    s <= Math.round(avgRatingNum) ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-stone-600">
              Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          {/* Star Distribution Progress Bars */}
          <div className="md:col-span-2 space-y-2 justify-center flex flex-col">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingCounts[star] || 0;
              const percent = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <button
                    onClick={() => setRatingFilter(ratingFilter === star ? 'all' : star)}
                    className={`font-bold flex items-center gap-1 w-12 hover:text-amber-800 transition-colors ${
                      ratingFilter === star ? 'text-amber-800 underline' : 'text-stone-700'
                    }`}
                  >
                    <span>{star}</span> <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </button>
                  <div className="flex-1 h-2.5 bg-amber-200/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-[11px] text-stone-600">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Add Review Form for Logged in Users */}
        <div className="bg-amber-50/80 p-6 rounded-3xl border border-amber-200/90 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-amber-950 text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-600" /> Write a Devotee Review
            </h3>
            {currentUser && (
              <span className="text-xs text-amber-800 font-semibold">
                Signed in as <strong className="text-amber-950">{userProfile?.displayName || currentUser.email}</strong>
              </span>
            )}
          </div>

          {reviewSuccessMsg && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-800 font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{reviewSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleAddReviewSubmit} className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-amber-950">Your Star Rating:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setNewRating(star)}
                    className="p-1 hover:scale-110 transition-transform focus:outline-hidden"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= newRating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-extrabold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md">
                {newRating} / 5 Stars
              </span>
            </div>

            <textarea
              required
              rows={3}
              placeholder={
                currentUser
                  ? 'Share your experience with the idol finish, craftsmanship, packaging quality, and sanctified feel...'
                  : 'Please sign in to write a devotee review for this idol'
              }
              disabled={!currentUser}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full bg-white border border-amber-200 rounded-2xl p-3 text-xs focus:outline-hidden focus:border-amber-700 text-amber-950 placeholder-stone-400 shadow-2xs font-medium"
            />

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-stone-500">
                {currentUser ? 'Your review will be posted live instantly.' : 'Sign in to share your rating with fellow devotees.'}
              </span>

              {currentUser ? (
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-800 to-orange-800 hover:from-amber-900 hover:to-orange-900 text-white font-bold rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Post Devotee Review'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-6 py-2.5 bg-amber-800 text-white font-bold rounded-xl text-xs shadow-md hover:bg-amber-900 transition-colors"
                >
                  Sign In to Write Review
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Filter Pills */}
        {reviews.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-bold text-stone-600 shrink-0">Filter Reviews:</span>
            <button
              onClick={() => setRatingFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                ratingFilter === 'all'
                  ? 'bg-amber-800 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              All ({reviews.length})
            </button>
            {[5, 4, 3, 2, 1].map((s) => (
              <button
                key={s}
                onClick={() => setRatingFilter(s)}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition-colors ${
                  ratingFilter === s
                    ? 'bg-amber-800 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                <span>{s}</span> <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> ({ratingCounts[s] || 0})
              </button>
            ))}
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-4">
          {filteredReviews.length === 0 ? (
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-8 text-center space-y-2">
              <p className="text-xs text-stone-600 font-semibold">
                No devotee reviews yet for this idol with selected criteria.
              </p>
              {ratingFilter !== 'all' && (
                <button
                  onClick={() => setRatingFilter('all')}
                  className="text-xs text-amber-800 font-bold underline"
                >
                  Show all reviews
                </button>
              )}
            </div>
          ) : (
            filteredReviews.map((rev) => (
              <div key={rev.id} className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center font-serif font-bold text-xs">
                      {rev.userName ? rev.userName.charAt(0).toUpperCase() : 'D'}
                    </div>
                    <div>
                      <span className="font-bold text-xs text-stone-900 block">{rev.userName}</span>
                      <span className="text-[10px] text-emerald-700 font-bold inline-flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" /> Verified Devotee
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-stone-400 font-mono">
                    {new Date(rev.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <p className="text-xs text-stone-800 leading-relaxed">{rev.comment}</p>

                {rev.adminResponse && (
                  <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200/80 text-xs text-amber-950 space-y-1">
                    <span className="font-extrabold text-[10px] uppercase text-amber-800 tracking-wider block">
                      Artisan Response from Sri Vigneshwara Studio:
                    </span>
                    <p className="italic text-stone-700">{rev.adminResponse}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products Carousel */}
      {relatedProducts.length > 0 && (
        <section className="pt-10 border-t border-amber-200 space-y-6">
          <h2 className="text-2xl font-serif font-bold text-amber-950">Related Divine Idols</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} onSelectProduct={onSelectProduct} />
            ))}
          </div>
        </section>
      )}

      {/* High-Resolution Image Lightbox Modal */}
      {zoomModalOpen && product && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 select-none animate-in fade-in duration-200"
          onClick={() => setZoomModalOpen(false)}
        >
          {/* Top Header Bar */}
          <div
            className="flex items-center justify-between z-10 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-3 py-1 rounded-full">
                {lightboxIndex + 1} / {product.images.length || 1}
              </span>
              <span className="text-sm font-serif font-semibold text-stone-200 truncate max-w-xs sm:max-w-md">
                {product.name}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Zoom Controls */}
              <div className="flex items-center bg-stone-900/80 border border-stone-700/80 rounded-full p-1 gap-1">
                <button
                  onClick={() => setZoomScale((s) => Math.max(1, s - 0.5))}
                  disabled={zoomScale <= 1}
                  className="p-1.5 hover:bg-stone-800 rounded-full text-stone-300 hover:text-white disabled:opacity-40 transition-colors"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-amber-400 px-2 font-bold min-w-[3rem] text-center">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  onClick={() => setZoomScale((s) => Math.min(3, s + 0.5))}
                  disabled={zoomScale >= 3}
                  className="p-1.5 hover:bg-stone-800 rounded-full text-stone-300 hover:text-white disabled:opacity-40 transition-colors"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                {zoomScale > 1 && (
                  <button
                    onClick={() => setZoomScale(1)}
                    className="p-1.5 hover:bg-stone-800 rounded-full text-amber-400 hover:text-amber-300 transition-colors"
                    title="Reset Zoom"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                onClick={() => setZoomModalOpen(false)}
                className="p-2.5 rounded-full bg-stone-800/80 hover:bg-stone-700 text-stone-200 hover:text-white transition-colors border border-stone-700"
                title="Close Lightbox (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Viewport */}
          <div
            className="relative flex-1 flex items-center justify-center my-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Previous Button */}
            {product.images.length > 1 && (
              <button
                onClick={() => {
                  setLightboxIndex((prev) => (prev > 0 ? prev - 1 : product.images.length - 1));
                  setZoomScale(1);
                }}
                className="absolute left-2 sm:left-4 z-20 p-3 rounded-full bg-stone-900/80 hover:bg-amber-600 text-white shadow-2xl transition-all hover:scale-110 border border-stone-700"
                title="Previous Image (Left Arrow)"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Main Image with Zoom Scale */}
            <div className="relative max-w-full max-h-[72vh] flex items-center justify-center overflow-auto p-2">
              <img
                src={product.images[lightboxIndex] || product.images[0]}
                alt={`${product.name} View ${lightboxIndex + 1}`}
                onClick={() => setZoomScale((s) => (s === 1 ? 2 : 1))}
                style={{ transform: `scale(${zoomScale})` }}
                className={`max-w-full max-h-[70vh] object-contain rounded-2xl shadow-2xl transition-transform duration-300 ease-out ${
                  zoomScale === 1 ? 'cursor-zoom-in' : 'cursor-zoom-out'
                }`}
              />
            </div>

            {/* Next Button */}
            {product.images.length > 1 && (
              <button
                onClick={() => {
                  setLightboxIndex((prev) => (prev < product.images.length - 1 ? prev + 1 : 0));
                  setZoomScale(1);
                }}
                className="absolute right-2 sm:right-4 z-20 p-3 rounded-full bg-stone-900/80 hover:bg-amber-600 text-white shadow-2xl transition-all hover:scale-110 border border-stone-700"
                title="Next Image (Right Arrow)"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnail Bar */}
          <div className="z-10 flex flex-col items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {product.images.length > 1 && (
              <div className="flex items-center gap-3 bg-stone-900/90 p-2 rounded-2xl border border-stone-800 max-w-full overflow-x-auto">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setLightboxIndex(idx);
                      setZoomScale(1);
                    }}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      lightboxIndex === idx
                        ? 'border-amber-400 ring-2 ring-amber-400/40 scale-105'
                        : 'border-stone-700 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            <span className="text-[11px] text-stone-400 font-sans">
              Click image to toggle 2x zoom • Use ← → keys to navigate • Esc to close
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
