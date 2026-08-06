import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import {
  Product,
  Category,
  Order,
  Coupon,
  Banner,
  Review,
  StoreSettings,
  AuditLog,
  ContactMessage,
  UserProfile,
  Address,
} from '../types';

// Default initial categories (ONLY Eco-Friendly Clay Ganesh as requested)
export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'eco-friendly-clay-ganesh',
    name: 'Eco-Friendly Clay Ganesh',
    slug: 'eco-friendly-clay-ganesh',
    image: 'https://images.unsplash.com/photo-1628102491629-778571d893a3?w=800&auto=format&fit=crop&q=80',
    description: '100% Biodegradable natural eco-friendly clay Ganesh idols. Dissolves naturally in water during Visarjan.',
    displayOrder: 1,
  },
];

// Default initial products
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_lalbaugcha_clay_1',
    name: 'Lalbaugcha Raja Style Clay Ganesh Idol',
    slug: 'lalbaugcha-raja-style-clay-ganesh-idol',
    description: 'Majestic 14-inch Lalbaugcha Raja posture Ganesh idol, handcrafted from 100% natural river mitti (clay) with organic turmeric and kumkum colors. Fully biodegradable for home Visarjan.',
    category: 'Eco-Friendly Clay Ganesh',
    material: '100% Pure River Clay (Mitti)',
    height: '14 Inch',
    weight: '3.5 kg',
    dimensions: '14 x 10 x 8 inch',
    deliveryTime: '2-3 Days Free Vijayawada Delivery',
    sku: 'OSGI-CLAY-1001',
    price: 2499,
    offerPrice: 1899,
    stock: 12,
    isFeatured: true,
    isBestSeller: true,
    isEnabled: true,
    images: [
      'https://images.unsplash.com/photo-1628102491629-778571d893a3?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=1000&auto=format&fit=crop&q=80',
    ],
    seoTitle: 'Lalbaugcha Raja Clay Ganesh Idol Vijayawada',
    seoDescription: 'Buy 100% Eco-Friendly Clay Lalbaugcha Raja Ganesh Idol in Vijayawada with Free Delivery.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_siddhivinayak_clay_2',
    name: 'Siddhi Vinayaka Natural Mitti Ganesh Idol',
    slug: 'siddhi-vinayaka-natural-mitti-ganesh-idol',
    description: 'Serene 12-inch Siddhi Vinayaka posture eco-friendly clay idol. Hand-carved by traditional Vijayawada artisans. Dissolves within 45 minutes in water bucket.',
    category: 'Eco-Friendly Clay Ganesh',
    material: 'Natural Clay (Mitti)',
    height: '12 Inch',
    weight: '2.8 kg',
    dimensions: '12 x 9 x 7 inch',
    deliveryTime: '1-2 Days Free Vijayawada Delivery',
    sku: 'OSGI-CLAY-1002',
    price: 1899,
    offerPrice: 1399,
    stock: 18,
    isFeatured: true,
    isBestSeller: false,
    isEnabled: true,
    images: [
      'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1628102491629-778571d893a3?w=1000&auto=format&fit=crop&q=80',
    ],
    seoTitle: 'Siddhi Vinayaka Eco Clay Ganesh Idol',
    seoDescription: 'Handcrafted natural clay Siddhi Vinayaka idol for home pooja.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_dagdusheth_clay_3',
    name: 'Dagdusheth Style Grand Clay Ganesh Idol',
    slug: 'dagdusheth-style-grand-clay-ganesh-idol',
    description: 'Grand 18-inch ornamentally detailed Dagdusheth posture clay Ganesha. Made with unbaked clay and water-soluble herbal paints.',
    category: 'Eco-Friendly Clay Ganesh',
    material: 'Unbaked River Clay & Herbal Paints',
    height: '18 Inch',
    weight: '5.2 kg',
    dimensions: '18 x 12 x 10 inch',
    deliveryTime: '2-3 Days Free Vijayawada Delivery',
    sku: 'OSGI-CLAY-1003',
    price: 3499,
    offerPrice: 2799,
    stock: 8,
    isFeatured: false,
    isBestSeller: true,
    isEnabled: true,
    images: [
      'https://images.unsplash.com/photo-1628102491629-778571d893a3?w=1000&auto=format&fit=crop&q=80',
    ],
    seoTitle: 'Dagdusheth Eco Clay Ganesh Idol',
    seoDescription: 'Eco-friendly Dagdusheth style clay Ganesh idol.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_bal_ganesha_seed_4',
    name: 'Plant-a-Ganesha Seed Clay Idol with Tulsi Seeds',
    slug: 'plant-a-ganesha-seed-clay-idol-with-tulsi-seeds',
    description: 'Innovative 9-inch Tree Ganesha idol embedded with organic Tulsi and Marigold seeds. Grow a sacred Tulsi plant at home after Visarjan.',
    category: 'Eco-Friendly Clay Ganesh',
    material: 'Natural Mitti + Organic Seeds & Pot',
    height: '9 Inch',
    weight: '1.8 kg',
    dimensions: '9 x 7 x 6 inch',
    deliveryTime: '1-2 Days Free Vijayawada Delivery',
    sku: 'OSGI-CLAY-1004',
    price: 1299,
    offerPrice: 999,
    stock: 25,
    isFeatured: true,
    isBestSeller: true,
    isEnabled: true,
    images: [
      'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=1000&auto=format&fit=crop&q=80',
    ],
    seoTitle: 'Tree Ganesha Seed Clay Idol',
    seoDescription: 'Plant-a-Ganesha Seed Clay Idol embedded with Tulsi seeds.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Default Store Settings
