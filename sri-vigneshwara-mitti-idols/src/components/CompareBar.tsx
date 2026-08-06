import React from 'react';
import { Scale, X, ArrowRightLeft, Plus } from 'lucide-react';
import { useCompare } from '../context/CompareContext';

export const CompareBar: React.FC = () => {
  const {
    compareProducts,
    removeFromCompare,
    clearCompare,
    setIsCompareModalOpen,
    isCompareModalOpen,
  } = useCompare();

  if (compareProducts.length === 0 || isCompareModalOpen) return null;

  const product1 = compareProducts[0];
  const product2 = compareProducts[1];

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-xl bg-stone-900/95 text-white p-3 sm:p-4 rounded-2xl sm:rounded-3xl shadow-2xl border border-amber-500/40 backdrop-blur-md animate-slide-up flex items-center justify-between gap-3">
      {/* Slots Preview */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        {/* Slot 1 */}
        <div className="flex items-center gap-2 bg-stone-800/90 p-1.5 sm:p-2 rounded-xl border border-amber-500/20 flex-1 min-w-0">
          <img
            src={product1.images[0]}
            alt={product1.name}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover shrink-0 border border-amber-500/30"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-amber-200 truncate">{product1.name}</p>
            <p className="text-[10px] text-amber-400 font-mono font-semibold">
              {product1.height} • ₹{product1.offerPrice || product1.price}
            </p>
          </div>
          <button
            onClick={() => removeFromCompare(product1.id)}
            className="p-1 text-stone-400 hover:text-white rounded-full hover:bg-stone-700 transition-colors"
            title="Remove"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* VS Divider */}
        <span className="text-[10px] font-extrabold text-amber-400 font-mono uppercase bg-amber-500/20 px-2 py-1 rounded-full border border-amber-500/30 shrink-0">
          VS
        </span>

        {/* Slot 2 */}
        {product2 ? (
          <div className="flex items-center gap-2 bg-stone-800/90 p-1.5 sm:p-2 rounded-xl border border-amber-500/20 flex-1 min-w-0">
            <img
              src={product2.images[0]}
              alt={product2.name}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover shrink-0 border border-amber-500/30"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-amber-200 truncate">{product2.name}</p>
              <p className="text-[10px] text-amber-400 font-mono font-semibold">
                {product2.height} • ₹{product2.offerPrice || product2.price}
              </p>
            </div>
            <button
              onClick={() => removeFromCompare(product2.id)}
              className="p-1 text-stone-400 hover:text-white rounded-full hover:bg-stone-700 transition-colors"
              title="Remove"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => setIsCompareModalOpen(true)}
            className="flex items-center justify-center gap-1.5 bg-stone-800/50 p-2 rounded-xl border border-dashed border-amber-500/30 flex-1 text-[11px] text-amber-300 font-medium cursor-pointer hover:bg-stone-800/80 transition-colors"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Select 2nd Idol</span>
            <span className="sm:hidden">Add Idol</span>
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setIsCompareModalOpen(true)}
          className="px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg active:scale-95 transition-all cursor-pointer"
        >
          <Scale className="w-4 h-4" />
          <span>Compare ({compareProducts.length}/2)</span>
        </button>

        <button
          onClick={clearCompare}
          className="p-2 text-stone-400 hover:text-amber-200 rounded-xl hover:bg-stone-800 transition-colors cursor-pointer"
          title="Clear all comparison items"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
