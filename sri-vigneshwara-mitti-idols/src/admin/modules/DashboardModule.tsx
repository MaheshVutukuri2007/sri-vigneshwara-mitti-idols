import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  IndianRupee,
  AlertTriangle,
  CreditCard,
  Package,
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { getOrders, getProducts, isAcceptedOrder, updateOrder } from '../../services/db';
import { Order, Product } from '../../types';

interface DashboardModuleProps {
  onNavigateModule: (mod: string) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({ onNavigateModule }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const loadData = async () => {
    const o = await getOrders();
    const p = await getProducts();
    setOrders(o);
    setProducts(p);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQuickAcceptOrder = async (orderId: string) => {
    setAcceptingId(orderId);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, orderStatus: 'Accepted', isAccepted: true, paymentStatus: 'Paid' }
          : o
      )
    );
    try {
      await updateOrder(
        orderId,
        { orderStatus: 'Accepted', isAccepted: true, paymentStatus: 'Paid' },
        'Admin'
      );
    } catch (e) {
      console.warn('Error accepting order:', e);
    } finally {
      setAcceptingId(null);
      await loadData();
    }
  };

  // KPIs - ONLY COUNT ACCEPTED ORDERS
  const todayStr = new Date().toISOString().split('T')[0];
  const acceptedOrders = orders.filter(isAcceptedOrder);

  const todayAcceptedOrders = acceptedOrders.filter((o) => o.createdAt.startsWith(todayStr));
  const todayRevenue = todayAcceptedOrders.reduce((sum, o) => sum + o.finalAmount, 0);

  const totalRevenue = acceptedOrders.reduce((sum, o) => sum + o.finalAmount, 0);
  const pendingAcceptanceCount = orders.filter(
    (o) => !isAcceptedOrder(o) && o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Rejected'
  ).length;

  const lowStockProducts = products.filter((p) => p.stock <= 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">Store Dashboard</h1>
          <p className="text-xs text-stone-500 mt-1">
            Real-time performance metrics (Revenue counts accepted orders only)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateModule('settings')}
            className="px-4 py-2.5 bg-amber-900 hover:bg-amber-950 text-amber-100 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-colors border border-amber-800"
          >
            <CreditCard className="w-4 h-4 text-amber-400" />
            <span>Update My Payment Details & QR</span>
          </button>
          <button
            onClick={() => onNavigateModule('products')}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Idol Product</span>
          </button>
        </div>
      </div>

      {/* Quick Setup Card for Payment Details */}
      <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-stone-900 text-white p-6 rounded-3xl shadow-lg border border-amber-700/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border border-amber-500/30">
            <CreditCard className="w-3.5 h-3.5 text-amber-400" /> Store Payment Setup Guide
          </div>
          <h2 className="text-xl font-serif font-bold text-amber-100">
            Where do I add my UPI ID, Payment QR Scanner Code & Contact Number?
          </h2>
          <p className="text-xs text-amber-200/80 leading-relaxed">
            You can set up and customize your merchant payment details directly in the Admin Portal under <strong className="text-white">Store & Payment Settings</strong>. You can configure:
            <br />• <strong>Merchant UPI VPA ID</strong> (e.g., <code className="bg-black/30 px-1 rounded text-amber-300">mahesh.vutukuri2647@upi</code>)
            <br />• <strong>Custom QR Code Image</strong> (Upload your Google Pay / PhonePe / Paytm scanner image from your phone)
            <br />• <strong>GPay, PhonePe, Paytm Numbers</strong> & WhatsApp Business Contact Number
            <br />• <strong>Direct Bank Account Transfer Details</strong> (Account number, IFSC, Bank Name)
          </p>
        </div>
        <button
          onClick={() => onNavigateModule('settings')}
          className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs rounded-2xl shadow-md hover:shadow-xl transition-all whitespace-nowrap flex items-center gap-2 self-start md:self-center"
        >
          <span>Open Payment Settings Now</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-bold uppercase tracking-wider">Accepted Revenue</span>
            <IndianRupee className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-stone-900">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] text-stone-500 block">Total revenue from accepted orders</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-bold uppercase tracking-wider">Accepted Orders</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-stone-900">{acceptedOrders.length}</p>
          <span className="text-[11px] text-stone-500 block">Total accepted customer orders</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Acceptance</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-amber-900">{pendingAcceptanceCount}</p>
          <button
            onClick={() => onNavigateModule('orders')}
            className="text-[11px] text-amber-700 font-bold hover:underline flex items-center gap-1"
          >
            <span>Review & Accept</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Active Idols</span>
            <Package className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-stone-900">{products.length}</p>
          <button
            onClick={() => onNavigateModule('products')}
            className="text-[11px] text-amber-700 font-bold hover:underline flex items-center gap-1"
          >
            <span>Manage Catalog</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Warnings & Action Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Alert List */}
        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-amber-100 pb-3">
            <h3 className="font-serif font-bold text-amber-950 text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-700" /> Low Stock Warning
            </h3>
            <button
              onClick={() => onNavigateModule('inventory')}
              className="text-xs font-bold text-amber-800 hover:underline"
            >
              View Inventory
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-amber-800 italic">All products are adequately stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-3 bg-red-50/60 rounded-xl border border-red-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-amber-950 block">{p.name}</span>
                    <span className="text-[10px] text-amber-800">SKU: {p.sku}</span>
                  </div>
                  <span className="px-2.5 py-1 bg-red-600 text-white rounded-full font-bold">
                    Stock: {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders Overview */}
        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-amber-100 pb-3">
            <h3 className="font-serif font-bold text-amber-950 text-base flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-800" /> Recent Customer Orders
            </h3>
            <button
              onClick={() => onNavigateModule('orders')}
              className="text-xs font-bold text-amber-800 hover:underline"
            >
              View All ({orders.length})
            </button>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-amber-800 italic">No orders recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 5).map((o) => {
                const accepted = isAcceptedOrder(o);
                return (
                  <div
                    key={o.id}
                    className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-amber-950 block">#{o.orderNumber}</span>
                      <span className="text-[10px] text-amber-800">
                        {o.userName} • ₹{o.finalAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          accepted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {accepted ? 'Accepted' : o.orderStatus}
                      </span>
                      {!accepted && (
                        <button
                          disabled={acceptingId === o.id}
                          onClick={() => handleQuickAcceptOrder(o.id)}
                          className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 shadow-xs"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{acceptingId === o.id ? '...' : 'Accept'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