export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Sri Vigneshwara Mitti Idols',
  phone: '+91 9390538027',
  email: 'mahesh.vutukuri2647@gmail.com',
  address: 'D.No. 73-1-5, MG Road, Patamata, Opp. High School Road Bus Stop, Vijayawada - 520010',
  upiVpa: 'mahesh.vutukuri2647@upi',
  upiName: 'Sri Vigneshwara Mitti Idols',
  customLogoUrl: '',
  gpayNumber: '9390538027',
  phonepeNumber: '9390538027',
  paytmNumber: '9390538027',
  whatsappApiEnabled: true,
  whatsappBusinessNumber: '+919390538027',
  shippingFee: 0,
  freeShippingThreshold: 0,
  codFee: 0,
  deliveryNotice: '🚚 100% FREE Express Doorstep Delivery All Over Vijayawada! Eco-friendly shockproof crates included.',
};

// Default Banners (empty by default)
export const DEFAULT_BANNERS: Banner[] = [];

// Helper to run promises with a timeout to prevent offline/network hangs
function withTimeout<T>(promise: Promise<T>, ms: number = 2500): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Firestore operation timed out')), ms)
    ),
  ]);
}

// Helper to sanitize data for Firestore (removes undefined fields)
function cleanData<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Helper to seed store defaults if Firestore collection is empty
export async function seedStoreIfEmpty() {
  try {
    const settingsDoc = await getDoc(doc(db, 'settings', 'store_config'));
    if (!settingsDoc.exists()) {
      await setDoc(doc(db, 'settings', 'store_config'), cleanData(DEFAULT_SETTINGS));
    }
  } catch (err) {
    console.warn('Firestore seed check warning:', err);
  }
}

// User Profiles
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  // Try local storage first
  try {
    const localStr = localStorage.getItem(`om_user_profile_${uid}`);
    if (localStr) {
      const profile = JSON.parse(localStr);
      if (profile) return profile;
    }
  } catch (e) {
    console.warn('Local profile read error:', e);
  }

  try {
    const snap = await withTimeout(getDoc(doc(db, 'profiles', uid)), 2000);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      try {
        localStorage.setItem(`om_user_profile_${uid}`, JSON.stringify(data));
      } catch (e) {
        /* ignore */
      }
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  // Always save to localStorage first
  try {
    localStorage.setItem(`om_user_profile_${profile.uid}`, JSON.stringify(profile));
    localStorage.setItem('om_last_active_profile', JSON.stringify(profile));
  } catch (e) {
    console.warn('Local profile save error:', e);
  }

  try {
    await withTimeout(setDoc(doc(db, 'profiles', profile.uid), cleanData(profile), { merge: true }), 2500);
  } catch (e) {
    console.warn('Firestore saveUserProfile error or timeout:', e);
  }
}

// Helper to sanitize product images and remove invalid/plant/grocery images
function sanitizeProduct(p: Product): Product {
  const cleanImages = (p.images || []).filter((imgUrl) => {
    if (!imgUrl) return false;
    if (
      imgUrl.includes('1567591370501') ||
      imgUrl.includes('plant') ||
      imgUrl.includes('1542838132') ||
      imgUrl.includes('grocery') ||
      imgUrl.includes('1598880940080')
    ) {
      return false;
    }
    return true;
  });
  return {
    ...p,
    images: cleanImages,
  };
}

