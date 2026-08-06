import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CompareProvider } from './context/CompareContext';
import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { CompareBar } from './components/CompareBar';
import { CompareModal } from './components/CompareModal';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProfilePage } from './pages/ProfilePage';
import { WishlistPage } from './pages/WishlistPage';
import {
  AboutPage,
  ContactPage,
  ShippingPolicyPage,
  RefundPolicyPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/StaticPages';
import { FAQPage } from './pages/FAQPage';

import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminLayout } from './admin/AdminLayout';
import { DashboardModule } from './admin/modules/DashboardModule';
import { ProductsModule } from './admin/modules/ProductsModule';
import { CategoriesModule } from './admin/modules/CategoriesModule';
import { OrdersModule } from './admin/modules/OrdersModule';
import { PaymentsModule } from './admin/modules/PaymentsModule';
import { CustomersModule } from './admin/modules/CustomersModule';
import { CouponsModule } from './admin/modules/CouponsModule';
import { BannersModule } from './admin/modules/BannersModule';
import { InventoryModule } from './admin/modules/InventoryModule';
import { ReviewsModule } from './admin/modules/ReviewsModule';
import { SettingsModule } from './admin/modules/SettingsModule';
import { AnalyticsModule } from './admin/modules/AnalyticsModule';
import { LogsModule } from './admin/modules/LogsModule';

import { seedStoreIfEmpty } from './services/db';
import { OrderNotificationWatcher } from './components/OrderNotificationWatcher';

