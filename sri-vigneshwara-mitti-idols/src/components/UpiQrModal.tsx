import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, Upload, ShieldCheck, AlertCircle, ExternalLink, Smartphone, QrCode, XCircle, RefreshCw } from 'lucide-react';
import { StoreSettings } from '../types';

interface UpiQrModalProps {
  isOpen?: boolean;
  onClose: () => void;
  orderNumber: string;
  totalAmount?: number;
  amount?: number;
  settings?: Partial<StoreSettings>;
  upiVpa?: string;
  upiName?: string;
  qrImageUrl?: string;
  onSubmitProof: (transactionId: string, screenshotUrl: string) => void;
  onCancelPayment?: () => void;
}

export const UpiQrModal: React.FC<UpiQrModalProps> = ({
  isOpen = true,
  onClose,
  orderNumber,
  totalAmount,
  amount,
  settings,
  upiVpa: propUpiVpa,
  upiName: propUpiName,
  qrImageUrl: propQrImageUrl,
  onSubmitProof,
  onCancelPayment,
}) => {
  const [qrCanvasUrl, setQrCanvasUrl] = useState<string>('');
  const [transactionId, setTransactionId] = useState('');
  const [screenshotBase64, setScreenshotBase64] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [appLaunched, setAppLaunched] = useState(false);
  const [showStatusBanner, setShowStatusBanner] = useState(false);
  const [transactionFailedState, setTransactionFailedState] = useState(false);

  // Compute final effective values
  const finalAmount = Number(totalAmount ?? amount ?? 0);
  const formattedAmount = finalAmount.toFixed(2); // Crucial for NPCI UPI standard parsing

  const vpa = (propUpiVpa || settings?.upiVpa || 'mahesh.vutukuri2647@upi').trim();
  const payeeName = (propUpiName || settings?.upiName || 'Sri Vigneshwara Mitti Idols').trim();

  // Standard NPCI UPI Spec String (Clean without tr to prevent GPay security blocks)
  // upi://pay?pa=VPA&pn=NAME&am=AMOUNT&cu=INR&tn=NOTE
  const upiParams = new URLSearchParams({
    pa: vpa,
    pn: payeeName,
    am: formattedAmount,
    cu: 'INR',
    tn: `Order ${orderNumber}`,
  });

  const upiUrl = `upi://pay?${upiParams.toString()}`;

  // App-specific deeplinks
  const gpayUrl = `upi://pay?${upiParams.toString()}`;
  const phonepeUrl = `phonepe://pay?${upiParams.toString()}`;
  const paytmUrl = `paytmmp://pay?${upiParams.toString()}`;

  useEffect(() => {
    if (isOpen && upiUrl) {
      QRCode.toDataURL(upiUrl, {
        width: 360,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'M',
      })
        .then((url) => setQrCanvasUrl(url))
        .catch((err) => console.warn('QR Code generation error:', err));
    }
  }, [isOpen, upiUrl]);

  // Listen to window focus (when customer returns from UPI app)
  useEffect(() => {
    if (!isOpen) return;

    const handleFocus = () => {
      if (appLaunched) {
        setShowStatusBanner(true);
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [isOpen, appLaunched]);

  if (!isOpen) return null;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleLaunchApp = (url: string) => {
    setAppLaunched(true);
    setShowStatusBanner(true);
    setTransactionFailedState(false);
    window.location.href = url;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg('File size must be less than 10MB');
        return;
      }
      setErrorMsg('');

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_DIM = 600;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_DIM) {
              height *= MAX_DIM / width;
              width = MAX_DIM;
            }
          } else {
            if (height > MAX_DIM) {
              width *= MAX_DIM / height;
              height = MAX_DIM;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.6);
            setScreenshotBase64(compressed);
          } else {
            setScreenshotBase64(event.target?.result as string);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const finalTxId = transactionId.trim() || `UPI-${Date.now().toString().slice(-8)}`;
    setSubmitting(true);
    try {
      onSubmitProof(finalTxId, screenshotBase64);
    } catch (err) {
      console.warn('Submission error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFailOrCancel = () => {
    setTransactionFailedState(true);
    setShowStatusBanner(false);
    if (onCancelPayment) {
      onCancelPayment();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-amber-200 relative my-6 animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-amber-900/60 hover:text-amber-950 hover:bg-amber-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-900 text-xs font-bold rounded-full mb-2">
            <ShieldCheck className="w-4 h-4 text-amber-700" /> Instant UPI Online Payment
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-950">
            Pay ₹{finalAmount.toLocaleString('en-IN')}
          </h2>
          <p className="text-xs text-amber-800/80 mt-1">Order Ref: #{orderNumber}</p>
        </div>

        {/* Returned from UPI App Status Banner */}
        {showStatusBanner && !transactionFailedState && (
          <div className="mb-4 p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl text-xs space-y-3 shadow-md animate-in slide-in-from-top">
            <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
              <Check className="w-5 h-5 text-emerald-600 shrink-0 animate-bounce" />
              <span>Paid on PhonePe / GPay? Tap below to place order!</span>
            </div>
            <p className="text-emerald-900 text-[11px] leading-relaxed">
              If you completed your payment in the UPI app, tap <strong>"Yes, Confirm Order"</strong> to finalize your purchase instantly!
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="py-3 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Yes, Confirm Order!</span>
              </button>
              <button
                type="button"
                onClick={handleFailOrCancel}
                className="py-3 px-3 bg-red-100 hover:bg-red-200 text-red-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 border border-red-200 transition-all cursor-pointer"
              >
                <XCircle className="w-4 h-4 text-red-600" />
                <span>Canceled / Failed</span>
              </button>
            </div>
          </div>
        )}

        {/* Transaction Failed Alert Notice */}
        {transactionFailedState && (
          <div className="mb-4 p-3.5 bg-red-50 border-2 border-red-200 rounded-2xl text-xs space-y-2 animate-in fade-in">
            <div className="flex items-center gap-2 text-red-950 font-bold">
              <XCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>Transaction Failed or Canceled in UPI App</span>
            </div>
            <p className="text-red-800 text-[11px]">
              Don't worry! Your products are safely stored in your cart. You can tap below to try paying again or switch to Cash on Delivery.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTransactionFailedState(false)}
                className="px-3 py-1.5 bg-amber-800 text-white font-bold rounded-lg text-[11px] hover:bg-amber-900 cursor-pointer"
              >
                Retry UPI Payment
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 bg-stone-200 text-stone-900 font-bold rounded-lg text-[11px] hover:bg-stone-300 cursor-pointer"
              >
                Close & Change Method
              </button>
            </div>
          </div>
        )}

        {/* Quick Copy UPI ID / Phone Box for GPay Security Compliance */}
        <div className="mb-4 p-3.5 bg-amber-50 border-2 border-amber-300 rounded-2xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" /> Fast Copy UPI ID (Recommended)
            </span>
            {copiedField === 'topvpa' && (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Check className="w-3 h-3" /> Copied!
              </span>
            )}
          </div>
          <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-amber-300 gap-2 shadow-2xs">
            <div>
              <span className="text-[10px] text-stone-500 uppercase font-semibold block">Store UPI ID / VPA</span>
              <span className="font-mono font-bold text-amber-950 text-xs sm:text-sm select-all">{vpa}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(vpa, 'topvpa')}
              className="px-3.5 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{copiedField === 'topvpa' ? 'Copied!' : 'Copy UPI ID'}</span>
            </button>
          </div>
        </div>

        {/* QR Code display */}
        <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200/80 flex flex-col items-center justify-center mb-4">
          {qrCanvasUrl ? (
            <div className="relative group">
              <img
                src={qrCanvasUrl}
                alt="UPI Dynamic QR Code"
                className="w-52 h-52 rounded-xl shadow-xs bg-white p-2 border border-amber-200"
              />
              <div className="absolute inset-x-0 bottom-1 text-center">
                <span className="bg-amber-950/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs">
                  Amount: ₹{formattedAmount}
                </span>
              </div>
            </div>
          ) : (
            <div className="w-48 h-48 bg-amber-100/60 rounded-xl flex items-center justify-center text-xs text-amber-800">
              Generating High-Precision QR...
            </div>
          )}

          <p className="text-xs font-bold text-amber-950 mt-2.5 text-center">
            Scan QR Code using GPay, PhonePe or Paytm camera
          </p>

          {/* Explanation Banner regarding GPay/PhonePe Security message */}
          <div className="mt-3 text-left p-3 bg-amber-100/80 border border-amber-300 rounded-xl text-[11px] text-amber-950 space-y-1">
            <p className="font-bold text-amber-900 flex items-center gap-1">
              ℹ️ Why GPay shows "Declined for Security Reasons":
            </p>
            <p className="text-amber-900/90 leading-relaxed">
              Google Pay & PhonePe block web browser links for security. To pay smoothly without any error:
              <br />
              1️⃣ <strong>Scan the QR code above</strong> using GPay/PhonePe scanner, OR
              <br />
              2️⃣ <strong>Copy the UPI ID</strong> above (<code className="font-mono bg-white px-1 py-0.5 rounded border border-amber-200">{vpa}</code>) and paste it into GPay/PhonePe search.
            </p>
          </div>

          {/* Direct Mobile App Redirect Buttons */}
          <div className="mt-3 w-full space-y-2">
            <button
              type="button"
              onClick={() => handleLaunchApp(phonepeUrl)}
              className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Smartphone className="w-4 h-4" />
              <span>Open PhonePe App Direct</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleLaunchApp(gpayUrl)}
                className="py-2.5 px-2 bg-white hover:bg-stone-100 text-stone-900 text-xs font-bold rounded-xl border border-stone-300 transition-all text-center flex items-center justify-center gap-1 cursor-pointer active:scale-95 shadow-2xs"
              >
                <span>Google Pay</span>
              </button>
              <button
                type="button"
                onClick={() => handleLaunchApp(paytmUrl)}
                className="py-2.5 px-2 bg-white hover:bg-sky-50 text-sky-950 text-xs font-bold rounded-xl border border-sky-200 transition-all text-center flex items-center justify-center gap-1 cursor-pointer active:scale-95 shadow-2xs"
              >
                <span>Paytm</span>
              </button>
            </div>
          </div>
        </div>

        {/* Manual VPA Details */}
        <div className="space-y-2 mb-4 text-xs">
          <div className="flex items-center justify-between p-2.5 bg-stone-50 rounded-xl border border-stone-200">
            <div>
              <span className="text-stone-500 block text-[10px] uppercase font-semibold">UPI VPA ID</span>
              <span className="font-mono font-bold text-amber-950">{vpa}</span>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleCopy(vpa, 'vpa')}
                className="px-2.5 py-1 bg-amber-200/80 hover:bg-amber-300 text-amber-950 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copiedField === 'vpa' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedField === 'vpa' ? 'Copied VPA' : 'Copy VPA'}
              </button>
              <button
                type="button"
                onClick={() => handleCopy(formattedAmount, 'amount')}
                className="px-2 py-1 bg-stone-200 hover:bg-stone-300 text-stone-900 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copiedField === 'amount' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedField === 'amount' ? 'Copied ₹' : 'Copy ₹'}
              </button>
            </div>
          </div>
        </div>

        {/* Verification / Proof Submission Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-amber-950 mb-1">
              UPI Transaction ID / UTR Number (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. 324198273619 (Auto-filled if empty)"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              className="w-full bg-stone-50 border border-amber-200 rounded-xl px-3.5 py-2 text-xs font-mono font-medium focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-amber-950 mb-1">
              Upload Payment Screenshot (Optional)
            </label>
            <div className="border-2 border-dashed border-amber-300 rounded-2xl p-2.5 text-center bg-amber-50/50 hover:bg-amber-50 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              {screenshotBase64 ? (
                <div className="flex items-center justify-center gap-3">
                  <img src={screenshotBase64} alt="Screenshot preview" className="w-12 h-12 object-cover rounded-lg border border-amber-200" />
                  <div className="text-left">
                    <p className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <Check className="w-4 h-4" /> Screenshot Attached
                    </p>
                    <p className="text-[10px] text-amber-800">Click to replace file</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 py-0.5">
                  <Upload className="w-4 h-4 text-amber-700" />
                  <span className="text-xs font-bold text-amber-950">Attach payment screenshot (Optional)</span>
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="p-2 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="pt-1 space-y-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-md text-xs sm:text-sm transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" /> I Have Completed Payment (Place Order)
            </button>
            <button
              type="button"
              onClick={handleFailOrCancel}
              className="w-full bg-stone-100 hover:bg-stone-200 text-red-700 font-bold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <XCircle className="w-4 h-4 text-red-600" /> Payment Canceled / Transaction Failed
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
