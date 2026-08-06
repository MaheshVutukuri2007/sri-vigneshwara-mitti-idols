import React from 'react';
import { X, Scale, ShoppingBag, Check, ArrowRightLeft, Sparkles, Truck, ShieldCheck, ChevronDown, Plus } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { Product } from '../types';

interface CompareModalProps {
  onBuyNow?: (product: Product) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({ onBuyNow }) => {
  const {
    compareProducts,
    removeFromCompare,
    clearCompare,
    isCompareModalOpen,
    setIsCompareModalOpen,
    allProducts,
    selectProductForSlot,
  } = useCompare();

  const { addToCart } = useCart();

  if (!isCompareModalOpen) return null;

  const product1 = compareProducts[0];
  const product2 = compareProducts[1];

  // Helper to parse numeric height in inches
  const parseHeight = (hStr?: string): number => {
    if (!hStr) return 12;
    const match = hStr.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[1]) : 12;
  };

  const h1 = product1 ? parseHeight(product1.height) : 0;
  const h2 = product2 ? parseHeight(product2.height) : 0;
  const maxHeight = Math.max(h1, h2, 1);

  // Helper to determine lower price
  const price1 = product1 ? product1.offerPrice || product1.price : 0;
  const price2 = product2 ? product2.offerPrice || product2.price : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/80 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-stone-50 rounded-3xl border border-amber-500/30 shadow-2xl w-full max-w-5xl my-auto overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-amber-950 via-amber-900 to-orange-950 text-amber-100 p-4 sm:p-6 flex items-center justify-between border-b border-amber-500/30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 rounded-2xl border border-amber-500/30 text-amber-300">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-serif font-bold text-amber-100 flex items-center gap-2">
                Idol Comparison
                <span className="text-xs font-mono bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30 font-semibold">
                  Side-by-Side Size & Price
                </span>
              </h2>
              <p className="text-xs text-amber-200/80">
                Compare eco-friendly Mitti Ganesh idols to choose the perfect size & posture for your home Puja.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {compareProducts.length > 0 && (
              <button
                onClick={clearCompare}
                className="hidden sm:block text-xs text-amber-300 hover:text-white px-3 py-1.5 rounded-xl bg-stone-900/60 hover:bg-stone-900 border border-amber-500/30 transition-all"
              >
                Clear Selection
              </button>
            )}
            <button
              onClick={() => setIsCompareModalOpen(false)}
              className="p-2 bg-amber-900/80 hover:bg-amber-800 text-amber-200 hover:text-white rounded-full transition-all border border-amber-500/30 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content - Side by Side Comparison Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Top Product Selector & Quick Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            {/* Slot 1 */}
            <div className="space-y-3 bg-white p-3 sm:p-4 rounded-2xl border border-amber-200/80 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-stone-500 border-b border-stone-100 pb-2">
                <span className="text-amber-900 font-mono">IDOL 1</span>
                {product1 && (
                  <button
                    onClick={() => removeFromCompare(product1.id)}
                    className="text-[11px] text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Selector Dropdown */}
              <div className="relative">
                <select
                  value={product1?.id || ''}
                  onChange={(e) => {
                    const found = allProducts.find((p) => p.id === e.target.value);
                    if (found) selectProductForSlot(0, found);
                  }}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl px-3 py-2 text-xs font-semibold text-stone-900 focus:outline-hidden focus:border-amber-500 appearance-none pr-8 cursor-pointer"
                >
                  <option value="" disabled>
                    -- Select First Idol --
                  </option>
                  {allProducts.map((p) => (
                    <option key={`slot1_${p.id}`} value={p.id}>
                      {p.name} ({p.height}) - ₹{p.offerPrice || p.price}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-stone-400 absolute right-2.5 top-2.5 pointer-events-none" />
              </div>

              {/* Product Card Slot 1 */}
              {product1 ? (
                <div className="space-y-3 pt-1">
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-amber-50 border border-stone-200">
                    <img
                      src={product1.images[0]}
                      alt={product1.name}
                      className="w-full h-full object-cover"
                    />
                    {price1 < price2 && price2 > 0 && (
                      <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-md">
                        Lower Price
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-stone-900 text-sm sm:text-base leading-tight">
                      {product1.name}
                    </h3>
                    <p className="text-xs text-amber-800 font-semibold">{product1.category}</p>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center border-2 border-dashed border-stone-200 rounded-xl space-y-2">
                  <Plus className="w-8 h-8 text-stone-400 mx-auto" />
                  <p className="text-xs text-stone-500 font-medium">Select an idol above to compare</p>
                </div>
              )}
            </div>

            {/* Slot 2 */}
            <div className="space-y-3 bg-white p-3 sm:p-4 rounded-2xl border border-amber-200/80 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-stone-500 border-b border-stone-100 pb-2">
                <span className="text-amber-900 font-mono">IDOL 2</span>
                {product2 && (
                  <button
                    onClick={() => removeFromCompare(product2.id)}
                    className="text-[11px] text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Selector Dropdown */}
              <div className="relative">
                <select
                  value={product2?.id || ''}
                  onChange={(e) => {
                    const found = allProducts.find((p) => p.id === e.target.value);
                    if (found) selectProductForSlot(1, found);
                  }}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl px-3 py-2 text-xs font-semibold text-stone-900 focus:outline-hidden focus:border-amber-500 appearance-none pr-8 cursor-pointer"
                >
                  <option value="" disabled>
                    -- Select Second Idol --
                  </option>
                  {allProducts.map((p) => (
                    <option key={`slot2_${p.id}`} value={p.id}>
                      {p.name} ({p.height}) - ₹{p.offerPrice || p.price}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-stone-400 absolute right-2.5 top-2.5 pointer-events-none" />
              </div>

              {/* Product Card Slot 2 */}
              {product2 ? (
                <div className="space-y-3 pt-1">
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-amber-50 border border-stone-200">
                    <img
                      src={product2.images[0]}
                      alt={product2.name}
                      className="w-full h-full object-cover"
                    />
                    {price2 < price1 && price1 > 0 && (
                      <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-md">
                        Lower Price
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-stone-900 text-sm sm:text-base leading-tight">
                      {product2.name}
                    </h3>
                    <p className="text-xs text-amber-800 font-semibold">{product2.category}</p>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center border-2 border-dashed border-stone-200 rounded-xl space-y-2">
                  <Plus className="w-8 h-8 text-stone-400 mx-auto" />
                  <p className="text-xs text-stone-500 font-medium">Select a second idol above</p>
                </div>
              )}
            </div>
          </div>

          {/* Optical Height Scale Visualizer */}
          {(product1 || product2) && (
            <div className="bg-gradient-to-br from-amber-950 to-stone-900 text-white p-4 sm:p-5 rounded-2xl border border-amber-500/30 space-y-4">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" /> Height & Scale Visual Comparison
                </span>
                <span className="text-[11px] text-amber-200/80 font-mono">Proportional Scale (Inches)</span>
              </div>

              <div className="grid grid-cols-2 gap-6 items-end justify-center min-h-[140px] pt-4 px-4 bg-stone-950/60 rounded-xl border border-amber-500/20">
                {/* Bar 1 */}
                <div className="flex flex-col items-center space-y-2">
                  {product1 ? (
                    <>
                      <span className="text-xs font-bold text-amber-300 font-mono">{product1.height}</span>
                      <div
                        style={{ height: `${Math.max(24, (h1 / maxHeight) * 110)}px` }}
                        className="w-16 sm:w-24 bg-gradient-to-t from-amber-700 to-amber-500 rounded-t-xl border-t-2 border-amber-300 transition-all flex items-center justify-center text-[10px] font-bold text-amber-950 shadow-lg"
                      >
                        {h1}"
                      </div>
                      <span className="text-[10px] text-amber-200 font-medium truncate max-w-[120px]">
                        {product1.name}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-stone-500">Not selected</span>
                  )}
                </div>

                {/* Bar 2 */}
                <div className="flex flex-col items-center space-y-2">
                  {product2 ? (
                    <>
                      <span className="text-xs font-bold text-amber-300 font-mono">{product2.height}</span>
                      <div
                        style={{ height: `${Math.max(24, (h2 / maxHeight) * 110)}px` }}
                        className="w-16 sm:w-24 bg-gradient-to-t from-orange-700 to-orange-500 rounded-t-xl border-t-2 border-orange-300 transition-all flex items-center justify-center text-[10px] font-bold text-stone-950 shadow-lg"
                      >
                        {h2}"
                      </div>
                      <span className="text-[10px] text-amber-200 font-medium truncate max-w-[120px]">
                        {product2.name}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-stone-500">Not selected</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Detailed Specifications Comparison Table */}
          <div className="bg-white rounded-2xl border border-amber-200/80 overflow-hidden shadow-xs">
            <div className="bg-amber-50 px-4 py-3 border-b border-amber-200/80 font-bold text-xs text-amber-950 uppercase tracking-wider">
              Detailed Specifications Comparison
            </div>

            <div className="divide-y divide-stone-100 text-xs text-stone-800">
              {/* Row: Price */}
              <div className="grid grid-cols-3 p-3 sm:p-4 items-center">
                <div className="font-bold text-stone-500 font-mono uppercase text-[11px]">Price</div>
                <div className="font-extrabold text-stone-900 text-sm sm:text-base">
                  {product1 ? (
                    <div>
                      ₹{product1.offerPrice || product1.price}
                      {product1.offerPrice && (
                        <span className="text-xs text-stone-400 line-through ml-2 font-normal">
                          ₹{product1.price}
                        </span>
                      )}
                    </div>
                  ) : (
                    '-'
                  )}
                </div>
                <div className="font-extrabold text-stone-900 text-sm sm:text-base">
                  {product2 ? (
                    <div>
                      ₹{product2.offerPrice || product2.price}
                      {product2.offerPrice && (
                        <span className="text-xs text-stone-400 line-through ml-2 font-normal">
                          ₹{product2.price}
                        </span>
                      )}
                    </div>
                  ) : (
                    '-'
                  )}
                </div>
              </div>

              {/* Row: Height */}
              <div className="grid grid-cols-3 p-3 sm:p-4 items-center bg-stone-50/50">
                <div className="font-bold text-stone-500 font-mono uppercase text-[11px]">Height</div>
                <div className="font-semibold text-stone-900">{product1?.height || '-'}</div>
                <div className="font-semibold text-stone-900">{product2?.height || '-'}</div>
              </div>

              {/* Row: Weight */}
              <div className="grid grid-cols-3 p-3 sm:p-4 items-center">
                <div className="font-bold text-stone-500 font-mono uppercase text-[11px]">Weight</div>
                <div className="font-medium text-stone-800">{product1?.weight || '-'}</div>
                <div className="font-medium text-stone-800">{product2?.weight || '-'}</div>
              </div>

              {/* Row: Dimensions */}
              <div className="grid grid-cols-3 p-3 sm:p-4 items-center bg-stone-50/50">
                <div className="font-bold text-stone-500 font-mono uppercase text-[11px]">Dimensions</div>
                <div className="font-medium text-stone-800">{product1?.dimensions || '-'}</div>
                <div className="font-medium text-stone-800">{product2?.dimensions || '-'}</div>
              </div>

              {/* Row: Material */}
              <div className="grid grid-cols-3 p-3 sm:p-4 items-center">
                <div className="font-bold text-stone-500 font-mono uppercase text-[11px]">Material</div>
                <div className="font-medium text-amber-900">{product1?.material || '-'}</div>
                <div className="font-medium text-amber-900">{product2?.material || '-'}</div>
              </div>

              {/* Row: Delivery Time */}
              <div className="grid grid-cols-3 p-3 sm:p-4 items-center bg-stone-50/50">
                <div className="font-bold text-stone-500 font-mono uppercase text-[11px]">Delivery</div>
                <div className="font-medium text-emerald-800 flex items-center gap-1">
                  {product1 && <Truck className="w-3.5 h-3.5" />} {product1?.deliveryTime || '-'}
                </div>
                <div className="font-medium text-emerald-800 flex items-center gap-1">
                  {product2 && <Truck className="w-3.5 h-3.5" />} {product2?.deliveryTime || '-'}
                </div>
              </div>

              {/* Row: Stock Status */}
              <div className="grid grid-cols-3 p-3 sm:p-4 items-center">
                <div className="font-bold text-stone-500 font-mono uppercase text-[11px]">Stock</div>
                <div>
                  {product1 ? (
                    product1.stock > 0 ? (
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                        In Stock ({product1.stock} available)
                      </span>
                    ) : (
                      <span className="text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-full">
                        Out of Stock
                      </span>
                    )
                  ) : (
                    '-'
                  )}
                </div>
                <div>
                  {product2 ? (
                    product2.stock > 0 ? (
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                        In Stock ({product2.stock} available)
                      </span>
                    ) : (
                      <span className="text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-full">
                        Out of Stock
                      </span>
                    )
                  ) : (
                    '-'
                  )}
                </div>
              </div>

              {/* Row: Description / Posture Features */}
              <div className="grid grid-cols-3 p-3 sm:p-4 items-start bg-stone-50/50">
                <div className="font-bold text-stone-500 font-mono uppercase text-[11px]">Highlights</div>
                <div className="text-stone-700 leading-relaxed text-[11px] pr-2">
                  {product1?.description || '-'}
                </div>
                <div className="text-stone-700 leading-relaxed text-[11px] pr-2">
                  {product2?.description || '-'}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Row: Add to Cart & Buy Now */}
          <div className="grid grid-cols-2 gap-3 sm:gap-6 pt-2">
            <div>
              {product1 && (
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <button
                    onClick={() => addToCart(product1)}
                    className="w-full py-2.5 px-4 bg-amber-900 hover:bg-amber-950 text-amber-100 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add Idol 1 to Cart
                  </button>
                  {onBuyNow && (
                    <button
                      onClick={() => {
                        addToCart(product1);
                        setIsCompareModalOpen(false);
                        onBuyNow(product1);
                      }}
                      className="w-full sm:w-auto py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shrink-0 transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      Buy Now
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              {product2 && (
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <button
                    onClick={() => addToCart(product2)}
                    className="w-full py-2.5 px-4 bg-amber-900 hover:bg-amber-950 text-amber-100 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add Idol 2 to Cart
                  </button>
                  {onBuyNow && (
                    <button
                      onClick={() => {
                        addToCart(product2);
                        setIsCompareModalOpen(false);
                        onBuyNow(product2);
                      }}
                      className="w-full sm:w-auto py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shrink-0 transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      Buy Now
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
