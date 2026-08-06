import React, { useEffect, useState } from 'react';
import { ShoppingBag, Search, Eye, CheckCircle2, Truck, X, Printer, ShieldCheck, XCircle, MapPin, Navigation, ExternalLink } from 'lucide-react';
import { Order, OrderStatus, PaymentStatus, Address } from '../../types';
import { getOrders, updateOrder, isAcceptedOrder } from '../../services/db';
import { useAuth } from '../../context/AuthContext';

export const OrdersModule: React.FC = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Status Update state
  const [newOrderStatus, setNewOrderStatus] = useState<OrderStatus>('Pending');
  const [newPaymentStatus, setNewPaymentStatus] = useState<PaymentStatus>('Unpaid');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');

  const getGoogleMapsNavUrl = (addr: Address) => {
    if (addr.latitude && addr.longitude) {
      return `https://www.google.com/maps/dir/?api=1&destination=${addr.latitude},${addr.longitude}`;
    }
    if (addr.googleMapsUrl) return addr.googleMapsUrl;
    const query = `${addr.street}, ${addr.landmark || ''}, ${addr.city}, ${addr.pincode}, Andhra Pradesh`;
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
  };

  const loadOrders = async () => {
    const res = await getOrders();
    setOrders(res);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openOrderDetail = (o: Order) => {
    setSelectedOrder(o);
    setNewOrderStatus(o.orderStatus);
    setNewPaymentStatus(o.paymentStatus);
    setTrackingNumber(o.trackingNumber || '');
    setCarrier(o.carrier || 'Blue Dart Express');
  };

  const handleQuickAccept = async (orderId: string) => {
    setUpdatingId(orderId);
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
        {
          orderStatus: 'Accepted',
          isAccepted: true,
          paymentStatus: 'Paid',
        },
        currentUser?.email || 'Admin'
      );
    } catch (err) {
      console.warn('Error accepting order:', err);
    } finally {
      setUpdatingId(null);
      await loadOrders();
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;
    const orderId = selectedOrder.id;

    const isAcc =
      newOrderStatus === 'Accepted' ||
      ['Payment Verified', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'].includes(newOrderStatus) ||
      newPaymentStatus === 'Paid';

    const updatedPaymentDetails = selectedOrder.paymentDetails
      ? {
          ...selectedOrder.paymentDetails,
          status: newPaymentStatus === 'Paid' ? ('Verified' as const) : newPaymentStatus === 'Rejected' ? ('Rejected' as const) : selectedOrder.paymentDetails.status,
          verifiedAt: new Date().toISOString(),
          verifiedBy: currentUser?.email || 'Admin',
        }
      : newPaymentStatus === 'Paid'
      ? {
          status: 'Verified' as const,
          transactionId: `ADMIN-${Date.now().toString().slice(-6)}`,
          screenshotUrl: '',
          uploadedAt: new Date().toISOString(),
          verifiedAt: new Date().toISOString(),
          verifiedBy: currentUser?.email || 'Admin',
        }
      : undefined;

    // Optimistically update local state
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: newOrderStatus,
              paymentStatus: newPaymentStatus,
              isAccepted: isAcc,
              trackingNumber: trackingNumber.trim() || undefined,
              carrier: carrier.trim() || undefined,
              paymentDetails: updatedPaymentDetails || o.paymentDetails,
            }
          : o
      )
    );

    try {
      await updateOrder(
        orderId,
        {
          orderStatus: newOrderStatus,
          paymentStatus: newPaymentStatus,
          isAccepted: isAcc,
          trackingNumber: trackingNumber.trim() || undefined,
          carrier: carrier.trim() || undefined,
          ...(updatedPaymentDetails ? { paymentDetails: updatedPaymentDetails } : {}),
        },
        currentUser?.email || 'Admin'
      );
    } catch (err) {
      console.warn('Error updating order:', err);
    } finally {
      setSelectedOrder(null);
      await loadOrders();
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== 'All' && o.orderStatus !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.userName.toLowerCase().includes(q) ||
        o.userEmail.toLowerCase().includes(q) ||
        (o.paymentDetails?.transactionId && o.paymentDetails.transactionId.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-amber-950">Orders Management</h1>
          <p className="text-xs text-amber-800">Review customer orders, verify payment screenshots & assign tracking</p>
        </div>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-amber-200 rounded-xl px-3 py-2 text-xs font-bold text-amber-950"
          >
            <option value="All">All Statuses</option>
            <option value="Accepted">Accepted</option>
            <option value="Pending">Pending</option>
            <option value="Payment Pending">Payment Pending</option>
            <option value="Payment Verified">Payment Verified</option>
            <option value="Processing">Processing</option>
            <option value="Packed">Packed</option>
            <option value="Shipped">Shipped</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="relative max-w-md">
        <input
          type="text"
          placeholder="Search by order #, customer name, email or UTR..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-amber-200 rounded-xl py-2 pl-3 pr-8 text-xs"
        />
        <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-amber-700" />
      </div>

      <div className="bg-white rounded-2xl border border-amber-200/80 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-amber-100/60 border-b border-amber-200 text-amber-950 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Method</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Order Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {filteredOrders.map((o) => (
              <tr key={o.id} className="hover:bg-amber-50/50 transition-colors">
                <td className="p-3 font-mono font-bold text-amber-950">#{o.orderNumber}</td>
                <td className="p-3">
                  <span className="font-bold text-amber-950 block">{o.userName}</span>
                  <span className="text-[10px] text-amber-800">{o.userPhone}</span>
                </td>
                <td className="p-3 font-semibold">{o.paymentMethod}</td>
                <td className="p-3 font-bold text-amber-950">₹{o.finalAmount.toLocaleString('en-IN')}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-950">
                    {o.paymentStatus}
                  </span>
                </td>
                <td className="p-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      isAcceptedOrder(o)
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-800 text-amber-50'
                    }`}
                  >
                    {isAcceptedOrder(o) ? 'Accepted' : o.orderStatus}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <a
                      href={getGoogleMapsNavUrl(o.shippingAddress)}
                      target="_blank"
                      rel="noreferrer"
                      title="Open Google Maps Navigation for Delivery"
                      className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg text-[11px] flex items-center gap-1 border border-blue-200 transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5 text-blue-600" />
                      <span className="hidden sm:inline">Navigate</span>
                    </a>
                    {!isAcceptedOrder(o) && (
                      <button
                        disabled={updatingId === o.id}
                        onClick={() => handleQuickAccept(o.id)}
                        className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 shadow-xs cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{updatingId === o.id ? '...' : 'Accept'}</span>
                      </button>
                    )}
                    <button
                      onClick={() => openOrderDetail(o)}
                      className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-800" /> Manage
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Drawer/Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-amber-200 relative my-8 space-y-6">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-2 text-amber-900"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-bold text-amber-800 uppercase tracking-widest">
                Order #{selectedOrder.orderNumber}
              </span>
              <h2 className="text-xl font-serif font-bold text-amber-950">
                Customer: {selectedOrder.userName} ({selectedOrder.userPhone})
              </h2>
            </div>

            {/* Address & Customer Details */}
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs space-y-2">
              <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                <strong className="text-amber-950 font-serif text-sm">
                  📍 Customer Delivery Address & Live Location
                </strong>
                <a
                  href={getGoogleMapsNavUrl(selectedOrder.shippingAddress)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Navigate in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                <p><span className="text-amber-800 font-bold">Full Name:</span> {selectedOrder.shippingAddress.fullName || selectedOrder.userName}</p>
                <p><span className="text-amber-800 font-bold">Primary Phone:</span> <a href={`tel:${selectedOrder.shippingAddress.phone || selectedOrder.userPhone}`} className="font-mono font-bold text-amber-950 underline">{selectedOrder.shippingAddress.phone || selectedOrder.userPhone}</a></p>
                {selectedOrder.shippingAddress.alternatePhone && (
                  <p><span className="text-amber-800 font-bold">Alt / WhatsApp:</span> <a href={`https://wa.me/91${selectedOrder.shippingAddress.alternatePhone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="font-mono text-emerald-800 font-bold underline">{selectedOrder.shippingAddress.alternatePhone}</a></p>
                )}
                {selectedOrder.shippingAddress.email && (
                  <p><span className="text-amber-800 font-bold">Email:</span> {selectedOrder.shippingAddress.email}</p>
                )}
                <p className="sm:col-span-2"><span className="text-amber-800 font-bold">Street / Door No:</span> {selectedOrder.shippingAddress.street}</p>
                {selectedOrder.shippingAddress.landmark && (
                  <p className="sm:col-span-2"><span className="text-amber-800 font-bold">Vijayawada Area / Landmark:</span> {selectedOrder.shippingAddress.landmark}</p>
                )}
                <p className="sm:col-span-2"><span className="text-amber-800 font-bold">City & State:</span> {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pincode}</p>
              </div>

              {selectedOrder.shippingAddress.latitude && selectedOrder.shippingAddress.longitude && (
                <div className="p-2 bg-emerald-100/90 text-emerald-950 rounded-xl border border-emerald-300 font-mono text-[11px] flex items-center justify-between gap-2 mt-1">
                  <span>📍 <strong>GPS Coordinates:</strong> {selectedOrder.shippingAddress.latitude.toFixed(5)}, {selectedOrder.shippingAddress.longitude.toFixed(5)}</span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${selectedOrder.shippingAddress.latitude},${selectedOrder.shippingAddress.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-800 font-bold underline flex items-center gap-1"
                  >
                    View Pin <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {selectedOrder.shippingAddress.locationNotes && (
                <p className="text-amber-900 bg-amber-100/80 p-2 rounded-lg font-mono text-[11px]">
                  📝 <strong>Delivery Notes:</strong> {selectedOrder.shippingAddress.locationNotes}
                </p>
              )}
            </div>

            {/* Payment Details Screenshot */}
            {selectedOrder.paymentDetails && (
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3 text-xs">
                <h4 className="font-bold text-amber-950 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-800" /> Customer Payment Receipt Upload
                </h4>
                <p>UTR / Transaction ID: <strong className="font-mono text-amber-950">{selectedOrder.paymentDetails.transactionId}</strong></p>
                {selectedOrder.paymentDetails.screenshotUrl && (
                  <img
                    src={selectedOrder.paymentDetails.screenshotUrl}
                    alt="Payment receipt"
                    className="w-full max-h-48 object-contain rounded-xl border border-stone-300 bg-white"
                  />
                )}
              </div>
            )}

            {/* Items */}
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-amber-950">Order Items:</h4>
              {selectedOrder.items.map((it, i) => (
                <div key={i} className="flex justify-between p-2 bg-stone-50 rounded-lg">
                  <span>{it.productName} (Qty: {it.quantity})</span>
                  <span className="font-bold">₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            {/* Status Update Form */}
            <div className="p-4 bg-amber-100/50 rounded-2xl border border-amber-200 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-amber-950">Update Order Workflow</h4>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewOrderStatus('Accepted');
                      setNewPaymentStatus('Paid');
                    }}
                    className="py-1.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1 shadow-xs text-[11px]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Quick Accept</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewOrderStatus('Cancelled');
                      setNewPaymentStatus('Rejected');
                    }}
                    className="py-1.5 px-3 bg-red-100 hover:bg-red-200 text-red-900 font-bold rounded-xl flex items-center gap-1 text-[11px]"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Order Status</label>
                  <select
                    value={newOrderStatus}
                    onChange={(e: any) => setNewOrderStatus(e.target.value)}
                    className="w-full bg-white border border-amber-200 rounded-xl p-2 font-bold"
                  >
                    <option value="Accepted">Accepted</option>
                    <option value="Pending">Pending</option>
                    <option value="Payment Pending">Payment Pending</option>
                    <option value="Payment Verified">Payment Verified</option>
                    <option value="Processing">Processing</option>
                    <option value="Packed">Packed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-amber-950 mb-1">Payment Status</label>
                  <select
                    value={newPaymentStatus}
                    onChange={(e: any) => setNewPaymentStatus(e.target.value)}
                    className="w-full bg-white border border-amber-200 rounded-xl p-2 font-bold"
                  >
                    <option value="Unpaid">Unpaid</option>
                    <option value="Pending Verification">Pending Verification</option>
                    <option value="Paid">Paid</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Tracking Code</label>
                  <input
                    type="text"
                    placeholder="e.g. BD987123"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full bg-white border border-amber-200 rounded-xl p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Courier Carrier</label>
                  <input
                    type="text"
                    placeholder="e.g. Blue Dart / Delhivery"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    className="w-full bg-white border border-amber-200 rounded-xl p-2"
                  />
                </div>
              </div>

              <button
                onClick={handleUpdateStatus}
                className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-2.5 rounded-xl shadow-sm text-xs"
              >
                Save Order Updates
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
