import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, DollarSign, Package, CheckCircle2 } from 'lucide-react';
import { getOrders, getProducts, isAcceptedOrder } from '../../services/db';
import { Order, Product } from '../../types';

export const AnalyticsModule: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getOrders().then(setOrders);
    getProducts().then(setProducts);
  }, []);

  const acceptedOrders = orders.filter(isAcceptedOrder);
  const totalSales = acceptedOrders.reduce((sum, o) => sum + o.finalAmount, 0);
  const upiOrders = acceptedOrders.filter((o) => o.paymentMethod === 'UPI_QR');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-amber-950">Analytics & Sales Reports</h1>
        <p className="text-xs text-amber-800">Financial reports calculated strictly from Accepted Orders</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-amber-200 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase text-amber-800">Accepted Total Sales</span>
          <p className="text-2xl font-extrabold text-amber-950">₹{totalSales.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-amber-200 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase text-amber-800">Total Accepted Orders</span>
          <p className="text-2xl font-extrabold text-amber-950">{acceptedOrders.length} Orders</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-amber-200 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase text-amber-800">Total Active Catalog</span>
          <p className="text-2xl font-extrabold text-amber-950">{products.length} Products</p>
        </div>
      </div>
    </div>
  );
};
