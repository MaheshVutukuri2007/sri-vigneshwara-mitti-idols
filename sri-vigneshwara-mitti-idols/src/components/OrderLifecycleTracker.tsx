import React from 'react';
import { CheckCircle2, Sparkles, Truck, PackageCheck, AlertTriangle, Radio } from 'lucide-react';
import { OrderStatus } from '../types';

interface OrderLifecycleTrackerProps {
  orderStatus: OrderStatus;
  trackingNumber?: string;
  carrier?: string;
  updatedAt?: string;
  whatsappNumber?: string;
}

export const OrderLifecycleTracker: React.FC<OrderLifecycleTrackerProps> = ({
  orderStatus,
  trackingNumber,
  carrier,
  updatedAt,
  whatsappNumber = '919390538027',
}) => {
  const steps = [
    {
      id: 'confirmed',
      title: 'Order Confirmed',
      desc: 'Verified & Queued for Artisan Studio',
      icon: CheckCircle2,
    },
    {
      id: 'crafting',
      title: 'Crafting & Sculpting',
      desc: 'Handcrafted Mitti clay sculpting & organic drying',
      icon: Sparkles,
    },
    {
      id: 'dispatched',
      title: 'Packed & Dispatched',
      desc: 'Shockproof cushioned crate / Out for Vijayawada delivery',
      icon: Truck,
    },
    {
      id: 'delivered',
      title: 'Delivered & Sanctified',
      desc: 'Safely delivered at your doorstep for Puja',
      icon: PackageCheck,
    },
  ];

  let currentStepIndex = 0;
  let isCancelled = false;
  let isRejected = false;

  switch (orderStatus) {
    case 'Pending':
    case 'Accepted':
    case 'Payment Pending':
    case 'Payment Verified':
      currentStepIndex = 0;
      break;
    case 'Processing':
    case 'Packed':
      currentStepIndex = 1;
      break;
    case 'Shipped':
    case 'Out for Delivery':
      currentStepIndex = 2;
      break;
    case 'Delivered':
      currentStepIndex = 3;
      break;
    case 'Cancelled':
      isCancelled = true;
      break;
    case 'Rejected':
      isRejected = true;
      break;
    default:
      currentStepIndex = 0;
  }

  if (isCancelled || isRejected) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-xs text-red-800 flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
        <div>
          <span className="font-bold block text-sm">
            Order {isCancelled ? 'Cancelled' : 'Rejected'}
          </span>
          <p>
            {isCancelled
              ? 'This idol order was cancelled. If you have any questions or require a refund, please contact customer support.'
              : 'Payment verification failed or order rejected. Please re-upload your valid payment proof.'}
          </p>
        </div>
      </div>
    );
  }

  const progressPercent = Math.min(100, Math.max(0, (currentStepIndex / (steps.length - 1)) * 100));

  return (
    <div className="bg-stone-50/80 rounded-2xl p-4 sm:p-5 border border-stone-200/80 space-y-5">
      {/* Real-time pulse indicator & current stage header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-extrabold text-stone-800 tracking-wide uppercase flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 text-emerald-600" /> Real-Time Idol Tracking
          </span>
        </div>

        {updatedAt && (
          <span className="text-[10px] text-stone-500 font-mono">
            Last Updated: {new Date(updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

      {/* Stepper Bar (Desktop & Mobile) */}
      <div className="relative pt-2 pb-1">
        {/* Background Connecting Line */}
        <div className="hidden sm:block absolute top-[22px] left-[10%] right-[10%] h-1 bg-stone-200 rounded-full z-0">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-orange-600 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-2 relative z-10">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            const isUpcoming = idx > currentStepIndex;

            return (
              <div
                key={step.id}
                className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2 group"
              >
                {/* Step Circle Icon */}
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-all shadow-2xs font-bold text-xs ${
                    isCompleted
                      ? 'bg-emerald-600 text-white border border-emerald-700'
                      : isCurrent
                      ? 'bg-gradient-to-tr from-amber-600 to-orange-600 text-white ring-4 ring-orange-500/20 shadow-md scale-105 animate-pulse'
                      : 'bg-white text-stone-400 border border-stone-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {/* Step Labels */}
                <div className="space-y-0.5">
                  <span
                    className={`text-xs font-bold block ${
                      isCurrent
                        ? 'text-orange-700 font-extrabold'
                        : isCompleted
                        ? 'text-stone-900'
                        : 'text-stone-400'
                    }`}
                  >
                    {step.title}
                  </span>
                  <p className="text-[10px] text-stone-500 leading-snug max-w-[140px] sm:mx-auto">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Stage Live Highlights Card */}
      <div className="bg-white rounded-xl p-3 sm:p-4 border border-amber-200/80 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-orange-700 tracking-wider">
            Current Stage Details
          </span>
          <p className="font-bold text-stone-900 text-xs">
            {steps[currentStepIndex].title} — {steps[currentStepIndex].desc}
          </p>
          {trackingNumber && (
            <p className="text-[11px] text-stone-600 font-mono pt-0.5">
              🚚 Courier: <span className="font-semibold text-stone-800">{carrier || 'Express Courier'}</span> | Tracking Code: <span className="font-extrabold text-stone-900">{trackingNumber}</span>
            </p>
          )}
        </div>

        {/* WhatsApp Photo Request Link */}
        <a
          href={`https://wa.me/${whatsappNumber}?text=Hello%20Sri%20Vigneshwara%20Mitti%20Idols,%20I%20would%20like%20a%20live%20photo/status%20update%20on%20my%20order.`}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold px-3 py-1.5 rounded-xl text-[11px] flex items-center gap-1.5 transition-colors"
        >
          <span>💬 Request Live Photo on WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
