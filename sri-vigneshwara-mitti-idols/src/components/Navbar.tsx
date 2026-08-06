import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  Heart,
  Search,
  User,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Tag,
  ArrowRight,
  Sparkles,
  Scale,
  Globe,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { useLanguage } from '../context/LanguageContext';
import { Logo } from './Logo';
import { Product, Category } from '../types';
import { getProducts, getCategories } from '../services/db';

interface NavbarProps {
  currentTab: string;
  onNavigate: (tab: string, param?: string) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onNavigate, onOpenAuth }) => {
  const { currentUser, userProfile, isAdmin, logout } = useAuth();
  const { cart, wishlist } = useCart();
  const { compareProducts, setIsCompareModalOpen } = useCompare();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getProducts().then(setProducts);
    getCategories().then(setCategories);
  }, []);

  // Dismiss search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node) &&
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(e.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('shop', `q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
      setIsSearchFocused(false);
    }
  };

  const handleSelectProduct = (productId: string) => {
    onNavigate('product-detail', productId);
    setIsSearchFocused(false);
    setSearchQuery('');
  };

  const handleSelectCategory = (catName: string) => {
    onNavigate('shop', `category=${encodeURIComponent(catName)}`);
    setIsSearchFocused(false);
    setSearchQuery('');
  };

  // Real-time Filtering
  const trimmedQuery = searchQuery.trim().toLowerCase();

  const matchingCategories = trimmedQuery
    ? categories.filter(
        (c) =>
          c.name.toLowerCase().includes(trimmedQuery) ||
          c.description?.toLowerCase().includes(trimmedQuery)
      )
    : [];

  const matchingProducts = trimmedQuery
    ? products.filter((p) => {
        if (!p.isEnabled) return false;
        const nameMatch = p.name.toLowerCase().includes(trimmedQuery);
        const catMatch = p.category.toLowerCase().includes(trimmedQuery);
        const descMatch = p.description.toLowerCase().includes(trimmedQuery);
        const skuMatch = p.sku.toLowerCase().includes(trimmedQuery);
        return nameMatch || catMatch || descMatch || skuMatch;
      })
    : [];

  const showDropdown = isSearchFocused && trimmedQuery.length > 0;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-2xs">
      {/* Top Delivery & Location Banner with Language Switcher */}
      <div className="bg-stone-900 text-stone-200 px-4 py-1.5 text-center text-xs font-medium flex items-center justify-between sm:justify-center gap-3 tracking-wide">
        <div className="flex items-center gap-2 sm:gap-3 overflow-hidden">
          <span className="flex items-center gap-1.5 text-amber-400">
            <span>🚚</span>
            <span className="font-semibold text-white truncate">{t('banner.freeDelivery')}</span>
          </span>
          <span className="hidden md:inline text-stone-600">•</span>
          <a
            href="https://www.google.com/maps/search/?api=1&query=D.No.+73-1-5,+MG+Road,+Patamata,+Vijayawada"
            target="_blank"
            rel="noreferrer"
            className="hidden md:inline text-amber-200/90 hover:text-white transition-colors"
          >
            📍 Store: MG Road, Patamata, Vijayawada
          </a>
          <span className="hidden lg:inline text-stone-600">•</span>
          <span className="hidden lg:inline text-amber-200/90 font-mono">📞 +91 9390538027</span>
        </div>

        {/* Language Switcher Control */}
        <div className="flex items-center gap-1 bg-stone-800/90 p-0.5 rounded-lg border border-amber-500/30 shrink-0 ml-auto sm:ml-4">
          <Globe className="w-3 h-3 text-amber-400 ml-1 hidden sm:inline" />
          <button
            onClick={() => setLanguage('en')}
            className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md transition-all cursor-pointer ${
              language === 'en'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('te')}
            className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md transition-all cursor-pointer ${
              language === 'te'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            తెలుగు
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Logo onClick={() => onNavigate('home')} size="md" />

          {/* Desktop Live Search Bar with Real-Time Autocomplete */}
          <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-md mx-8 relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder={t('nav.searchPlaceholder')}
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                className="w-full bg-stone-50 border border-stone-200 rounded-full py-2 pl-4 pr-16 text-xs focus:outline-hidden focus:border-orange-600 focus:bg-white focus:ring-2 focus:ring-orange-600/20 text-stone-900 placeholder-stone-400 font-medium transition-all shadow-2xs"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-9 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-orange-600 text-white flex items-center justify-center hover:bg-orange-700 transition-colors shadow-2xs"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Desktop Real-Time Search Results Dropdown Overlay */}
            {showDropdown && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden z-50 animate-in fade-in duration-200 max-h-[420px] flex flex-col">
                
                {/* Header info */}
                <div className="px-4 py-2 bg-stone-50 border-b border-stone-100 flex items-center justify-between text-[11px] text-stone-500 font-semibold">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-orange-600" />
                    <span>Real-time Live Catalog Results</span>
                  </span>
                  <span>{matchingProducts.length} idols found</span>
                </div>

                <div className="overflow-y-auto p-2 space-y-3">
                  {/* Category matches */}
                  {matchingCategories.length > 0 && (
                    <div className="space-y-1 px-2 pt-1">
                      <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider block">
                        Matching Categories
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {matchingCategories.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => handleSelectCategory(cat.name)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 rounded-full text-xs font-bold transition-colors"
                          >
                            <Tag className="w-3 h-3 text-orange-600" />
                            <span>{cat.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Product matches */}
                  {matchingProducts.length > 0 ? (
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider px-2 block">
                        Matching Ganesh Idols
                      </span>
                      <div className="divide-y divide-stone-100">
                        {matchingProducts.slice(0, 5).map((product) => {
                          const effectivePrice = product.offerPrice || product.price;
                          return (
                            <button
                              key={product.id}
                              onClick={() => handleSelectProduct(product.id)}
                              className="w-full text-left p-2 hover:bg-orange-50/60 rounded-xl transition-colors flex items-center gap-3 group"
                            >
                              <img
                                src={product.images && product.images[0] ? product.images[0] : ''}
                                alt={product.name}
                                className="w-11 h-11 object-cover rounded-lg border border-stone-200 shrink-0 group-hover:scale-105 transition-transform"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold text-orange-700 bg-orange-50 px-1.5 py-0.2 rounded border border-orange-200/60">
                                    {product.category}
                                  </span>
                                  {product.height && (
                                    <span className="text-[10px] text-stone-500 font-medium">
                                      {product.height}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-bold text-stone-900 truncate group-hover:text-orange-700 transition-colors">
                                  {product.name}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-xs font-extrabold text-stone-900 block">
                                  ₹{effectivePrice.toLocaleString('en-IN')}
                                </span>
                                {product.stock <= 0 ? (
                                  <span className="text-[10px] text-red-600 font-semibold">Out of Stock</span>
                                ) : (
                                  <span className="text-[10px] text-emerald-600 font-semibold">In Stock</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    matchingCategories.length === 0 && (
                      <div className="py-6 text-center text-xs text-stone-500 space-y-1">
                        <p className="font-semibold text-stone-800">No Ganesh idols found</p>
                        <p className="text-[11px]">Try searching "Mitti", "Brass", "Dashboard", or "Eco Clay"</p>
                      </div>
                    )
                  )}
                </div>

                {/* Footer submit button */}
                <button
                  onClick={handleSearchSubmit}
                  className="w-full bg-stone-900 hover:bg-stone-950 text-white text-xs font-bold py-2.5 px-4 flex items-center justify-center gap-2 transition-colors border-t border-stone-200"
                >
                  <span>View all {matchingProducts.length} results for "{searchQuery}"</span>
                  <ArrowRight className="w-3.5 h-3.5 text-orange-400" />
                </button>
              </div>
            )}
          </div>

          {/* Desktop Right Action Controls */}
          <div className="hidden lg:flex items-center gap-6">
            <button
              onClick={() => onNavigate('shop')}
              className={`text-xs uppercase tracking-wider font-bold transition-colors ${
                currentTab === 'shop' ? 'text-orange-700 border-b-2 border-orange-600 pb-0.5' : 'text-stone-700 hover:text-orange-700'
              }`}
            >
              {t('nav.shop')}
            </button>

            <button
              onClick={() => onNavigate('about')}
              className={`text-xs uppercase tracking-wider font-bold transition-colors ${
                currentTab === 'about' ? 'text-orange-700 border-b-2 border-orange-600 pb-0.5' : 'text-stone-700 hover:text-orange-700'
              }`}
            >
              {t('nav.story')}
            </button>

            <button
              onClick={() => onNavigate('faq')}
              className={`text-xs uppercase tracking-wider font-bold transition-colors ${
                currentTab === 'faq' ? 'text-orange-700 border-b-2 border-orange-600 pb-0.5' : 'text-stone-700 hover:text-orange-700'
              }`}
            >
              FAQ & Tutorial
            </button>

            {/* Compare button */}
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="relative p-2 text-stone-700 hover:text-orange-700 transition-colors rounded-full hover:bg-amber-50"
              title="Compare Idols"
            >
              <Scale className="w-5 h-5" />
              {compareProducts.length > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-amber-700 text-amber-100 text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                  {compareProducts.length}
                </span>
              )}
            </button>

            {/* Wishlist button */}
            <button
              onClick={() => onNavigate('wishlist')}
              className="relative p-2 text-stone-700 hover:text-orange-700 transition-colors rounded-full hover:bg-amber-50 cursor-pointer"
              title="Saved Wishlist"
            >
              <Heart className={`w-5 h-5 transition-colors ${wishlist.length > 0 ? 'text-red-600 fill-red-500' : ''}`} />
              <AnimatePresence>
                {wishlist.length > 0 && (
                  <motion.span
                    key={wishlist.length}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-gradient-to-r from-red-600 to-rose-600 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center shadow-xs border-2 border-white"
                  >
                    {wishlist.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Cart button */}
            <button
              onClick={() => onNavigate('cart')}
              className="relative p-2 text-stone-900 hover:text-orange-800 transition-all flex items-center gap-2 bg-amber-50 hover:bg-amber-100/80 rounded-full px-4 py-2 border border-amber-200/80 shadow-2xs"
            >
              <ShoppingBag className="w-4 h-4 text-red-800" />
              <span className="text-xs font-bold text-stone-900">{cartItemCount} Items</span>
            </button>

            {/* User Account / Admin Menu */}
            <div className="relative">
              {currentUser ? (
                <div>
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200/80 text-stone-900 text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors border border-stone-200"
                  >
                    <User className="w-4 h-4 text-red-800" />
                    <span className="max-w-[100px] truncate">{userProfile?.displayName || 'Account'}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-stone-600" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-amber-200 py-2 z-50 animate-in fade-in duration-150">
                      <div className="px-4 py-2 border-b border-amber-100">
                        <p className="text-xs text-amber-800">Signed in as</p>
                        <p className="text-sm font-semibold text-amber-950 truncate">{currentUser.email}</p>
                      </div>

                      {isAdmin && (
                        <>
                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              onNavigate('admin-dashboard');
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm text-amber-900 font-semibold hover:bg-amber-50 flex items-center gap-2"
                          >
                            <ShieldCheck className="w-4 h-4 text-amber-700" />
                            Admin Dashboard
                          </button>
                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              onNavigate('admin-dashboard', 'settings');
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-amber-800 font-bold hover:bg-amber-50 flex items-center gap-2 bg-amber-50/60"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                            💳 Payment & UPI Settings
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onNavigate('orders');
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-amber-900 hover:bg-amber-50 flex items-center gap-2"
                      >
                        <ShoppingBag className="w-4 h-4 text-amber-700" />
                        My Orders
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onNavigate('profile');
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-amber-900 hover:bg-amber-50 flex items-center gap-2"
                      >
                        <User className="w-4 h-4 text-amber-700" />
                        Saved Addresses & Profile
                      </button>

                      <div className="border-t border-amber-100 mt-1 pt-1">
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            logout();
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenAuth('login')}
                    className="text-sm font-semibold text-amber-900 hover:text-amber-950 px-3 py-1.5"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => onOpenAuth('register')}
                    className="text-sm font-semibold bg-amber-800 text-white hover:bg-amber-900 px-4 py-1.5 rounded-full shadow-xs transition-colors"
                  >
                    Register
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu & Cart Icon */}
          <div className="flex lg:hidden items-center gap-3">
            <button
              onClick={() => onNavigate('cart')}
              className="relative p-2 text-amber-900"
            >
              <ShoppingBag className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-amber-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-amber-900 hover:bg-amber-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Real-Time Search Bar */}
        <div ref={mobileSearchRef} className="md:hidden pb-3 relative">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search Eco Clay Idols, Brass Ganesha..."
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchFocused(true);
              }}
              className="w-full bg-stone-50 border border-stone-200 rounded-full py-2 pl-4 pr-16 text-xs focus:outline-hidden text-amber-950 font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-9 top-1/2 -translate-y-1/2 p-1 text-stone-400"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-orange-600 text-white flex items-center justify-center"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Mobile Real-Time Search Dropdown Overlay */}
          {showDropdown && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden z-50 max-h-[350px] flex flex-col">
              <div className="p-2 overflow-y-auto space-y-2">
                {matchingProducts.length > 0 ? (
                  matchingProducts.slice(0, 4).map((product) => (
                    <button
                      key={product.id}
                      onClick={() => handleSelectProduct(product.id)}
                      className="w-full text-left p-2 hover:bg-orange-50 rounded-xl flex items-center gap-2.5"
                    >
                      <img
                        src={product.images && product.images[0] ? product.images[0] : ''}
                        alt={product.name}
                        className="w-9 h-9 object-cover rounded-lg shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-stone-900 truncate">{product.name}</p>
                        <p className="text-[10px] text-orange-700 font-semibold">{product.category}</p>
                      </div>
                      <span className="text-xs font-bold text-stone-900">
                        ₹{(product.offerPrice || product.price).toLocaleString('en-IN')}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="py-4 text-center text-xs text-stone-500">
                    No idols found matching "{searchQuery}"
                  </div>
                )}
              </div>
              <button
                onClick={handleSearchSubmit}
                className="w-full bg-stone-900 text-white text-xs font-bold py-2 text-center"
              >
                View all results for "{searchQuery}"
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-amber-50 border-b border-amber-200 px-4 pt-2 pb-6 space-y-3">
          <button
            onClick={() => {
              onNavigate('shop');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 font-medium text-amber-900 border-b border-amber-200/60"
          >
            Our Products
          </button>
          <button
            onClick={() => {
              onNavigate('wishlist');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2.5 font-medium text-amber-900 border-b border-amber-200/60 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Heart className={`w-4 h-4 ${wishlist.length > 0 ? 'text-red-600 fill-red-500' : 'text-stone-700'}`} />
              <span>Wishlist</span>
            </div>
            <AnimatePresence>
              {wishlist.length > 0 && (
                <motion.span
                  key={wishlist.length}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs px-2.5 py-0.5 rounded-full font-bold shadow-2xs flex items-center gap-1"
                >
                  <span>{wishlist.length} {wishlist.length === 1 ? 'saved' : 'saved'}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button
            onClick={() => {
              onNavigate('about');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 font-medium text-amber-900 border-b border-amber-200/60"
          >
            About Artisans
          </button>
          <button
            onClick={() => {
              onNavigate('faq');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 font-medium text-amber-900 border-b border-amber-200/60"
          >
            FAQ & Tutorial Video
          </button>

          {currentUser ? (
            <div className="pt-2 space-y-2">
              <p className="text-xs font-semibold text-amber-800">Account: {currentUser.email}</p>
              {isAdmin && (
                <button
                  onClick={() => {
                    onNavigate('admin-dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left py-2 font-bold text-amber-800 flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                </button>
              )}
              <button
                onClick={() => {
                  onNavigate('orders');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 text-amber-900"
              >
                My Orders
              </button>
              <button
                onClick={() => {
                  onNavigate('profile');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 text-amber-900"
              >
                Saved Addresses
              </button>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 text-red-600 font-medium"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="pt-3 flex gap-3">
              <button
                onClick={() => {
                  onOpenAuth('login');
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2 text-center text-amber-900 bg-amber-200/60 rounded-lg font-semibold"
              >
                Login
              </button>
              <button
                onClick={() => {
                  onOpenAuth('register');
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2 text-center text-white bg-amber-800 rounded-lg font-semibold"
              >
                Register
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
