import React, { useEffect, useState } from 'react';
import { CreditCard, ShieldCheck, CheckCircle2, XCircle, Eye } from 'lucide-react';
import { Order } from '../../types';
import { getOrders, updateOrder } from '../../services/db';
import { useAuth } from '../../context/AuthContext';

export const PaymentsModule: React.FC = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);

  const loadOrders = async () => {
    const res = await getOrders();
    setOrders(res.filter((o) => o.paymentMethod === 'UPI_QR' || o.paymentDetails));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleVerifyPayment = async (orderId: string, approve: boolean) => {
    setUpdatingId(orderId);
    const targetStatus = approve ? 'Paid' : 'Rejected';
    const targetOrderStatus = approve ? 'Accepted' : 'Payment Pending';

    const targetOrder = orders.find((o) => o.id === orderId);
    const updatedDetails = {
      ...(targetOrder?.paymentDetails || {
        transactionId: `UPI-${Date.now().toString().slice(-8)}`,
        screenshotUrl: '',
        uploadedAt: new Date().toISOString(),
      }),
      status: approve ? ('Verified' as const) : ('Rejected' as const),
      verifiedAt: new Date().toISOString(),
      verifiedBy: currentUser?.email || 'Admin',
    };

    // Optimistically update local state for immediate UI feedback
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: targetStatus,
              orderStatus: targetOrderStatus,
              isAccepted: approve,
              paymentDetails: updatedDetails,
            }
          : o
      )
    );

    try {
      await updateOrder(
        orderId,
        {
          paymentStatus: targetStatus,
          orderStatus: targetOrderStatus,
          isAccepted: approve,
          paymentDetails: updatedDetails,
        },
        currentUser?.email || 'Admin'
      );
    } catch (err) {
      console.warn('Error verifying payment:', err);
    } finally {
      setUpdatingId(null);
      setPreviewOrder(null);
      await loadOrders();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-amber-950">Payment Verification Queue</h1>
        <p className="text-xs text-amber-800">Inspect customer uploaded UPI QR screenshots and UTR transaction numbers</p>
      </div>

      <div className="bg-white rounded-2xl border border-amber-200/80 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-amber-100/60 border-b border-amber-200 text-amber-950 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Amount</th>
              <th className="p-3">UTR / Transaction ID</th>
              <th className="p-3">Payment Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-amber-50/50 transition-colors">
                <td className="p-3 font-mono font-bold text-amber-950">#{o.orderNumber}</td>
                <td className="p-3">
                  <span className="font-bold text-amber-950 block">{o.userName}</span>
                  <span className="text-[10px] text-amber-800">{o.userPhone}</span>
                </td>
                <td className="p-3 font-bold text-amber-950">₹{o.finalAmount.toLocaleString('en-IN')}</td>
                <td className="p-3 font-mono font-bold text-amber-800">
                  {o.paymentDetails?.transactionId || 'Not Uploaded'}
                </td>
                <td className="p-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      o.paymentStatus === 'Paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : o.paymentStatus === 'Pending Verification'
                        ? 'bg-amber-200 text-amber-950'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {o.paymentStatus}
                  </span>
                </td>
                <td className="p-3 text-right space-x-2">
                  <button
                    onClick={() => setPreviewOrder(o)}
                    className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold rounded-lg text-xs"
                  >
                    Inspect
                  </button>
                  <button
                    disabled={updatingId === o.id}
                    onClick={() => handleVerifyPayment(o.id, true)}
                    className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-lg text-xs"
                  >
                    {updatingId === o.id ? '...' : o.paymentStatus === 'Paid' ? 'Re-Approve' : 'Approve'}
                  </button>
                  <button
                    disabled={updatingId === o.id}
                    onClick={() => handleVerifyPayment(o.id, false)}
                    className="px-2.5 py-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs"
                  >
                    {updatingId === o.id ? '...' : o.paymentStatus === 'Rejected' ? 'Rejected' : 'Reject'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Inspect Modal */}
      {previewOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-amber-200 relative space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-amber-100 pb-3">
              <h3 className="font-serif font-bold text-amber-950 text-base">
                Inspect Receipt - Order #{previewOrder.orderNumber}
              </h3>
              <button onClick={() => setPreviewOrder(null)} className="text-amber-900 font-bold">
                ✕
              </button>
            </div>

            <p>Customer: <strong>{previewOrder.userName}</strong> ({previewOrder.userPhone})</p>
            <p>Total Payable: <strong className="text-base text-amber-950 font-bold">₹{previewOrder.finalAmount.toLocaleString('en-IN')}</strong></p>
            <p>Submitted UTR: <strong className="font-mono text-amber-800">{previewOrder.paymentDetails?.transactionId}</strong></p>

            {previewOrder.paymentDetails?.screenshotUrl ? (
              <img
                src={previewOrder.paymentDetails.screenshotUrl}
                alt="UPI Receipt Screenshot"
                className="w-full max-h-64 object-contain rounded-2xl border border-amber-200 bg-amber-50"
              />
            ) : (
              <p className="italic text-amber-800">No screenshot uploaded by customer.</p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleVerifyPayment(previewOrder.id, true)}
                className="flex-1 py-2.5 bg-emerald-700 text-white font-bold rounded-xl"
              >
                Approve Payment
              </button>
              <button
                onClick={() => handleVerifyPayment(previewOrder.id, false)}
                className="flex-1 py-2.5 bg-red-600 text-white font-bold rounded-xl"
              >
                Reject Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