// Products
export async function getProducts(): Promise<Product[]> {
  let hasLocal = false;
  let localProds: Product[] = [];
  try {
    const localStr = localStorage.getItem('om_store_products');
    if (localStr !== null) {
      hasLocal = true;
      localProds = (JSON.parse(localStr) as Product[]).map(sanitizeProduct);
    }
  } catch (e) {
    /* ignore */
  }

  try {
    const snap = await withTimeout(getDocs(collection(db, 'products')), 2500);
    if (!snap.empty) {
      const items: Product[] = [];
      snap.forEach((d) => items.push(sanitizeProduct({ ...d.data(), id: d.id } as Product)));
      try {
        localStorage.setItem('om_store_products', JSON.stringify(items));
      } catch (e) {}
      return items;
    } else {
      if (hasLocal && localProds.length > 0) {
        return localProds;
      }
      try {
        localStorage.setItem('om_store_products', JSON.stringify(INITIAL_PRODUCTS));
      } catch (e) {}
      return INITIAL_PRODUCTS;
    }
  } catch (err) {
    console.warn('Firestore getProducts error or timeout, returning local products:', err);
  }

  return hasLocal && localProds.length > 0 ? localProds : INITIAL_PRODUCTS;
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const localList = await getProducts();
    const found = localList.find((p) => p.id === id);
    if (found) return found;
  } catch (e) {}

  try {
    const snap = await withTimeout(getDoc(doc(db, 'products', id)), 2000);
    if (snap.exists()) {
      return sanitizeProduct({ ...snap.data(), id: snap.id } as Product);
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveProduct(product: Partial<Product> & { id?: string }): Promise<string> {
  const prodId = product.id || `prod_${Date.now()}`;
  const now = new Date().toISOString();
  const slug = product.name
    ? product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
    : 'product';

  const payload: Product = {
    id: prodId,
    name: product.name || 'Eco-Friendly Clay Ganesh Idol',
    slug: product.slug || slug,
    description: product.description || '100% Biodegradable natural river clay Ganesh idol.',
    category: product.category || 'Eco-Friendly Clay Ganesh',
    material: product.material || 'Natural Clay (Mitti)',
    height: product.height || '14 Inch',
    weight: product.weight || '3 kg',
    dimensions: product.dimensions || '14x10x8 inch',
    deliveryTime: product.deliveryTime || '3-5 Business Days',
    sku: product.sku || `OSGI-CLAY-${Date.now().toString().slice(-4)}`,
    price: Number(product.price) || 2499,
    offerPrice: Number(product.offerPrice) || Number(product.price) || 1999,
    stock: Number(product.stock) || 15,
    isFeatured: !!product.isFeatured,
    isBestSeller: !!product.isBestSeller,
    isEnabled: product.isEnabled !== undefined ? product.isEnabled : true,
    images:
      product.images && product.images.length > 0
        ? product.images.filter((i) => i && i.trim() !== '')
        : [],
    seoTitle: product.seoTitle || product.name || 'Eco-Friendly Clay Ganesh Idol',
    seoDescription: product.seoDescription || product.description || 'Biodegradable Ganesh Idol',
    createdAt: product.createdAt || now,
    updatedAt: now,
  };

  // 1. Update localStorage cache immediately
  try {
    const current = await getProducts();
    const existingIdx = current.findIndex((p) => p.id === prodId);
    let updated: Product[];
    if (existingIdx >= 0) {
      updated = [...current];
      updated[existingIdx] = payload;
    } else {
      updated = [payload, ...current];
    }
    localStorage.setItem('om_store_products', JSON.stringify(updated));
  } catch (e) {
    console.warn('Local storage save product warning:', e);
  }

  // 2. Save to Firestore with timeout
  try {
    await withTimeout(setDoc(doc(db, 'products', prodId), cleanData(payload), { merge: true }), 2500);
  } catch (err) {
    console.warn('Firestore saveProduct error or timeout:', err);
  }
  return prodId;
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    const current = await getProducts();
    const updated = current.filter((p) => p.id !== id);
    localStorage.setItem('om_store_products', JSON.stringify(updated));
  } catch (e) {
    /* ignore */
  }

  try {
    await withTimeout(deleteDoc(doc(db, 'products', id)), 2500);

    const q = query(collection(db, 'products'), where('id', '==', id));
    const snap = await withTimeout(getDocs(q), 2000);
    const deletePromises = snap.docs.map((d) => deleteDoc(doc(db, 'products', d.id)));
    if (deletePromises.length > 0) {
      await Promise.all(deletePromises);
    }
  } catch (err) {
    console.warn('Error deleting product from Firestore:', err);
  }
}

export async function restoreSampleProducts(): Promise<void> {
  try {
    localStorage.setItem('om_store_products', JSON.stringify(INITIAL_PRODUCTS));
    for (const prod of INITIAL_PRODUCTS) {
      setDoc(doc(db, 'products', prod.id), cleanData(prod), { merge: true }).catch(() => {});
    }
  } catch (e) {
    console.warn('Error restoring sample products:', e);
  }
}

export async function updateProductStock(id: string, newStock: number): Promise<void> {
  try {
    await setDoc(
      doc(db, 'products', id),
      { stock: newStock, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch (err) {
    console.error('Error updating product stock:', err);
  }
}

// Categories
export async function getCategories(): Promise<Category[]> {
  let hasLocal = false;
  let localCats: Category[] = [];
  try {
    const localStr = localStorage.getItem('om_store_categories');
    if (localStr !== null) {
      hasLocal = true;
      localCats = JSON.parse(localStr);
    }
  } catch (e) {
    /* ignore */
  }

  try {
    const snap = await withTimeout(getDocs(collection(db, 'categories')), 2000);
    if (!snap.empty) {
      const items: Category[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...(d.data() as Category) }));
      const sorted = items.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
      try {
        localStorage.setItem('om_store_categories', JSON.stringify(sorted));
      } catch (e) {
        /* ignore */
      }
      return sorted;
    } else {
      // Collection is empty in Firestore
      if (hasLocal) {
        return localCats;
      }
      // If never initialized before, set default initial category
      try {
        localStorage.setItem('om_store_categories', JSON.stringify(INITIAL_CATEGORIES));
      } catch (e) {}
      return INITIAL_CATEGORIES;
    }
  } catch (err) {
    console.warn('Firestore getCategories error or timeout:', err);
  }

  return hasLocal ? localCats : INITIAL_CATEGORIES;
}

export async function saveCategory(category: Partial<Category> & { id?: string }): Promise<string> {
  const catId = category.id || `cat_${Date.now()}`;
  const catName = category.name || 'Ganesh Idols';
  const slug = category.slug || catName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  const payload: Category = {
    id: catId,
    name: catName,
    slug: slug,
    image: category.image || '',
    description: category.description || '',
    displayOrder: category.displayOrder || 1,
  };

  // Update local storage cache immediately
  try {
    const current = await getCategories();
    const existingIdx = current.findIndex((c) => c.id === catId);
    let updated: Category[];
    if (existingIdx >= 0) {
      updated = [...current];
      updated[existingIdx] = payload;
    } else {
      updated = [...current, payload];
    }
    localStorage.setItem('om_store_categories', JSON.stringify(updated));
  } catch (e) {
    /* ignore */
  }

  try {
    await withTimeout(setDoc(doc(db, 'categories', catId), cleanData(payload)), 2500);
  } catch (err) {
    console.warn('Firestore saveCategory error or timeout:', err);
  }
  return catId;
}

export async function deleteCategory(id: string): Promise<void> {
  let catToDelete: Category | undefined;
  try {
    const localStr = localStorage.getItem('om_store_categories');
    if (localStr !== null) {
      const current: Category[] = JSON.parse(localStr);
      catToDelete = current.find((c) => c.id === id);
      const updated = current.filter((c) => c.id !== id);
      localStorage.setItem('om_store_categories', JSON.stringify(updated));
    } else {
      localStorage.setItem('om_store_categories', JSON.stringify([]));
    }
  } catch (e) {
    /* ignore */
  }

  try {
    await withTimeout(deleteDoc(doc(db, 'categories', id)), 2500);

    // Also purge any matching docs from Firestore by name or ID
    const snap = await withTimeout(getDocs(collection(db, 'categories')), 2000);
    const deletePromises: Promise<void>[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (
        d.id === id ||
        (catToDelete && (data.name === catToDelete.name || data.slug === catToDelete.slug)) ||
        (id === 'eco-friendly-clay-ganesh' && (d.id === 'eco-friendly-clay-ganesh' || data.name?.toLowerCase().includes('eco')))
      ) {
        deletePromises.push(deleteDoc(doc(db, 'categories', d.id)));
      }
    });
    if (deletePromises.length > 0) {
      await Promise.all(deletePromises);
    }
  } catch (err) {
    console.warn('Error deleting category from Firestore:', err);
  }
}

export async function clearAllProducts(): Promise<void> {
  try {
    localStorage.setItem('om_store_products', JSON.stringify([]));
  } catch (e) {
    /* ignore */
  }

  try {
    const snap = await withTimeout(getDocs(collection(db, 'products')), 2500);
    const deletePromises = snap.docs.map((d) => deleteDoc(doc(db, 'products', d.id)));
    await Promise.all(deletePromises);
  } catch (err) {
    console.warn('Failed to clear products from Firestore:', err);
  }
}

// Orders
export function isAcceptedOrder(o: Order): boolean {
  if (!o) return false;
  if (o.isAccepted === true) return true;
  if (o.orderStatus === 'Accepted') return true;
  if (['Accepted', 'Payment Verified', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'].includes(o.orderStatus)) return true;
  if (o.paymentStatus === 'Paid' && o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Rejected') return true;
  return false;
}

export async function createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
  const orderId = `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const now = new Date().toISOString();

  const order: Order = {
    ...orderData,
    id: orderId,
    createdAt: now,
    updatedAt: now,
  };

  // 1. Always write to localStorage FIRST so local backup is instant
  try {
    const existingStr = localStorage.getItem('om_local_orders');
    const existing: Order[] = existingStr ? JSON.parse(existingStr) : [];
    localStorage.setItem('om_local_orders', JSON.stringify([order, ...existing]));
  } catch (e) {
    console.warn('LocalStorage error saving order:', e);
  }

  // 2. Try Firestore write with a 2-second timeout so it never blocks or hangs
  try {
    await withTimeout(setDoc(doc(db, 'orders', orderId), cleanData(order)), 2000);
  } catch (err) {
    console.warn('Firestore order save error or timeout, proceeding with local backup:', err);
  }

  // 3. Add Audit log in background
  addAuditLog({
    action: 'ORDER_CREATED',
    performedBy: orderData.userName || orderData.userEmail,
    details: `Order #${orderData.orderNumber} placed for ₹${orderData.finalAmount} via ${orderData.paymentMethod}`,
  }).catch((e) => console.warn('Audit log error:', e));

  return order;
}

export async function getOrders(userId?: string): Promise<Order[]> {
  const orderMap = new Map<string, Order>();

  // Read local fallback orders first
  try {
    const localStr = localStorage.getItem('om_local_orders');
    if (localStr) {
      const parsed: Order[] = JSON.parse(localStr);
      parsed.forEach((o) => {
        if (o.id) orderMap.set(o.id, o);
      });
    }
  } catch (e) {
    console.warn('Local orders load error:', e);
  }

  // Read Firestore orders with timeout
  try {
    const snap = await withTimeout(getDocs(collection(db, 'orders')), 2500);
    snap.forEach((d) => {
      const data = { ...d.data(), id: d.id } as Order;
      const localExisting = orderMap.get(data.id);
      if (!localExisting) {
        orderMap.set(data.id, data);
      } else {
        const firestoreTime = new Date(data.updatedAt || data.createdAt).getTime();
        const localTime = new Date(localExisting.updatedAt || localExisting.createdAt).getTime();
        if (firestoreTime >= localTime) {
          orderMap.set(data.id, data);
        }
      }
    });
  } catch (err) {
    console.warn('Firestore getOrders error or timeout:', err);
  }

  const items = Array.from(orderMap.values());
  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (userId) {
    return items.filter((o) => o.userId === userId || o.userId === 'guest');
  }
  return items;
}

export function subscribeToOrders(userId: string | undefined, callback: (orders: Order[]) => void): () => void {
  // First deliver initial local + static snapshot
  getOrders(userId).then(callback);

  try {
    const ordersRef = collection(db, 'orders');
    const unsubscribe = onSnapshot(
      ordersRef,
      (snapshot) => {
        const orderMap = new Map<string, Order>();

        // Load local fallback
        try {
          const localStr = localStorage.getItem('om_local_orders');
          if (localStr) {
            const parsed: Order[] = JSON.parse(localStr);
            parsed.forEach((o) => {
              if (o.id) orderMap.set(o.id, o);
            });
          }
        } catch (e) {
          /* ignore */
        }

        // Process Firestore snapshot
        snapshot.docs.forEach((d) => {
          const data = { ...d.data(), id: d.id } as Order;
          orderMap.set(data.id, data);
        });

        let items = Array.from(orderMap.values());
        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        if (userId) {
          items = items.filter((o) => o.userId === userId || o.userId === 'guest');
        }
        callback(items);
      },
      (error) => {
        console.warn('Real-time order subscription error:', error);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn('Failed to subscribe to real-time orders:', err);
    return () => {};
  }
}

export async function getOrderById(id: string): Promise<Order | null> {
  try {
    const snap = await withTimeout(getDoc(doc(db, 'orders', id)), 2000);
    if (snap.exists()) {
      return { ...snap.data(), id: snap.id } as Order;
    }
  } catch (e) {
    console.warn('getOrderById error:', e);
  }

  // Local fallback
  try {
    const localStr = localStorage.getItem('om_local_orders');
    if (localStr) {
      const parsed: Order[] = JSON.parse(localStr);
      return parsed.find((o) => o.id === id) || null;
    }
  } catch (e) {
    console.warn('Local getOrderById error:', e);
  }

  return null;
}

export async function updateOrder(id: string, updates: Partial<Order>, adminEmail?: string): Promise<void> {
  const now = new Date().toISOString();
  const updatePayload = {
    ...updates,
    updatedAt: now,
  };

  // 1. Always update local storage first so offline/local state is immediately consistent
  try {
    const localStr = localStorage.getItem('om_local_orders');
    if (localStr) {
      let orders: Order[] = JSON.parse(localStr);
      let updated = false;
      orders = orders.map((o) => {
        if (o.id === id) {
          updated = true;
          return { ...o, ...updatePayload };
        }
        return o;
      });
      if (updated) {
        localStorage.setItem('om_local_orders', JSON.stringify(orders));
      }
    }
  } catch (e) {
    console.warn('LocalStorage error updating order:', e);
  }

  // 2. Update Firestore with setDoc merge so it creates or updates safely without failing
  try {
    await withTimeout(setDoc(doc(db, 'orders', id), cleanData(updatePayload), { merge: true }), 2500);
  } catch (err) {
    console.warn('Firestore updateOrder error or timeout:', err);
  }

  // 3. Add Audit log
  if (updates.orderStatus || updates.paymentStatus) {
    addAuditLog({
      action: 'ORDER_UPDATED',
      performedBy: adminEmail || 'Admin',
      details: `Order ${id} updated: Status=${updates.orderStatus || 'N/A'}, Payment=${updates.paymentStatus || 'N/A'}`,
    }).catch((e) => console.warn('Audit log write error:', e));
  }
}

// Store Settings
export async function getStoreSettings(): Promise<StoreSettings> {
  let localSettings: StoreSettings | null = null;
  try {
    const localStr = localStorage.getItem('om_store_settings');
    if (localStr) {
      localSettings = JSON.parse(localStr);
    }
  } catch (e) {
    console.warn('Local settings load error:', e);
  }

  try {
    const snap = await withTimeout(getDoc(doc(db, 'settings', 'store_config')), 2000);
    if (snap.exists()) {
      const remote = snap.data() as StoreSettings;
      const merged = { ...DEFAULT_SETTINGS, ...localSettings, ...remote };
      try {
        localStorage.setItem('om_store_settings', JSON.stringify(merged));
      } catch (e) {
        /* ignore */
      }
      return merged;
    }
  } catch (err) {
    console.warn('Firestore getStoreSettings error or timeout:', err);
  }

  return localSettings ? { ...DEFAULT_SETTINGS, ...localSettings } : DEFAULT_SETTINGS;
}

export async function updateStoreSettings(settings: StoreSettings): Promise<void> {
  const merged = { ...DEFAULT_SETTINGS, ...settings };

  // 1. Always save to LocalStorage immediately
  try {
    localStorage.setItem('om_store_settings', JSON.stringify(merged));
  } catch (e) {
    console.warn('LocalStorage error saving settings:', e);
  }

  // 2. Save to Firestore with timeout and merge
  try {
    await withTimeout(setDoc(doc(db, 'settings', 'store_config'), cleanData(merged), { merge: true }), 2500);
  } catch (err) {
    console.warn('Firestore updateStoreSettings error or timeout:', err);
  }
}

// Coupons
const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'cp_default_devotee10',
    code: 'DEVOTEE10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscountAmount: 500,
    expiryDate: '2030-12-31T23:59:59.000Z',
    isActive: true,
    usageCount: 42,
  },
  {
    id: 'cp_default_refer250',
    code: 'REFER250',
    discountType: 'fixed',
    discountValue: 250,
    minOrderAmount: 999,
    expiryDate: '2030-12-31T23:59:59.000Z',
    isActive: true,
    usageCount: 18,
  },
  {
    id: 'cp_default_ganesh10',
    code: 'GANESH10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscountAmount: 300,
    expiryDate: '2030-12-31T23:59:59.000Z',
    isActive: true,
    usageCount: 89,
  },
];

export async function getCoupons(): Promise<Coupon[]> {
  try {
    const snap = await getDocs(collection(db, 'coupons'));
    const items: Coupon[] = [];
    snap.forEach((d) => items.push({ ...d.data(), id: d.id } as Coupon));

    const combinedMap = new Map<string, Coupon>();
    DEFAULT_COUPONS.forEach((c) => combinedMap.set(c.code.toUpperCase(), c));
    items.forEach((c) => combinedMap.set(c.code.toUpperCase(), c));
    return Array.from(combinedMap.values());
  } catch {
    return DEFAULT_COUPONS;
  }
}

export async function saveCoupon(coupon: Partial<Coupon> & { id?: string }): Promise<string> {
  const cId = coupon.id || `cp_${Date.now()}`;
  const payload: Coupon = {
    id: cId,
    code: (coupon.code || 'GANESH10').toUpperCase(),
    discountType: coupon.discountType || 'percentage',
    discountValue: coupon.discountValue !== undefined && coupon.discountValue !== null ? Number(coupon.discountValue) : 0,
    minOrderAmount: coupon.minOrderAmount !== undefined && coupon.minOrderAmount !== null && !isNaN(Number(coupon.minOrderAmount)) ? Number(coupon.minOrderAmount) : 0,
    maxDiscountAmount: coupon.maxDiscountAmount ? Number(coupon.maxDiscountAmount) : undefined,
    expiryDate: coupon.expiryDate || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    isActive: coupon.isActive !== undefined ? coupon.isActive : true,
    usageCount: coupon.usageCount || 0,
  };
  await setDoc(doc(db, 'coupons', cId), payload);
  return cId;
}

export async function deleteCoupon(id: string): Promise<void> {
  await deleteDoc(doc(db, 'coupons', id));
}

// Banners
const DEFAULT_INITIAL_BANNERS: Banner[] = [];

export async function getBanners(): Promise<Banner[]> {
  let hasLocal = false;
  let localBanners: Banner[] = [];
  try {
    const localStr = localStorage.getItem('om_store_banners');
    if (localStr !== null) {
      const parsed: Banner[] = JSON.parse(localStr);
      localBanners = (Array.isArray(parsed) ? parsed : []).filter(
        (b) => b && b.id !== 'ban_default_1' && b.imageUrl && b.imageUrl.trim() !== ''
      );
      if (localBanners.length > 0) {
        hasLocal = true;
      }
    }
  } catch (e) {
    /* ignore */
  }

  try {
    const snap = await withTimeout(getDocs(collection(db, 'banners')), 2000);
    if (!snap.empty) {
      const items: Banner[] = [];
      snap.forEach((d) => items.push({ ...d.data(), id: d.id } as Banner));
      const sorted = items
        .filter((b) => b.isActive !== false && b.id !== 'ban_default_1' && b.imageUrl && b.imageUrl.trim() !== '')
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
      try {
        localStorage.setItem('om_store_banners', JSON.stringify(sorted));
      } catch (e) {
        /* ignore */
      }
      return sorted;
    } else {
      if (hasLocal) {
        return localBanners;
      }
      try {
        localStorage.setItem('om_store_banners', JSON.stringify([]));
      } catch (e) {}
      return [];
    }
  } catch (err) {
    console.warn('Firestore getBanners error or timeout:', err);
  }

  return hasLocal ? localBanners : [];
}

export async function saveBanner(banner: Partial<Banner> & { id?: string }): Promise<string> {
  const bId = banner.id || `ban_${Date.now()}`;
  const payload: Banner = {
    id: bId,
    title: banner.title || 'Festival Offer Banner',
    imageUrl: banner.imageUrl || '',
    mobileImageUrl: banner.mobileImageUrl,
    targetUrl: banner.targetUrl || '/shop',
    displayOrder: Number(banner.displayOrder) || 1,
    showTextOverlay: banner.showTextOverlay,
    isActive: banner.isActive !== undefined ? banner.isActive : true,
  };

  try {
    const current = await getBanners();
    const existingIdx = current.findIndex((b) => b.id === bId);
    let updated: Banner[];
    if (existingIdx >= 0) {
      updated = [...current];
      updated[existingIdx] = payload;
    } else {
      updated = [...current, payload];
    }
    localStorage.setItem('om_store_banners', JSON.stringify(updated));
  } catch (e) {
    /* ignore */
  }

  try {
    await withTimeout(setDoc(doc(db, 'banners', bId), cleanData(payload)), 2500);
  } catch (err) {
    console.warn('Firestore saveBanner error or timeout:', err);
  }
  return bId;
}

export async function deleteBanner(id: string): Promise<void> {
  try {
    const current = await getBanners();
    const updated = current.filter((b) => b.id !== id);
    localStorage.setItem('om_store_banners', JSON.stringify(updated));
  } catch (e) {
    /* ignore */
  }

  try {
    await withTimeout(deleteDoc(doc(db, 'banners', id)), 2500);
  } catch (err) {
    console.warn('Error deleting banner:', err);
  }
}

// Reviews
export async function getReviews(productId?: string): Promise<Review[]> {
  const localMap = new Map<string, Review>();

  // Load from local storage first
  try {
    const localStr = localStorage.getItem('om_local_reviews');
    if (localStr) {
      const parsed: Review[] = JSON.parse(localStr);
      parsed.forEach((r) => localMap.set(r.id, r));
    }
  } catch (e) {
    /* ignore */
  }

  try {
    const snap = await withTimeout(getDocs(collection(db, 'reviews')), 2500);
    snap.forEach((d) => {
      localMap.set(d.id, { ...d.data(), id: d.id } as Review);
    });
  } catch (e) {
    console.warn('Firestore getReviews error or timeout:', e);
  }

  const items = Array.from(localMap.values());
  const sorted = items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (productId) {
    return sorted.filter((r) => r.productId === productId && (r.isApproved || r.isApproved === undefined));
  }
  return sorted;
}

export function subscribeToProductReviews(productId: string, callback: (reviews: Review[]) => void): () => void {
  // Deliver immediate local snapshot
  getReviews(productId).then(callback);

  try {
    const unsubscribe = onSnapshot(
      collection(db, 'reviews'),
      (snapshot) => {
        const localMap = new Map<string, Review>();

        try {
          const localStr = localStorage.getItem('om_local_reviews');
          if (localStr) {
            const parsed: Review[] = JSON.parse(localStr);
            parsed.forEach((r) => localMap.set(r.id, r));
          }
        } catch (e) {
          /* ignore */
        }

        snapshot.docs.forEach((d) => {
          localMap.set(d.id, { ...d.data(), id: d.id } as Review);
        });

        const items = Array.from(localMap.values());
        const sorted = items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const filtered = sorted.filter((r) => r.productId === productId && (r.isApproved || r.isApproved === undefined));
        callback(filtered);
      },
      (error) => {
        console.warn('Real-time review subscription error:', error);
      }
    );
    return unsubscribe;
  } catch (e) {
    console.warn('Failed to subscribe to reviews:', e);
    return () => {};
  }
}

export async function addReview(review: Omit<Review, 'id' | 'createdAt' | 'isApproved'>): Promise<string> {
  const rId = `rev_${Date.now()}`;
  const payload: Review = {
    ...review,
    id: rId,
    isApproved: true, // Auto-approve for seamless customer experience
    createdAt: new Date().toISOString(),
  };

  // 1. LocalStorage update
  try {
    const localStr = localStorage.getItem('om_local_reviews');
    const existing: Review[] = localStr ? JSON.parse(localStr) : [];
    localStorage.setItem('om_local_reviews', JSON.stringify([payload, ...existing]));
  } catch (e) {
    console.warn('Error saving review to local storage:', e);
  }

  // 2. Firestore update
  try {
    await withTimeout(setDoc(doc(db, 'reviews', rId), cleanData(payload)), 2500);
  } catch (err) {
    console.warn('Firestore addReview error or timeout:', err);
  }

  return rId;
}

export async function updateReviewStatus(id: string, isApproved: boolean, adminResponse?: string): Promise<void> {
  try {
    const localStr = localStorage.getItem('om_local_reviews');
    if (localStr) {
      let existing: Review[] = JSON.parse(localStr);
      existing = existing.map((r) => (r.id === id ? { ...r, isApproved, adminResponse } : r));
      localStorage.setItem('om_local_reviews', JSON.stringify(existing));
    }
  } catch (e) {
    /* ignore */
  }

  try {
    await withTimeout(updateDoc(doc(db, 'reviews', id), { isApproved, adminResponse }), 2500);
  } catch (err) {
    console.warn('Error updating review status:', err);
  }
}

export const moderateReview = updateReviewStatus;

export async function deleteReview(id: string): Promise<void> {
  try {
    const localStr = localStorage.getItem('om_local_reviews');
    if (localStr) {
      let existing: Review[] = JSON.parse(localStr);
      existing = existing.filter((r) => r.id !== id);
      localStorage.setItem('om_local_reviews', JSON.stringify(existing));
    }
  } catch (e) {
    /* ignore */
  }

  try {
    await withTimeout(deleteDoc(doc(db, 'reviews', id)), 2500);
  } catch (err) {
    console.warn('Error deleting review:', err);
  }
}

// Customers
export async function getCustomers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'profiles'));
    const items: UserProfile[] = [];
    snap.forEach((d) => items.push(d.data() as UserProfile));
    return items;
  } catch {
    return [];
  }
}

