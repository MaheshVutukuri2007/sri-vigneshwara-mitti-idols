import React, { useEffect, useState, useRef } from 'react';
import { Bell, Truck, X, ShieldCheck, CheckCircle2, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { subscribeToOrders } from '../services/db';
import { Order } from '../types';
import {
  requestNotificationPermission,
  getNotificationPermissionStatus,
  sendBrowserNotification,
} from '../utils/notifications';

interface OrderNotificationWatcherProps {
  onNavigateToOrders?: () => void;
}

export const OrderNotificationWatcher: React.FC<OrderNotificationWatcherProps> = ({
  onNavigateToOrders,
}) => {
  const { currentUser } = useAuth();
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);
  const [activeNotification, setActiveNotification] = useState<{
    orderNumber: string;
    newStatus: string;
    oldStatus?: string;
  } | null>(null);

  const prevStatusesRef = useRef<Record<string, string>>({});
  const initialLoadDoneRef = useRef(false);

  useEffect(() => {
    setPermission(getNotificationPermissionStatus());
  }, []);

  // Listen to user's orders in real-time
  useEffect(() => {
    if (!currentUser) {
      prevStatusesRef.current = {};
      initialLoadDoneRef.current = false;
      return;
    }

    const unsubscribe = subscribeToOrders(currentUser.uid, (orders: Order[]) => {
      const currentMap: Record<string, string> = {};

      orders.forEach((o) => {
        currentMap[o.id] = o.orderStatus;

        if (initialLoadDoneRef.current) {
          const oldStatus = prevStatusesRef.current[o.id];
          if (oldStatus && oldStatus !== o.orderStatus) {
            // Status Changed!
            triggerNotification(o.orderNumber, o.orderStatus, oldStatus);
          }
        }
      });

      prevStatusesRef.current = currentMap;
      initialLoadDoneRef.current = true;
    });

    return () => {
      unsubscribe();
    };
  }, [currentUser]);

  const triggerNotification = (orderNumber: string, newStatus: string, oldStatus?: string) => {
    // Play subtle audio chime
    playChime();

    // Trigger Browser Push
    const title = `🙏 Order #${orderNumber} Status Updated!`;
    const body = `Your order status changed from '${oldStatus || 'Confirmed'}' to '${newStatus}'. Click to view details.`;
    sendBrowserNotification(title, body);

    // Trigger In-App Banner
    setActiveNotification({
      orderNumber,
      newStatus,
      oldStatus,
    });
  };

  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2); // A5

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      /* ignore audio autoplay policies */
    }
  };

  const handleEnablePush = async () => {
    const res = await requestNotificationPermission();
    setPermission(res);
    setShowPermissionPrompt(false);
  };

  return (
    <>
      {/* Real-Time Order Status Change Toast Alert */}
      {activeNotification && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full bg-stone-900 text-stone-100 p-4 rounded-2xl shadow-2xl border border-amber-500/40 animate-bounce-short">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-orange-600/30 text-orange-400 rounded-xl border border-orange-500/40 shrink-0">
                <Truck className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block font-mono">
                  Live Order Status Alert
                </span>
                <h4 className="font-serif font-bold text-sm text-amber-100">
                  Order #{activeNotification.orderNumber}
                </h4>
              </div>
            </div>

            <button
              onClick={() => setActiveNotification(null)}
              className="text-stone-400 hover:text-white p-1 rounded-lg hover:bg-stone-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-stone-300 mt-2 font-medium">
            Status updated to:{' '}
            <span className="font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
              {activeNotification.newStatus}
            </span>
          </p>

          {onNavigateToOrders && (
            <button
              onClick={() => {
                setActiveNotification(null);
                onNavigateToOrders();
              }}
              className="mt-3 w-full py-2 bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-800 hover:to-orange-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-xs"
            >
              <span>Track Order Live</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Optional Push Permission Banner/Prompt on Orders page if default */}
      {permission === 'default' && showPermissionPrompt && (
        <div className="fixed top-20 right-5 z-40 max-w-sm bg-amber-950 text-amber-100 p-4 rounded-2xl shadow-xl border border-amber-700 flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-800 rounded-xl shrink-0">
              <Bell className="w-5 h-5 text-amber-200" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-white">Enable Order Status Notifications?</p>
              <p className="text-[11px] text-amber-200/80">Get live alerts when your idol is packed or dispatched.</p>
            </div>
          </div>

          <div className="flex flex-col gap-1 shrink-0">
            <button
              onClick={handleEnablePush}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              Enable
            </button>
            <button
              onClick={() => setShowPermissionPrompt(false)}
              className="px-3 py-1 text-amber-300 hover:text-white text-[10px] text-center"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </>
  );
};
