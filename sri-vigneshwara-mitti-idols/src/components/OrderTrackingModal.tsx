import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Sparkles,
  PackageCheck,
  Truck,
  MapPin,
  Clock,
  Radio,
  Copy,
  Check,
  MessageCircle,
  PhoneCall,
  ExternalLink,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderTrackingModalProps {
  order: Order;
  selectedItemIndex?: number;
  onClose: () => void;
  whatsappNumber?: string;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  order,
  selectedItemIndex = 0,
  onClose,
  whatsappNumber = '919390538027',
}) => {
  const [copiedTracking, setCopiedTracking] = useState(false);

  const activeItem = order.items[selectedItemIndex] || order.items[0];

  const timelineSteps = [
    {
      id: 'confirmed',
      title: 'Order Confirmed',
      subtitle: 'Order queued at Sri Vigneshwara Studio',
      desc: 'Payment & delivery details verified. Order details sent to artisan studio.',
      icon: CheckCircle2,
      estimatedTime: 'Day 1 - Immediate',
    },
    {
      id: 'crafting',
      title: 'Clay Sculpting & Solar Drying',
      subtitle: '100% Pure Krishna River Mitti Clay',
      desc: 'Artisans hand-sculpt idol details & allow organic solar drying without chemical glues.',
      icon: Sparkles,
      estimatedTime: 'Day 1 to 2',
    },
    {
      id: 'packing',
      title: 'Eco Cushion Packaging',
      subtitle: 'Shockproof Multi-Layer Crate',
      desc: 'Idol is safely embedded in custom foam molds inside reinforced eco-friendly crates.',
      icon: PackageCheck,
      estimatedTime: 'Day 2',
    },
    {
      id: 'dispatched',
      title: 'Out for Delivery / Dispatched',
      subtitle: 'Doorstep Courier Transit',
      desc: 'Handed over to Vijayawada Express Delivery or regional courier partner.',
      icon: Truck,
      estimatedTime: '24-48 Hours Delivery',
    },
    {
      id: 'delivered',
      title: 'Delivered & Sanctified',
      subtitle: 'Ready for Home Vinayaka Puja',
      desc: 'Safely delivered to your doorstep. Have a blessed & eco-friendly festival!',
      icon: MapPin,
      estimatedTime: 'Completed',
    },
  ];

  let currentStepIndex = 0;
  switch (order.orderStatus) {
    case 'Pending':
    case 'Accepted':
    case 'Payment Pending':
    case 'Payment Verified':
      currentStepIndex = 0;
      break;
    case 'Processing':
      currentStepIndex = 1;
      break;
    case 'Packed':
      currentStepIndex = 2;
      break;
    case 'Shipped':
    case 'Out for Delivery':
      currentStepIndex = 3;
      break;
    case 'Delivered':
      currentStepIndex = 4;
      break;
    case 'Cancelled':
    case 'Rejected':
      currentStepIndex = -1;
      break;
    default:
      currentStepIndex = 0;
  }

  const handleCopyTracking = () => {
    if (order.trackingNumber) {
      navigator.clipboard.writeText(order.trackingNumber);
      setCopiedTracking(true);
      setTimeout(() => setCopiedTracking(false), 3000);
    }
  };

  const orderDateFormatted = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-amber-200/90 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950 via-amber-900 to-stone-900 text-stone-100 p-5 flex items-center justify-between border-b border-amber-800/50 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 font-mono">
                Live Order Tracking
              </span>
            </div>
            <h2 className="text-xl font-serif font-bold text-amber-100 flex items-center gap-2">
              Order #{order.orderNumber}
            </h2>
            <p className="text-[11px] text-stone-300">
              Placed on {orderDateFormatted}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-stone-800/80 hover:bg-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* Item Highlight Banner */}
          {activeItem && (
            <div className="bg-amber-50/80 rounded-2xl p-3.5 border border-amber-200/80 flex items-center gap-3.5 shadow-2xs">
              <img
                src={activeItem.productImage}
                alt={activeItem.productName}
                className="w-16 h-16 object-cover rounded-xl border border-amber-300/80 shrink-0 shadow-2xs"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <span className="text-[10px] font-bold text-orange-800 bg-orange-100 px-2 py-0.5 rounded-md border border-orange-200">
                  Tracked Item ({order.items.length} {order.items.length === 1 ? 'item' : 'items'} in order)
                </span>
                <h4 className="font-serif font-bold text-amber-950 text-sm truncate">
                  {activeItem.productName}
                </h4>
                <p className="text-xs text-amber-900 font-medium">
                  Quantity: {activeItem.quantity} | Amount: ₹{activeItem.price.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          )}

          {/* Current Status Callout */}
          <div className="bg-stone-900 text-amber-100 rounded-2xl p-4 border border-amber-500/30 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase text-amber-400 tracking-wider block">
                Current Status
              </span>
              <span className="text-lg font-serif font-bold text-amber-200">
                {order.orderStatus}
              </span>
              <p className="text-xs text-stone-300 mt-0.5">
                {order.orderStatus === 'Delivered'
                  ? 'Your idol has been safely delivered to your doorstep.'
                  : order.orderStatus === 'Shipped' || order.orderStatus === 'Out for Delivery'
                  ? 'Your idol is in transit with express care.'
                  : 'Artisans are preparing your pure mitti idol with devotion.'}
              </p>
            </div>

            {order.trackingNumber && (
              <div className="bg-stone-800/90 p-3 rounded-xl border border-amber-500/20 shrink-0 space-y-1">
                <span className="text-[10px] text-amber-300 block font-bold">Courier & Tracking</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-white">{order.trackingNumber}</span>
                  <button
                    onClick={handleCopyTracking}
                    className="p-1 rounded bg-stone-700 hover:bg-stone-600 text-amber-300 transition-colors"
                    title="Copy Tracking Number"
                  >
                    {copiedTracking ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {order.carrier && (
                  <span className="text-[10px] text-stone-400 block">Carrier: {order.carrier}</span>
                )}
              </div>
            )}
          </div>

          {/* Vertical Step-by-Step Visual Timeline */}
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-amber-950 text-base mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-700" /> Step-by-Step Delivery Journey
            </h3>

            <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-stone-200">
              {timelineSteps.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = currentStepIndex >= 0 && idx <= currentStepIndex;
                const isCurrent = currentStepIndex >= 0 && idx === currentStepIndex;

                return (
                  <div key={step.id} className="relative flex items-start gap-4 group">
                    {/* Step Icon Bullet */}
                    <div
                      className={`absolute -left-6 sm:-left-8 top-0.5 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                        isCurrent
                          ? 'bg-orange-600 text-white ring-4 ring-orange-500/20 scale-110 shadow-md animate-pulse'
                          : isCompleted
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-white text-stone-400 border-2 border-stone-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>

                    {/* Step Content */}
                    <div
                      className={`flex-1 p-3.5 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-amber-50/90 border-amber-300 shadow-xs'
                          : isCompleted
                          ? 'bg-stone-50/80 border-stone-200'
                          : 'bg-white/60 border-stone-200/60 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4
                          className={`font-serif font-bold text-sm ${
                            isCurrent
                              ? 'text-orange-950 font-extrabold'
                              : isCompleted
                              ? 'text-stone-900'
                              : 'text-stone-500'
                          }`}
                        >
                          {step.title}
                        </h4>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isCurrent
                              ? 'bg-orange-600 text-white'
                              : isCompleted
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-100 text-stone-500'
                          }`}
                        >
                          {isCurrent ? 'In Progress' : isCompleted ? 'Completed' : step.estimatedTime}
                        </span>
                      </div>

                      <p className="text-xs text-amber-900 font-medium mt-0.5">{step.subtitle}</p>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Shipping Address Summary */}
          <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-1 text-xs">
            <span className="font-serif font-bold text-amber-950 block text-xs">
              📍 Destination Address:
            </span>
            <p className="font-bold text-stone-900">
              {order.shippingAddress.fullName} ({order.shippingAddress.phone})
            </p>
            <p className="text-stone-700">
              {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-stone-100 border-t border-stone-200 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <a
              href={`https://wa.me/${whatsappNumber}?text=Hello%20Sri%20Vigneshwara%20Mitti%20Idols,%20I%20am%20tracking%20my%20Order%20%23${order.orderNumber}.%20Can%20you%20please%20share%20a%20live%20photo%20or%20dispatch%20update?`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Live Photo on WhatsApp</span>
            </a>

            <a
              href="tel:+919390538027"
              className="px-3 py-2.5 bg-stone-900 hover:bg-black text-amber-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Call Studio Support"
            >
              <PhoneCall className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Call Support</span>
            </a>
          </div>

          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Close Tracker
          </button>
        </div>
      </div>
    </div>
  );
};
