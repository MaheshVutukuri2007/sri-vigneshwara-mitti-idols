import React, { useState } from 'react';
import { ShoppingBag, Trash2, ArrowRight, Sparkles, Tag, ShieldCheck, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CartPageProps {
  onNavigate: (tab: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    subtotal,
    discountAmount,
    calculatedShippingFee,
    freeShippingThreshold,
    finalTotal,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ success: boolean; text: string } | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg(null);
    const res = await applyCouponCode(couponInput);
    setCouponMsg({ success: res.success, text: res.message });
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto text-3xl font-bold shadow-inner">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">Your Shopping Cart is Empty</h2>
        <p className="text-xs text-amber-800/80 max-w-md mx-auto">
          Explore our divine collection of eco-friendly clay, brass, and marble Ganesh idols handcrafted by master artisans.
        </p>
        <button
          onClick={() => onNavigate('shop')}
          className="px-6 py-3 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl shadow-md text-xs sm:text-sm transition-colors inline-flex items-center gap-2"
        >
          <span>Explore Ganesh Idols</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const freeShippingNeeded = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">Shopping Cart</h1>
        <p className="text-xs text-amber-800 mt-1">
          Review your selected Ganesh idols before proceeding to secure checkout
        </p>
      </div>

      {/* Free Shipping Vijayawada Banner */}
      <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center gap-3 text-xs text-emerald-950 font-bold shadow-xs">
        <Truck className="w-5 h-5 text-emerald-600 shrink-0" />
        <div>
          <span>🎉 100% FREE Doorstep Delivery All Over Vijayawada!</span>
          <span className="block text-[11px] font-normal text-emerald-800">No minimum order amount required. Fast 1-2 days eco-crate delivery across all areas in Vijayawada.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => {
            const price = item.product.offerPrice || item.product.price;
            return (
              <div
                key={item.product.id}
                className="bg-white rounded-2xl border border-amber-200/80 p-4 flex flex-col sm:flex-row items-center gap-4 shadow-xs"
              >
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded-xl bg-amber-50 shrink-0"
                />

                <div className="flex-1 space-y-1 text-center sm:text-left">
                  <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider">
                    {item.product.category} • {item.product.height}
                  </span>
                  <h3 className="font-serif font-bold text-amber-950 text-sm">{item.product.name}</h3>
                  <p className="text-[11px] text-amber-700 font-mono">SKU: {item.product.sku}</p>

                  <div className="flex items-center gap-2 pt-1 justify-center sm:justify-start">
                    <span className="text-sm font-bold text-amber-950">
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                    {item.product.offerPrice && item.product.offerPrice < item.product.price && (
                      <span className="text-xs text-amber-700/60 line-through">
                        ₹{item.product.price.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity Controls & Remove */}
                <div className="flex sm:flex-col items-center justify-between sm:items-end w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-amber-100">
                  <div className="flex items-center border border-amber-300 rounded-xl bg-amber-50/50 p-0.5">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-7 h-7 font-bold text-amber-950 hover:bg-amber-200/60 rounded-lg text-xs"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-bold text-amber-950 text-xs">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="w-7 h-7 font-bold text-amber-950 hover:bg-amber-200/60 rounded-lg text-xs"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-extrabold text-amber-950 block">
                      ₹{(price * item.quantity).toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-red-600 hover:text-red-800 text-[11px] font-bold flex items-center gap-1 mt-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary & Coupon */}
        <div className="space-y-6">
          {/* Coupon Form */}
          <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
            <h3 className="font-serif font-bold text-amber-950 text-sm flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-700" /> Apply Coupon Code
            </h3>

            {appliedCoupon ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-emerald-900 text-xs">{appliedCoupon.code}</span>
                  <span className="text-[10px] text-emerald-700 block">
                    {appliedCoupon.discountType === 'percentage'
                      ? `${appliedCoupon.discountValue}% OFF`
                      : `₹${appliedCoupon.discountValue} OFF`}
                  </span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. GANESH10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="flex-1 bg-stone-50 border border-amber-200 rounded-xl px-3 py-2 text-xs font-mono font-bold uppercase"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs transition-colors"
                >
                  Apply
                </button>
              </form>
            )}

            {couponMsg && (
              <p
                className={`text-[11px] font-medium ${
                  couponMsg.success ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {couponMsg.text}
              </p>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-amber-950 text-base border-b border-amber-100 pb-3">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-xs text-amber-900">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-amber-950">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon Discount</span>
                  <span>- ₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Estimated Packaging & Shipping</span>
                <span className="font-bold text-amber-950">
                  {calculatedShippingFee === 0 ? (
                    <span className="text-emerald-700 font-bold uppercase">FREE</span>
                  ) : (
                    `₹${calculatedShippingFee.toLocaleString('en-IN')}`
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-amber-100 flex justify-between items-baseline">
                <span className="text-sm font-bold text-amber-950">Total Payable</span>
                <span className="text-xl font-extrabold text-amber-950 font-sans">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('checkout')}
              className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3.5 rounded-xl shadow-md text-xs sm:text-sm transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <ShieldCheck className="w-4 h-4" /> Proceed to Secure Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
