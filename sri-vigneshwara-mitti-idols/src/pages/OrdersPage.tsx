import React, { useEffect, useState } from 'react';
import { ShoppingBag, Clock, CheckCircle2, Truck, AlertCircle, FileText, ChevronRight, Upload, Radio, MapPin, Compass, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Order, StoreSettings } from '../types';
import { getOrders, updateOrder, getStoreSettings, subscribeToOrders } from '../services/db';
import { UpiQrModal } from '../components/UpiQrModal';
import { OrderLifecycleTracker } from '../components/OrderLifecycleTracker';
import { OrderTrackingModal } from '../components/OrderTrackingModal';
import { requestNotificationPermission, getNotificationPermissionStatus } from '../utils/notifications';

interface OrdersPageProps {
  onNavigate: (tab: string, param?: string) => void;
  onOpenAuth: () => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ onNavigate, onOpenAuth }) => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [upiOrderToUpdate, setUpiOrderToUpdate] = useState<Order | null>(null);
  const [trackingModalData, setTrackingModalData] = useState<{ order: Order; itemIndex: number } | null>(null);
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>('default');

  useEffect(() => {
    setPushPermission(getNotificationPermissionStatus());
  }, []);

  const handleRequestPush = async () => {
    const status = await requestNotificationPermission();
    setPushPermission(status);
  };

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    setLoading(true);
    getStoreSettings().then(setSettings);

    const unsubscribe = subscribeToOrders(currentUser.uid, (updatedOrders) => {
      setOrders(updatedOrders);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, [currentUser]);

  const handleUpdatePaymentProof = async (transactionId: string, screenshotUrl: string) => {
    if (!upiOrderToUpdate) return;
    const orderId = upiOrderToUpdate.id;
    setUpiOrderToUpdate(null);

    const updatedDetails = {
      status: 'Pending' as const,
      transactionId: transactionId || `UPI-${Date.now().toString().slice(-8)}`,
      screenshotUrl: screenshotUrl || '',
      uploadedAt: new Date().toISOString(),
    };

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: 'Pending Verification',
              paymentDetails: updatedDetails,
            }
          : o
      )
    );

    try {
      await updateOrder(
        orderId,
        {
          paymentStatus: 'Pending Verification',
          paymentDetails: updatedDetails,
        },
        currentUser?.email || 'User'
      );
    } catch (err) {
      console.warn('Error re-submitting payment proof:', err);
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-amber-950">Please Sign In</h2>
        <p className="text-xs text-amber-800">You need to sign in to view your past orders and status updates.</p>
        <button
          onClick={onOpenAuth}
          className="px-6 py-2.5 bg-amber-800 text-white font-bold rounded-xl text-xs"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-xs text-amber-800">
        Loading your order history...
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto text-2xl font-bold">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-amber-950">No Orders Placed Yet</h2>
        <p className="text-xs text-amber-800">Explore our divine collection of eco-friendly Ganesh idols.</p>
        <button
          onClick={() => onNavigate('shop')}
          className="px-6 py-2.5 bg-amber-800 text-white font-bold rounded-xl text-xs"
        >
          Explore Our Products
        </button>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Accepted':
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Shipped':
      case 'Out for Delivery':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Payment Verified':
      case 'Processing':
      case 'Packed':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-amber-50/80 p-4 rounded-2xl border border-amber-200/90 shadow-2xs">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">My Orders & Tracking</h1>
          <p className="text-xs text-amber-800 mt-1">Track live status and payment verification for your Ganesh idols</p>
        </div>

        {/* Browser Push Notification Controller */}
        <div className="shrink-0">
          {pushPermission === 'granted' ? (
            <div className="flex items-center gap-2 bg-emerald-100 text-emerald-900 border border-emerald-300 px-3 py-2 rounded-xl text-xs font-bold shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <Bell className="w-4 h-4 text-emerald-700" />
              <span>Live Browser Push Active</span>
            </div>
          ) : (
            <button
              onClick={handleRequestPush}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-800 to-orange-700 hover:from-amber-900 hover:to-orange-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Bell className="w-4 h-4 text-amber-300 animate-bounce-short" />
              <span>Enable Order Push Alerts</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl border border-amber-200/80 p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-100 pb-3">
              <div>
                <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider block">
                  Order Date: {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
                <h3 className="font-serif font-bold text-amber-950 text-base">Order #{order.orderNumber}</h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(order.orderStatus)}`}>
                  {order.orderStatus}
                </span>
                <span className="text-xs font-extrabold text-amber-950 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  ₹{order.finalAmount.toLocaleString('en-IN')}
                </span>

                {/* Primary Order-Level Track Order Button */}
                <button
                  onClick={() => setTrackingModalData({ order, itemIndex: 0 })}
                  className="px-3.5 py-1.5 bg-gradient-to-r from-amber-800 to-orange-700 hover:from-amber-900 hover:to-orange-800 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ml-auto sm:ml-2"
                >
                  <Truck className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                  <span>Track Order</span>
                </button>
              </div>
            </div>

            {/* Real-time Order Lifecycle Stepper & Live Status */}
            <OrderLifecycleTracker
              orderStatus={order.orderStatus}
              trackingNumber={order.trackingNumber}
              carrier={order.carrier}
              updatedAt={order.updatedAt}
              whatsappNumber={settings?.whatsappBusinessNumber || '919390538027'}
            />

            {/* Items Summary with Individual Track Order Buttons */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-amber-950 block">Ordered Idol Items:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 bg-amber-50/60 p-2.5 rounded-xl border border-amber-100/90 hover:border-amber-300/80 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-12 h-12 object-cover rounded-lg bg-amber-100 shrink-0 border border-amber-200/60"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-amber-950 text-xs truncate">{item.productName}</p>
                        <p className="text-[10px] text-amber-800">
                          Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {/* Individual Item Track Button */}
                    <button
                      onClick={() => setTrackingModalData({ order, itemIndex: i })}
                      className="px-2.5 py-1 bg-white hover:bg-amber-100/80 text-amber-900 border border-amber-300 text-[11px] font-bold rounded-lg shrink-0 flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                      title="Track this item step-by-step"
                    >
                      <MapPin className="w-3 h-3 text-orange-600" />
                      <span>Track Item</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address & Tracking info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-amber-900 border-t border-amber-100">
              <div>
                <span className="font-bold text-amber-950 block mb-0.5">Shipping Address:</span>
                <p>{order.shippingAddress.fullName}, {order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
              </div>

              {order.trackingNumber && (
                <div className="bg-amber-100/60 p-3 rounded-xl border border-amber-200">
                  <span className="font-bold text-amber-950 block">Dispatch & Tracking:</span>
                  <p>Carrier: {order.carrier || 'Express Courier'}</p>
                  <p className="font-mono font-bold text-amber-900">Tracking Code: {order.trackingNumber}</p>
                </div>
              )}
            </div>

            {/* Payment proof verification notice & re-upload action */}
            {order.paymentMethod === 'UPI_QR' && (
              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/80 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-amber-950">Payment Status: </span>
                  <span className="font-semibold text-amber-900">{order.paymentStatus}</span>
                  {order.paymentDetails?.transactionId && (
                    <span className="ml-2 font-mono text-amber-800">(UTR: {order.paymentDetails.transactionId})</span>
                  )}
                </div>
                {(order.paymentStatus === 'Pending Verification' || order.paymentStatus === 'Rejected' || order.paymentStatus === 'Unpaid' || !order.paymentDetails?.transactionId) && (
                  <button
                    onClick={() => setUpiOrderToUpdate(order)}
                    className="px-3 py-1.5 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{order.paymentDetails?.transactionId ? 'Update Payment Proof' : 'Upload Payment Screenshot / UTR'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {upiOrderToUpdate && (
        <UpiQrModal
          amount={upiOrderToUpdate.finalAmount}
          orderNumber={upiOrderToUpdate.orderNumber}
          upiVpa={settings?.upiVpa}
          upiName={settings?.upiName}
          qrImageUrl={settings?.qrImageUrl}
          onClose={() => setUpiOrderToUpdate(null)}
          onSubmitProof={handleUpdatePaymentProof}
        />
      )}

      {trackingModalData && (
        <OrderTrackingModal
          order={trackingModalData.order}
          selectedItemIndex={trackingModalData.itemIndex}
          onClose={() => setTrackingModalData(null)}
          whatsappNumber={settings?.whatsappBusinessNumber || '919390538027'}
        />
      )}
    </div>
  );
};
