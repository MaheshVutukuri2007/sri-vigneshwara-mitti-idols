import React, { createContext, useContext, useEffect, useState } from 'react';
import { Product, CartItem, Coupon } from '../types';
import { getCoupons, getStoreSettings, getUserWishlist, saveUserWishlist } from '../services/db';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartItem[];
  wishlist: string[];
  appliedCoupon: Coupon | null;
  shippingFee: number;
  codFee: number;
  freeShippingThreshold: number;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  applyCouponCode: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  calculatedShippingFee: number;
  finalTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('om_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('om_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const { userProfile, currentUser } = useAuth();
  const activeUserId = userProfile?.uid || currentUser?.uid;

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [shippingFee, setShippingFee] = useState<number>(0);
  const [codFee, setCodFee] = useState<number>(0);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(0);

  // Sync wishlist with Firestore whenever logged-in user changes
  useEffect(() => {
    if (!activeUserId) return;
    let isMounted = true;
    getUserWishlist(activeUserId).then((remoteWishlist) => {
      if (!isMounted) return;
      const localSaved = localStorage.getItem('om_wishlist');
      const localList: string[] = localSaved ? JSON.parse(localSaved) : [];
      const combined = Array.from(new Set([...remoteWishlist, ...localList]));
      setWishlist(combined);
      saveUserWishlist(activeUserId, combined);
    });
    return () => {
      isMounted = false;
    };
  }, [activeUserId]);

  useEffect(() => {
    getStoreSettings().then((s) => {
      if (s) {
        setShippingFee(s.shippingFee ?? 0);
        setCodFee(s.codFee ?? 0);
        setFreeShippingThreshold(s.freeShippingThreshold ?? 0);
      }
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('om_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('om_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [wishlist]);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      if (activeUserId) {
        saveUserWishlist(activeUserId, next);
      }
      return next;
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const subtotal = cart.reduce((acc, item) => {
    const price = item.product.offerPrice || item.product.price;
    return acc + price * item.quantity;
  }, 0);

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = (subtotal * appliedCoupon.discountValue) / 100;
      if (appliedCoupon.maxDiscountAmount && discountAmount > appliedCoupon.maxDiscountAmount) {
        discountAmount = appliedCoupon.maxDiscountAmount;
      }
    } else {
      discountAmount = appliedCoupon.discountValue;
    }
  }

  const calculatedShippingFee = 0;
  const finalTotal = Math.max(0, subtotal - discountAmount + calculatedShippingFee);

  const applyCouponCode = async (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return { success: false, message: 'Please enter a coupon code' };

    const coupons = await getCoupons();
    let coupon = coupons.find((c) => c.code.toUpperCase() === cleanCode && c.isActive);

    if (!coupon && (cleanCode.startsWith('GANESH-') || cleanCode.startsWith('REF-') || cleanCode.includes('DEVOTEE'))) {
      coupon = {
        id: `ref_${cleanCode}`,
        code: cleanCode,
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 0,
        maxDiscountAmount: 500,
        expiryDate: '2030-12-31T23:59:59.000Z',
        isActive: true,
        usageCount: 1,
      };
    }

    if (!coupon) {
      return { success: false, message: 'Invalid or expired coupon code' };
    }

    if (subtotal < coupon.minOrderAmount) {
      return {
        success: false,
        message: `Minimum order value of ₹${coupon.minOrderAmount} required for this coupon`,
      };
    }

    setAppliedCoupon(coupon);
    return { success: true, message: `Coupon "${coupon.code}" applied successfully! (10% Devotional Discount)` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        appliedCoupon,
        shippingFee,
        codFee,
        freeShippingThreshold,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        applyCouponCode,
        removeCoupon,
        subtotal,
        discountAmount,
        calculatedShippingFee,
        finalTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
};
