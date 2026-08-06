import React, { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, Grid, List, X, Star, MessageSquare, Share2 } from 'lucide-react';
import { Product, Category } from '../types';
import { getProducts, getCategories } from '../services/db';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeletons';

interface ShopPageProps {
  initialSearchQuery?: string;
  initialCategory?: string;
  onSelectProduct?: (p: Product) => void;
  onNavigate?: (tab: string, param?: string) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  initialSearchQuery = '',
  initialCategory = '',
  onSelectProduct,
  onNavigate,
}) => {
  const handleSelectProduct = (p: Product) => {
    if (onSelectProduct) {
      onSelectProduct(p);
    } else if (onNavigate) {
      onNavigate('product-detail', p.id);
    }
  };
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [selectedHeight, setSelectedHeight] = useState('');
  const [priceRange, setPriceRange] = useState<number>(50000);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'price-low' | 'price-high'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([getProducts(), getCategories()])
      .then(([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setSelectedCategory(initialCategory || '');
    setSearchQuery(initialSearchQuery || '');
  }, [initialCategory, initialSearchQuery]);

  // Extract materials
  const materials = Array.from(new Set(products.map((p) => p.material).filter(Boolean)));

  // Filter Logic
  const filteredProducts = products.filter((p) => {
    if (p.isEnabled === false) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description.toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchCat && !matchSku) return false;
    }

    if (selectedCategory) {
      const targetCat = selectedCategory.toLowerCase().trim();
      const pCat = p.category.toLowerCase().trim();

      const matchedByDirect = pCat === targetCat;
      const matchedBySlug = pCat.replace(/[\s_]+/g, '-') === targetCat.replace(/[\s_]+/g, '-');
      const matchedBySpaces = pCat.replace(/-/g, ' ') === targetCat.replace(/-/g, ' ');
      const matchedByPartial = pCat.includes(targetCat) || targetCat.includes(pCat);

      const catObj = categories.find(
        (c) =>
          c.name.toLowerCase().trim() === targetCat ||
          c.slug.toLowerCase().trim() === targetCat ||
          c.id.toLowerCase().trim() === targetCat
      );
      const matchedByCatObj = catObj ? pCat === catObj.name.toLowerCase().trim() : false;

      if (!matchedByDirect && !matchedBySlug && !matchedBySpaces && !matchedByPartial && !matchedByCatObj) {
        return false;
      }
    }

    if (selectedMaterial && p.material !== selectedMaterial) {
      return false;
    }

    if (selectedHeight) {
      const match = p.height ? p.height.match(/\d+/) : null;
      const hNum = match ? parseInt(match[0], 10) : NaN;
      if (selectedHeight === 'Below 12 Inch') {
        if (!isNaN(hNum) && hNum >= 12) return false;
      } else if (selectedHeight === '12 Inch') {
        if (!isNaN(hNum) && hNum !== 12) return false;
      } else if (selectedHeight === 'Above 12 Inch') {
        if (!isNaN(hNum) && hNum <= 12) return false;
      }
    }

    const effectivePrice = p.offerPrice || p.price;
    if (effectivePrice > priceRange) return false;

    if (onlyInStock && p.stock <= 0) return false;

    return true;
  });

  // Sort Logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const priceA = a.offerPrice || a.price;
    const priceB = b.offerPrice || b.price;

    if (sortBy === 'price-low') return priceA - priceB;
    if (sortBy === 'price-high') return priceB - priceA;
    if (sortBy === 'popular') return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedMaterial('');
    setSelectedHeight('');
    setPriceRange(50000);
    setOnlyInStock(false);
  };

  const handleShareCatalogToWhatsApp = () => {
    const catalogItems = sortedProducts.slice(0, 6);
    if (catalogItems.length === 0) {
      alert('No products currently match your search/filters to share.');
      return;
    }

    let text = `*Sri Vigneshwara Eco Mitti Ganesh Idols* 🙏\n`;
    if (selectedCategory) {
      text += `*Category:* ${selectedCategory}\n`;
    }
    text += `Explore our handcrafted eco-friendly Ganesh idols:\n\n`;

    catalogItems.forEach((item, idx) => {
      const price = item.offerPrice || item.price;
      text += `${idx + 1}. *${item.name}*\n`;
      text += `   • Price: ₹${price.toLocaleString('en-IN')}\n`;
      if (item.dimensions) text += `   • Size: ${item.dimensions}\n`;
      if (item.material) text += `   • Material: ${item.material}\n`;
      text += `\n`;
    });

    text += `📍 *Store Address:* D.No. 73-1-5, MG Road, Patamata, Vijayawada\n`;
    text += `📞 *Direct WhatsApp Order:* +91 9390538027\n`;
    text += `🌐 *Browse Online Store:* ${window.location.origin}`;

    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            Our Products
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Showing {sortedProducts.length} handcrafted Ganesh statues
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {/* Share Catalog to WhatsApp Button */}
          <button
            onClick={handleShareCatalogToWhatsApp}
            title="Share this curated catalog list directly via WhatsApp"
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-emerald-200" />
            <span>Share Catalog to WhatsApp</span>
          </button>

          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="lg:hidden px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-900 rounded-xl text-xs font-bold flex items-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-stone-900 focus:outline-hidden focus:border-red-700"
          >
            <option value="newest">Sort by: Newest</option>
            <option value="popular">Sort by: Most Popular</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          {/* Grid vs List View */}
          <div className="hidden sm:flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-red-800 text-white' : 'text-stone-700 hover:bg-stone-200/50'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-red-800 text-white' : 'text-stone-700 hover:bg-stone-200/50'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`${
            filtersOpen ? 'block' : 'hidden lg:block'
          } bg-white p-6 rounded-2xl border border-stone-200/90 shadow-2xs space-y-6 h-fit`}
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="font-serif font-bold text-stone-900 text-base">Filter Products</h3>
            <button
              onClick={clearAllFilters}
              className="text-[11px] font-bold text-orange-700 hover:text-orange-800 underline"
            >
              Reset All
            </button>
          </div>

          {/* Search inside catalog */}
          <div>
            <label className="block text-xs font-bold text-stone-900 mb-1.5">Live Keyword</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search name, SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 pl-3 pr-8 text-xs focus:outline-hidden focus:border-orange-600"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Categories */}
          <div>
            <label className="block text-xs font-bold text-stone-900 mb-2">Category</label>
            <div className="space-y-1.5 text-xs">
              <button
                onClick={() => setSelectedCategory('')}
                className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                  selectedCategory === ''
                    ? 'bg-orange-700 text-white font-bold'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                    selectedCategory.toLowerCase() === cat.name.toLowerCase()
                      ? 'bg-orange-700 text-white font-bold'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div>
            <div className="flex justify-between items-center text-xs font-bold text-amber-950 mb-1.5">
              <span>Max Price</span>
              <span>₹{priceRange.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="500"
              max="50000"
              step="250"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full accent-amber-800 cursor-pointer"
            />
          </div>

          {/* Material Filter */}
          {materials.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-amber-950 mb-2">Material</label>
              <div className="space-y-1.5 text-xs">
                <button
                  onClick={() => setSelectedMaterial('')}
                  className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                    selectedMaterial === ''
                      ? 'bg-amber-800 text-white font-bold'
                      : 'text-amber-900 hover:bg-amber-50'
                  }`}
                >
                  Any Material
                </button>
                {materials.map((mat) => (
                  <button
                    key={mat}
                    onClick={() => setSelectedMaterial(mat)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                      selectedMaterial === mat
                        ? 'bg-amber-800 text-white font-bold'
                        : 'text-amber-900 hover:bg-amber-50'
                    }`}
                  >
                    {mat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Height Size Filter */}
          <div>
            <label className="block text-xs font-bold text-amber-950 mb-2">Height Size</label>
            <div className="space-y-1.5 text-xs">
              {['', 'Below 12 Inch', '12 Inch', 'Above 12 Inch'].map((hOption) => (
                <button
                  key={hOption}
                  onClick={() => setSelectedHeight(hOption)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                    selectedHeight === hOption
                      ? 'bg-amber-800 text-white font-bold'
                      : 'text-amber-900 hover:bg-amber-50'
                  }`}
                >
                  {hOption === '' ? 'All Heights' : hOption}
                </button>
              ))}
            </div>
          </div>

          {/* Stock Filter */}
          <div className="pt-2 border-t border-amber-100">
            <label className="flex items-center gap-2 text-xs font-bold text-amber-950 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="w-4 h-4 rounded-sm accent-amber-800"
              />
              <span>In Stock Only</span>
            </label>
          </div>

          {/* WhatsApp Catalog Share Callout */}
          <div className="p-3.5 bg-gradient-to-br from-emerald-950 to-stone-900 text-emerald-50 rounded-xl space-y-2 border border-emerald-800/60 shadow-xs text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-300">
              <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>WhatsApp Catalog</span>
            </div>
            <p className="text-[11px] text-emerald-100/80 leading-relaxed">
              Send this filtered collection directly to family or group contacts via WhatsApp.
            </p>
            <button
              onClick={handleShareCatalogToWhatsApp}
              className="w-full py-1.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold rounded-lg text-[11px] transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>Share Active List</span>
              <Share2 className="w-3 h-3" />
            </button>
          </div>
        </aside>

        {/* Product Grid / List */}
        <main className="lg:col-span-3">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : sortedProducts.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-amber-200/80 shadow-xs space-y-4">
              <div className="w-16 h-16 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                ॐ
              </div>
              <h3 className="text-xl font-serif font-bold text-amber-950">No Ganesh Idols Found</h3>
              <p className="text-xs text-amber-800 max-w-sm mx-auto">
                No idols match your selected filters or search terms. Try widening your price filter or selecting another category.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-6 py-2.5 bg-amber-800 text-white text-xs font-bold rounded-xl shadow-md hover:bg-amber-900 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} onSelectProduct={handleSelectProduct} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {sortedProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => handleSelectProduct(product)}
                  className="bg-white rounded-2xl border border-amber-200/80 p-4 flex flex-col sm:flex-row items-center gap-4 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-32 h-32 object-cover rounded-xl bg-amber-50"
                  />
                  <div className="flex-1 space-y-1 text-center sm:text-left">
                    <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider">
                      {product.category} • {product.height}
                    </span>
                    <h3 className="font-serif font-bold text-amber-950 text-base">{product.name}</h3>
                    <p className="text-xs text-amber-900/80 line-clamp-2">{product.description}</p>
                    <div className="flex items-center gap-2 pt-2 justify-center sm:justify-start">
                      <span className="text-base font-bold text-amber-950">
                        ₹{(product.offerPrice || product.price).toLocaleString('en-IN')}
                      </span>
                      {product.offerPrice && product.offerPrice < product.price && (
                        <span className="text-xs text-amber-700/60 line-through">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