const MainAppContent: React.FC = () => {
  const { currentUser, userProfile, isAdmin } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [shopSearchQuery, setShopSearchQuery] = useState('');
  const [shopCategory, setShopCategory] = useState('');
  const [adminModule, setAdminModule] = useState<string>('dashboard');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingTabAfterAuth, setPendingTabAfterAuth] = useState<string | null>(null);
  const [activeRefCode, setActiveRefCode] = useState<string | null>(null);

  // Check initial URL path and referral code on mount
  useEffect(() => {
    seedStoreIfEmpty();

    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get('ref');
    if (refParam) {
      localStorage.setItem('om_referral_code', refParam);
      setActiveRefCode(refParam);
    } else {
      const stored = localStorage.getItem('om_referral_code');
      if (stored) setActiveRefCode(stored);
    }

    const path = window.location.pathname;
    if (path === '/admin/dashboard' || path === '/admin') {
      setCurrentTab('admin-dashboard');
    } else if (path === '/admin/login') {
      setCurrentTab('admin-login');
    }
  }, []);

  const handleNavigate = (tab: string, param?: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (tab === 'checkout' && !currentUser) {
      setPendingTabAfterAuth('checkout');
      setAuthModalOpen(true);
      return;
    }

    if ((tab === 'orders' || tab === 'profile') && !currentUser) {
      setPendingTabAfterAuth(tab);
      setAuthModalOpen(true);
      return;
    }

    if (tab === 'product-detail' && param) {
      setSelectedProductId(param);
    } else if (tab === 'admin-dashboard' && param) {
      setAdminModule(param);
    } else if (tab === 'shop') {
      if (param) {
        if (param.startsWith('q=')) {
          setShopSearchQuery(decodeURIComponent(param.replace('q=', '')));
          setShopCategory('');
        } else if (param.startsWith('category=')) {
          setShopCategory(decodeURIComponent(param.replace('category=', '')));
          setShopSearchQuery('');
        } else {
          setShopSearchQuery(param);
          setShopCategory('');
        }
      } else {
        setShopSearchQuery('');
        setShopCategory('');
      }
    }
    setCurrentTab(tab);
  };

  // If in Admin Dashboard mode
  if (currentTab === 'admin-dashboard') {
    if (!isAdmin) {
      return (
        <AdminLoginPage
          onLoginSuccess={() => setCurrentTab('admin-dashboard')}
          onNavigateHome={() => handleNavigate('home')}
        />
      );
    }

    let moduleView: React.ReactNode = null;
    switch (adminModule) {
      case 'dashboard':
        moduleView = <DashboardModule onNavigateModule={setAdminModule} />;
        break;
      case 'products':
        moduleView = <ProductsModule />;
        break;
      case 'categories':
        moduleView = <CategoriesModule />;
        break;
      case 'orders':
        moduleView = <OrdersModule />;
        break;
      case 'payments':
        moduleView = <PaymentsModule />;
        break;
      case 'customers':
        moduleView = <CustomersModule />;
        break;
      case 'coupons':
        moduleView = <CouponsModule />;
        break;
      case 'banners':
        moduleView = <BannersModule />;
        break;
      case 'inventory':
        moduleView = <InventoryModule />;
        break;
      case 'reviews':
        moduleView = <ReviewsModule />;
        break;
      case 'settings':
        moduleView = <SettingsModule />;
        break;
      case 'analytics':
        moduleView = <AnalyticsModule />;
        break;
      case 'logs':
        moduleView = <LogsModule />;
        break;
      default:
        moduleView = <DashboardModule onNavigateModule={setAdminModule} />;
    }

    return (
      <AdminLayout
        currentModule={adminModule}
        onSelectModule={setAdminModule}
        onNavigateHome={() => handleNavigate('home')}
      >
        {moduleView}
      </AdminLayout>
    );
  }

  // If in Admin Login mode
  if (currentTab === 'admin-login') {
    return (
      <AdminLoginPage
        onLoginSuccess={() => setCurrentTab('admin-dashboard')}
        onNavigateHome={() => handleNavigate('home')}
      />
    );
  }

  // Customer Store Front Views
  let mainView: React.ReactNode = null;
  switch (currentTab) {
    case 'home':
      mainView = (
        <HomePage
          onNavigate={handleNavigate}
          onSelectProduct={(p) => handleNavigate('product-detail', p.id)}
        />
      );
      break;
    case 'shop':
      mainView = (
        <ShopPage
          initialSearchQuery={shopSearchQuery}
          initialCategory={shopCategory}
          onNavigate={handleNavigate}
          onSelectProduct={(p) => handleNavigate('product-detail', p.id)}
        />
      );
      break;
    case 'product-detail':
      mainView = selectedProductId ? (
        <ProductDetailPage productId={selectedProductId} onNavigate={handleNavigate} />
      ) : (
        <ShopPage
          onNavigate={handleNavigate}
          onSelectProduct={(p) => handleNavigate('product-detail', p.id)}
        />
      );
      break;
    case 'cart':
      mainView = <CartPage onNavigate={handleNavigate} />;
      break;
    case 'checkout':
      mainView = <CheckoutPage onNavigate={handleNavigate} onOpenAuth={() => setAuthModalOpen(true)} />;
      break;
    case 'orders':
      mainView = <OrdersPage onNavigate={handleNavigate} onOpenAuth={() => setAuthModalOpen(true)} />;
      break;
    case 'profile':
      mainView = <ProfilePage onNavigate={handleNavigate} onOpenAuth={() => setAuthModalOpen(true)} />;
      break;
    case 'wishlist':
      mainView = <WishlistPage onNavigate={handleNavigate} onOpenAuth={() => setAuthModalOpen(true)} />;
      break;
    case 'about':
      mainView = <AboutPage />;
      break;
    case 'faq':
      mainView = <FAQPage onNavigate={handleNavigate} />;
      break;
    case 'contact':
      mainView = <ContactPage />;
      break;
    case 'shipping-policy':
      mainView = <ShippingPolicyPage />;
      break;
    case 'refund-policy':
      mainView = <RefundPolicyPage />;
      break;
    case 'privacy-policy':
      mainView = <PrivacyPolicyPage />;
      break;
    case 'terms':
      mainView = <TermsPage />;
      break;
    default:
      mainView = <HomePage onNavigate={handleNavigate} />;
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans text-stone-900 antialiased selection:bg-amber-200 selection:text-amber-950">
      {activeRefCode && (
        <div className="bg-gradient-to-r from-amber-950 via-amber-900 to-orange-950 text-amber-100 text-xs py-2 px-4 flex items-center justify-between border-b border-amber-500/30 sticky top-0 z-50 backdrop-blur-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-2 justify-center flex-1 text-center font-medium">
            <span className="font-bold text-amber-300">🎁 Special Devotee Referral Discount Active!</span> You were invited with code <strong className="font-mono text-amber-200 underline">{activeRefCode}</strong>. Use coupon <strong className="bg-amber-800/80 px-2 py-0.5 rounded text-amber-200 font-mono font-bold">DEVOTEE10</strong> or <strong className="bg-amber-800/80 px-2 py-0.5 rounded text-amber-200 font-mono font-bold">{activeRefCode}</strong> at checkout for 10% OFF!
          </div>
          <button
            onClick={() => setActiveRefCode(null)}
            className="text-amber-300 hover:text-white p-1 ml-2 font-bold text-xs"
            title="Dismiss Banner"
          >
            ✕
          </button>
        </div>
      )}
      <Navbar onNavigate={handleNavigate} onOpenAuth={() => setAuthModalOpen(true)} />
      <main className="flex-1">{mainView}</main>
      <Footer onNavigate={handleNavigate} />

      {/* Floating WhatsApp Quick Call/Chat Widget */}
      <a
        href="https://wa.me/919390538027?text=Hello%20Sri%20Vigneshwara%20Mitti%20Idols!%20I%20would%20like%20to%20inquire%20about%20Ganesh%20Idols."
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-full shadow-2xl flex items-center gap-2 font-bold text-xs transition-all hover:scale-105 active:scale-95 border-2 border-white/80"
        title="Chat on WhatsApp +91 9390538027"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-ping"></span>
        <span>WhatsApp: 9390538027</span>
      </a>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          if (pendingTabAfterAuth) {
            setCurrentTab(pendingTabAfterAuth);
            setPendingTabAfterAuth(null);
          }
        }}
      />
      <CompareBar />
      <CompareModal onBuyNow={(p) => handleNavigate('checkout')} />
      <OrderNotificationWatcher onNavigateToOrders={() => handleNavigate('orders')} />
    </div>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <CompareProvider>
            <MainAppContent />
          </CompareProvider>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
