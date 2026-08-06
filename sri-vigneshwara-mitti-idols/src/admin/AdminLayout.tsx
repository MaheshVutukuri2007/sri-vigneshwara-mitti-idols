import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  CreditCard,
  Users,
  Tag,
  Image as ImageIcon,
  Star,
  Settings,
  BarChart3,
  FileText,
  LogOut,
  ArrowLeft,
  Menu,
  X,
  ShieldCheck,
  AlertTriangle,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';

interface AdminLayoutProps {
  currentModule: string;
  onSelectModule: (mod: string) => void;
  onNavigateHome: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentModule,
  onSelectModule,
  onNavigateHome,
  children,
}) => {
  const { logout, currentUser, isAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const MASTER_EMAIL = 'mahesh.vutukuri2647@gmail.com';
  const isMasterUser =
    currentUser?.email?.toLowerCase() === MASTER_EMAIL.toLowerCase() || isAdmin;

  const modules = [
    { id: 'dashboard', name: 'Dashboard Overview', icon: LayoutDashboard, category: 'Core' },
    { id: 'products', name: 'Products & Inventory', icon: Package, category: 'Catalog' },
    { id: 'categories', name: 'Categories', icon: Layers, category: 'Catalog' },
    { id: 'orders', name: 'Orders Management', icon: ShoppingBag, category: 'Sales' },
    { id: 'payments', name: 'Payment Verifications', icon: CreditCard, category: 'Sales' },
    { id: 'customers', name: 'Customers Directory', icon: Users, category: 'Sales' },
    { id: 'inventory', name: 'Stock Adjustments', icon: AlertTriangle, category: 'Stock' },
    { id: 'coupons', name: 'Coupons & Discounts', icon: Tag, category: 'Marketing' },
    { id: 'banners', name: 'Store Banners', icon: ImageIcon, category: 'Marketing' },
    { id: 'reviews', name: 'Customer Reviews', icon: Star, category: 'Marketing' },
    { id: 'settings', name: 'Store & Payment Settings', icon: Settings, category: 'System' },
    { id: 'analytics', name: 'Analytics Reports', icon: BarChart3, category: 'System' },
    { id: 'logs', name: 'Audit & System Logs', icon: FileText, category: 'System' },
  ];

  // Access check
  if (!isMasterUser) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-stone-900 border border-red-900/50 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-950 text-red-400 border border-red-800/80 flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-serif font-bold text-red-200">Access Restricted</h1>
            <p className="text-xs text-stone-400 leading-relaxed">
              Only master administrator <strong className="text-amber-400">{MASTER_EMAIL}</strong> is authorized to access the Admin Control Portal.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-3">
            <button
              onClick={onNavigateHome}
              className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-3 rounded-xl text-xs transition-colors"
            >
              Return to Public Storefront
            </button>
            <button
              onClick={logout}
              className="w-full bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold py-3 rounded-xl text-xs transition-colors"
            >
              Sign Out Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col font-sans">
      {/* Top Admin Header Bar */}
      <header className="bg-stone-900 text-stone-100 px-4 sm:px-6 py-3 flex items-center justify-between shadow-lg border-b border-stone-800 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 text-stone-300 hover:bg-stone-800 rounded-xl transition-colors"
            aria-label="Toggle Sidebar"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={onNavigateHome}
          >
            <Logo size="sm" variant="icon" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-amber-100 text-base leading-tight">
                  Sri Vigneshwara Admin Center
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <ShieldCheck className="w-3 h-3 text-amber-400" /> Master Portal
                </span>
              </div>
              <span className="text-[10px] text-stone-400 block leading-tight font-mono">
                {MASTER_EMAIL}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-xs">
          <button
            onClick={onNavigateHome}
            className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl font-bold flex items-center gap-1.5 transition-colors border border-stone-700/60"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Storefront</span>
          </button>
          <button
            onClick={logout}
            className="px-3.5 py-2 bg-red-950/80 hover:bg-red-900 border border-red-800/80 text-red-200 rounded-xl font-bold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Dark Sidebar Navigation */}
        <aside
          className={`${
            sidebarOpen ? 'fixed inset-y-0 left-0 z-40 w-64 pt-16' : 'hidden lg:block w-64'
          } bg-stone-950 text-stone-200 p-4 space-y-4 shrink-0 overflow-y-auto border-r border-stone-800 shadow-xl transition-all`}
        >
          <div className="px-2 py-1 flex items-center justify-between border-b border-stone-800/80 pb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 font-mono">
              Admin Navigation
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>

          <nav className="space-y-1">
            {modules.map((m) => {
              const Icon = m.icon;
              const isActive = currentModule === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    onSelectModule(m.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-all ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-300 font-bold border-l-4 border-amber-500 shadow-xs'
                      : 'text-stone-400 hover:bg-stone-900 hover:text-stone-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-stone-500'}`} />
                    <span>{m.name}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Backdrop for mobile drawer */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs z-30 lg:hidden"
          ></div>
        )}

        {/* Main Admin Module Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};