// Audit Logs
export async function addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void> {
  try {
    const lId = `log_${Date.now()}`;
    await withTimeout(setDoc(doc(db, 'audit_logs', lId), {
      ...log,
      id: lId,
      timestamp: new Date().toISOString(),
    }), 2000);
  } catch (e) {
    console.warn('Audit log write error:', e);
  }
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  try {
    const snap = await getDocs(collection(db, 'audit_logs'));
    const items: AuditLog[] = [];
    snap.forEach((d) => items.push({ id: d.id, ...d.data() } as AuditLog));
    return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch {
    return [];
  }
}

// Contact Messages
export async function sendContactMessage(msg: Omit<ContactMessage, 'id' | 'createdAt' | 'status'>): Promise<void> {
  const mId = `msg_${Date.now()}`;
  try {
    await withTimeout(setDoc(doc(db, 'contact_messages', mId), {
      ...msg,
      id: mId,
      createdAt: new Date().toISOString(),
      status: 'New',
    }), 2000);
  } catch (e) {
    console.warn('Contact message save error:', e);
  }
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  try {
    const snap = await getDocs(collection(db, 'contact_messages'));
    const items: ContactMessage[] = [];
    snap.forEach((d) => items.push({ id: d.id, ...d.data() } as ContactMessage));
    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return [];
  }
}

// User Wishlist Firestore Integration
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function getUserWishlist(userId: string): Promise<string[]> {
  if (!userId) return [];
  const path = `wishlists/${userId}`;
  try {
    const docRef = doc(db, 'wishlists', userId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      return Array.isArray(data.productIds) ? data.productIds : [];
    }
    return [];
  } catch (error) {
    console.warn(`Error reading wishlist for user ${userId}:`, error);
    return [];
  }
}

export async function saveUserWishlist(userId: string, productIds: string[]): Promise<void> {
  if (!userId) return;
  const path = `wishlists/${userId}`;
  try {
    const docRef = doc(db, 'wishlists', userId);
    await setDoc(
      docRef,
      {
        userId,
        productIds,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

