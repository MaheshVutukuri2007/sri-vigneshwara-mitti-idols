import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  MapPin,
  CreditCard,
  QrCode,
  Truck,
  Plus,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Navigation,
  ExternalLink,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Address, PaymentMethod, StoreSettings, Order } from '../types';
import { getStoreSettings, createOrder } from '../services/db';
import { UpiQrModal } from '../components/UpiQrModal';

interface CheckoutPageProps {
  onNavigate: (tab: string, param?: string) => void;
  onOpenAuth: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate, onOpenAuth }) => {
  const { cart, subtotal, discountAmount, calculatedShippingFee, finalTotal, clearCart, appliedCoupon } = useCart();
  const { currentUser, userProfile, updateAddresses } = useAuth();

  const [settings, setSettings] = useState<StoreSettings>({
    storeName: 'Sri Vigneshwara Mitti Idols',
    phone: '+91 9390538027',
    email: 'mahesh.vutukuri2647@gmail.com',
    address: 'D.No. 73-1-5, MG Road, Patamata, Opp. High School Road Bus Stop, Vijayawada - 520010',
    upiVpa: 'mahesh.vutukuri2647@upi',
    upiName: 'Sri Vigneshwara Mitti Idols',
    gpayNumber: '9390538027',
    phonepeNumber: '9390538027',
    paytmNumber: '9390538027',
    whatsappApiEnabled: true,
    whatsappBusinessNumber: '+919390538027',
    shippingFee: 0,
    freeShippingThreshold: 0,
    codFee: 0,
    deliveryNotice: 'Eco-safe shockproof wooden crate shipping',
  });

  const [addresses, setAddresses] = useState<Address[]>(userProfile?.addresses || []);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddressForm, setShowAddressForm] = useState(false);

  // New Address state
  const [newFullName, setNewFullName] = useState(userProfile?.displayName || '');
  const [newPhone, setNewPhone] = useState(userProfile?.phone || '');
  const [newAltPhone, setNewAltPhone] = useState('');
  const [newEmail, setNewEmail] = useState(userProfile?.email || '');
  const [newStreet, setNewStreet] = useState('');
  const [newLandmark, setNewLandmark] = useState('');
  const [newCity, setNewCity] = useState('Vijayawada');
  const [newState, setNewState] = useState('Andhra Pradesh');
  const [newPincode, setNewPincode] = useState('');
  const [newLocationNotes, setNewLocationNotes] = useState('');
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [googleMapsUrl, setGoogleMapsUrl] = useState<string | undefined>(undefined);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [gpsMsg, setGpsMsg] = useState('');

  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
      setGpsMsg('❌ Geolocation is not supported by your browser. Please paste a Google Maps link below.');
      return;
    }
    setGettingLocation(true);
    setGpsMsg('⚡ Instantly fetching your live location...');

    let isCaptured = false;

    const capturePosition = (pos: GeolocationPosition) => {
      if (isCaptured) return;
      isCaptured = true;
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setLatitude(lat);
      setLongitude(lng);
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      setGoogleMapsUrl(mapsUrl);
      setGpsMsg(`✅ Live GPS location pinned! (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
      setGettingLocation(false);

      // Reverse geocode via OSM Nominatim in background
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.address) {
            const addr = data.address;
            const road = addr.road || addr.suburb || addr.neighbourhood || '';
            const postcode = addr.postcode || '';
            if (road && !newStreet) setNewStreet(road);
            if (!newLandmark && (addr.suburb || addr.neighbourhood)) setNewLandmark(addr.suburb || addr.neighbourhood);
            if (postcode && !newPincode) setNewPincode(postcode);
          }
        })
        .catch(() => {});
    };

    // First attempt: Instant cell/Wi-Fi positioning (0 to 300ms response time)
    navigator.geolocation.getCurrentPosition(
      capturePosition,
      (err1) => {
        // Fallback attempt: High accuracy GPS lookup
        navigator.geolocation.getCurrentPosition(
          capturePosition,
          (err2) => {
            if (!isCaptured) {
              setGettingLocation(false);
              if (err2.code === err2.PERMISSION_DENIED) {
                setGpsMsg('⚠️ Location permission blocked by browser. Please allow location access OR paste your Google Maps link below!');
              } else {
                setGpsMsg('⚠️ GPS signal weak. Please paste your Google Maps location link or coordinates below.');
              }
            }
          },
          { enableHighAccuracy: true, timeout: 4000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: false, timeout: 2000, maximumAge: 300000 }
    );
  };

  const handleManualMapsInput = (inputVal: string) => {
    setGoogleMapsUrl(inputVal);
    if (!inputVal.trim()) {
      setGpsMsg('');
      return;
    }

    // Try extracting coordinates from text or URL
    const coordRegex = /(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/;
    const match = inputVal.match(coordRegex);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (!isNaN(lat) && !isNaN(lng)) {
        setLatitude(lat);
        setLongitude(lng);
        setGoogleMapsUrl(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
        setGpsMsg(`✅ Pin saved from link/coordinates! (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
        return;
      }
    }

    if (inputVal.includes('http://') || inputVal.includes('https://') || inputVal.includes('maps')) {
      setGpsMsg('✅ Google Maps location link saved for delivery rider!');
    }
  };

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI_QR');
  const [upiModalOpen, setUpiModalOpen] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastValidatedAddr, setLastValidatedAddr] = useState<Address | null>(null);

  useEffect(() => {
    getStoreSettings().then(setSettings);
  }, []);

  useEffect(() => {
    if (userProfile?.addresses && userProfile.addresses.length > 0) {
      setAddresses(userProfile.addresses);
      const def = userProfile.addresses.find((a) => a.isDefault) || userProfile.addresses[0];
      setSelectedAddressId(def.id);
    } else {
      setShowAddressForm(true);
    }
  }, [userProfile]);

  if (cart.length === 0 && !createdOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-amber-950">No products to checkout</h2>
        <button
          onClick={() => onNavigate('shop')}
          className="px-6 py-2.5 bg-amber-800 text-white font-bold rounded-xl text-xs"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  // Order Success View
  if (createdOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto text-3xl font-bold shadow-inner animate-bounce">
          <CheckCircle2 className="w-12 h-12 text-emerald-600" />
        </div>
        <div className="space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-800">Order Placed Successfully</span>
          <h1 className="text-3xl font-serif font-bold text-amber-950">
            Thank You for Your Devotion!
          </h1>
          <p className="text-sm text-amber-900/80">
            Order Number: <strong className="font-mono text-amber-950">#{createdOrder.orderNumber}</strong>
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs text-left max-w-lg mx-auto space-y-3 text-xs">
          <div className="flex justify-between border-b border-amber-100 pb-2">
            <span className="text-amber-800 font-bold">Payment Method:</span>
            <span className="font-bold text-amber-950">
              {createdOrder.paymentMethod === 'UPI_QR' ? 'UPI QR / Online' : 'Cash on Delivery'}
            </span>
          </div>
          <div className="flex justify-between border-b border-amber-100 pb-2">
            <span className="text-amber-800 font-bold">Payment Status:</span>
            <span className="font-bold text-amber-950 bg-amber-100 px-2.5 py-0.5 rounded-full">
              {createdOrder.paymentStatus}
            </span>
          </div>
          <div className="flex justify-between border-b border-amber-100 pb-2">
            <span className="text-amber-800 font-bold">Order Status:</span>
            <span className="font-bold text-amber-950 bg-amber-100 px-2.5 py-0.5 rounded-full">
              {createdOrder.orderStatus}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-amber-800 font-bold">Final Amount:</span>
            <span className="font-bold text-amber-950 text-sm">
              ₹{createdOrder.finalAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={() => onNavigate('orders')}
            className="px-6 py-3 bg-amber-800 text-white font-bold rounded-xl shadow-md text-xs hover:bg-amber-900 transition-colors flex items-center gap-2"
          >
            <span>Track Order Status</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href={`https://wa.me/919390538027?text=${encodeURIComponent(
              `Hello Sri Vigneshwara Mitti Idols, I placed Order #${createdOrder.orderNumber} for ₹${createdOrder.finalAmount}. Please confirm.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 bg-emerald-700 text-white font-bold rounded-xl shadow-md text-xs hover:bg-emerald-800 transition-colors"
          >
            WhatsApp Confirmation
          </a>
        </div>
      </div>
    );
  }

  const VIJAYAWADA_AREAS = [
    { name: 'Benz Circle', pincode: '520010' },
    { name: 'MG Road (Bandar Road)', pincode: '520002' },
    { name: 'Eluru Road', pincode: '520002' },
    { name: 'One Town (Kaleswara Rao Market)', pincode: '520001' },
    { name: 'Patamata', pincode: '520010' },
    { name: 'Auto Nagar', pincode: '520007' },
    { name: 'Governorpet', pincode: '520002' },
    { name: 'Tadepalli', pincode: '522501' },
    { name: 'Bhavanipuram', pincode: '520012' },
    { name: 'Penamaluru', pincode: '521139' },
    { name: 'Gunadala', pincode: '520004' },
    { name: 'Moghalrajpuram', pincode: '520010' },
    { name: 'Gollapudi', pincode: '521225' },
    { name: 'Labbipet', pincode: '520010' },
    { name: 'Kankipadu', pincode: '521151' },
    { name: 'Poranki', pincode: '521137' },
    { name: 'Kanuru', pincode: '520007' },
    { name: 'Satyanarayanapuram', pincode: '520011' },
  ];

  const handleSelectVijayawadaArea = (area: { name: string; pincode: string }) => {
    setNewLandmark(area.name);
    setNewCity('Vijayawada');
    setNewState('Andhra Pradesh');
    setNewPincode(area.pincode);
    setGpsMsg(`✅ Selected Area: ${area.name}, Vijayawada (${area.pincode})`);
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newPhone || !newStreet || !newCity || !newState || !newPincode) {
      setErrorMsg('Please fill out all required address fields');
      return;
    }

    const mapsUrl = googleMapsUrl || (latitude && longitude ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}` : undefined);
    const newAddr: Address = {
      id: `addr_${Date.now()}`,
      fullName: newFullName.trim(),
      phone: newPhone.trim(),
      alternatePhone: newAltPhone.trim(),
      email: newEmail.trim(),
      street: newStreet.trim(),
      landmark: newLandmark.trim(),
      city: newCity.trim(),
      state: newState.trim(),
      pincode: newPincode.trim(),
      locationNotes: newLocationNotes.trim(),
      latitude,
      longitude,
      googleMapsUrl: mapsUrl,
      isDefault: addresses.length === 0,
    };

    const updated = [...addresses, newAddr];
    setAddresses(updated);
    setSelectedAddressId(newAddr.id);
    setShowAddressForm(false);
    setErrorMsg('');
    updateAddresses(updated);
  };

  const getActiveAddress = (): Address | undefined => {
    const found = addresses.find((a) => a.id === selectedAddressId);
    if (found) return found;
    if (addresses.length > 0) return addresses[0];

    if (newFullName.trim() && newPhone.trim() && newStreet.trim()) {
      const mapsUrl = googleMapsUrl || (latitude && longitude ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}` : undefined);
      return {
        id: `addr_${Date.now()}`,
        fullName: newFullName.trim(),
        phone: newPhone.trim(),
        alternatePhone: newAltPhone.trim(),
        email: newEmail.trim() || currentUser?.email || 'customer@srivigneshwara.com',
        street: newStreet.trim(),
        landmark: newLandmark.trim(),
        city: newCity.trim() || 'Vijayawada',
        state: newState.trim() || 'Andhra Pradesh',
        pincode: newPincode.trim() || '520002',
        locationNotes: newLocationNotes.trim(),
        latitude,
        longitude,
        googleMapsUrl: mapsUrl,
        isDefault: true,
      };
    }
    return undefined;
  };

  const handlePlaceOrderClick = () => {
    setErrorMsg('');

    if (!currentUser) {
      setErrorMsg('Please sign in to place your order. Your cart items are saved!');
      onOpenAuth();
      return;
    }

    let shippingAddr = getActiveAddress();

    // If no address selected or found, try auto-saving if form fields are provided
    if (!shippingAddr && showAddressForm) {
      if (!newFullName.trim() || !newPhone.trim() || !newStreet.trim()) {
        setErrorMsg('Please enter your Full Name, Mobile Phone, and Delivery Address.');
        return;
      }
      const mapsUrl = googleMapsUrl || (latitude && longitude ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}` : undefined);
      shippingAddr = {
        id: `addr_${Date.now()}`,
        fullName: newFullName.trim(),
        phone: newPhone.trim(),
        alternatePhone: newAltPhone.trim(),
        email: newEmail.trim() || currentUser?.email || 'customer@srivigneshwara.com',
        street: newStreet.trim(),
        landmark: newLandmark.trim(),
        city: newCity.trim() || 'Vijayawada',
        state: newState.trim() || 'Andhra Pradesh',
        pincode: newPincode.trim() || '520002',
        locationNotes: newLocationNotes.trim(),
        latitude,
        longitude,
        googleMapsUrl: mapsUrl,
        isDefault: true,
      };
      const updated = [...addresses, shippingAddr];
      setAddresses(updated);
      setSelectedAddressId(shippingAddr.id);
      setShowAddressForm(false);
      updateAddresses(updated);
    }

    if (!shippingAddr) {
      setErrorMsg('Please fill out and save your delivery address.');
      return;
    }

    setLastValidatedAddr(shippingAddr);

    if (paymentMethod === 'UPI_QR') {
      setUpiModalOpen(true);
    } else {
      // COD order placement
      executeOrderCreation('Unpaid', undefined, shippingAddr);
    }
  };

  const handleUpiProofSubmit = async (transactionId: string, screenshotUrl: string) => {
    setUpiModalOpen(false);
    const shippingAddr = lastValidatedAddr || getActiveAddress();
    executeOrderCreation('Pending Verification', {
      status: 'Pending',
      transactionId: transactionId || `UPI-${Date.now().toString().slice(-8)}`,
      screenshotUrl: screenshotUrl || '',
      uploadedAt: new Date().toISOString(),
    }, shippingAddr || undefined);
  };

  const handleUpiCancel = () => {
    setUpiModalOpen(false);
    setErrorMsg('❌ Transaction Failed or Canceled in UPI app. Your products remain saved in cart! Please try paying again or select Cash on Delivery.');
  };

  const executeOrderCreation = async (paymentStatus: any, paymentDetails?: any, customAddress?: Address) => {
    setSubmittingOrder(true);
    setErrorMsg('');
    try {
      const shippingAddr = customAddress || getActiveAddress()!;
      if (!shippingAddr) {
        throw new Error('Delivery address is missing. Please enter your address details.');
      }

      const orderNumber = `OM-${Date.now().toString().slice(-6)}`;

      const orderItems = cart.map((c) => ({
        productId: c.product.id,
        productName: c.product.name,
        productImage: c.product.images[0] || '',
        price: c.product.offerPrice || c.product.price,
        quantity: c.quantity,
        sku: c.product.sku,
      }));

      const finalPayable = finalTotal;

      const order = await createOrder({
        orderNumber,
        userId: currentUser?.uid || 'guest',
        userEmail: currentUser?.email || shippingAddr.email || 'customer@srivigneshwara.com',
        userName: shippingAddr.fullName,
        userPhone: shippingAddr.phone,
        items: orderItems,
        shippingAddress: shippingAddr,
        totalAmount: subtotal,
        discountAmount: discountAmount,
        couponCode: appliedCoupon?.code,
        shippingFee: calculatedShippingFee,
        finalAmount: finalPayable,
        paymentMethod,
        paymentStatus,
        paymentDetails,
        orderStatus: paymentMethod === 'COD' ? 'Pending' : 'Payment Pending',
      });

      clearCart();
      setCreatedOrder(order);
    } catch (err: any) {
      console.error('Order creation error:', err);
      setErrorMsg(err.message || 'Failed to place order. Please try again.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-950">Checkout</h1>
        <p className="text-xs text-amber-800 mt-1">
          Complete your delivery address and payment verification
        </p>
      </div>

      {!currentUser && (
        <div className="p-4 bg-amber-100/90 border border-amber-300 rounded-2xl flex items-center justify-between flex-wrap gap-3 shadow-xs">
          <div className="space-y-0.5">
            <h4 className="font-serif font-bold text-amber-950 text-xs sm:text-sm">⚡ Almost there! Please sign in to place your order.</h4>
            <p className="text-[11px] text-amber-900/90">
              Your cart items are safely saved. Sign in or create an account to save your delivery address and view live order tracking.
            </p>
          </div>
          <button
            onClick={onOpenAuth}
            className="px-5 py-2.5 bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95"
          >
            Sign In / Register
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Address & Payment Method */}
        <div className="lg:col-span-2 space-y-6">
          {/* Address Section */}
          <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-amber-100 pb-3">
              <h3 className="font-serif font-bold text-amber-950 text-base flex items-center gap-2">
                <MapPin className="w-5 h-5 text-amber-800" /> Delivery Address
              </h3>
              {!showAddressForm && (
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add New Address
                </button>
              )}
            </div>

            {/* Saved Addresses List */}
            {!showAddressForm && addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      selectedAddressId === addr.id
                        ? 'border-amber-800 bg-amber-50/60 shadow-xs'
                        : 'border-amber-200 bg-white hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-amber-950 text-xs">{addr.fullName}</span>
                      {selectedAddressId === addr.id && (
                        <CheckCircle2 className="w-4 h-4 text-amber-800" />
                      )}
                    </div>
                    <p className="text-xs text-amber-900/80">{addr.street}</p>
                    {addr.landmark && <p className="text-xs text-amber-800 font-medium">Landmark: {addr.landmark}</p>}
                    <p className="text-xs text-amber-900/80">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs font-mono font-semibold text-amber-950 mt-1">Phone: {addr.phone}</p>
                    {addr.alternatePhone && (
                      <p className="text-[11px] font-mono text-amber-800">Alt/WhatsApp: {addr.alternatePhone}</p>
                    )}
                    {addr.locationNotes && (
                      <p className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-1 rounded-md mt-1.5 font-sans">
                        📍 {addr.locationNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Address Input Form */}
            {showAddressForm && (
              <form onSubmit={handleSaveNewAddress} className="space-y-4 pt-2">
                <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                        <Navigation className="w-4 h-4 text-emerald-700 animate-pulse" /> Pin Live Location (For Easy Doorstep Delivery)
                      </span>
                      <p className="text-[11px] text-emerald-800">
                        Capture your exact doorstep location or paste a Google Maps link so our rider delivers directly to your door!
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleGetLiveLocation}
                        disabled={gettingLocation}
                        className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                      >
                        <Navigation className="w-4 h-4" />
                        <span>{gettingLocation ? 'Locating...' : 'Auto GPS Pin'}</span>
                      </button>
                      <a
                        href="https://www.google.com/maps"
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 bg-white hover:bg-emerald-100 text-emerald-900 font-bold rounded-xl text-xs flex items-center gap-1 border border-emerald-300 shadow-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Open Maps</span>
                      </a>
                    </div>
                  </div>

                  {/* Manual Google Maps Link or Coordinates Input */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-emerald-950">
                      🔗 Or Paste Google Maps Link / Coordinates (e.g. 16.5061, 80.6480 or https://maps.app.goo.gl/...)
                    </label>
                    <input
                      type="text"
                      placeholder="Paste Google Maps URL or 16.5062, 80.6480"
                      value={googleMapsUrl || ''}
                      onChange={(e) => handleManualMapsInput(e.target.value)}
                      className="w-full bg-white border border-emerald-300 rounded-xl p-2 text-xs text-emerald-950 focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                  </div>

                  {latitude && longitude && (
                    <div className="p-2 bg-white rounded-xl border border-emerald-200 text-xs flex items-center justify-between">
                      <span className="text-emerald-900 font-mono text-[11px]">
                        📍 GPS Captured: <strong>{latitude.toFixed(5)}, {longitude.toFixed(5)}</strong>
                      </span>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 underline flex items-center gap-1"
                      >
                        Preview Maps <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-amber-100/60 border border-amber-200 rounded-xl text-xs text-amber-950 font-medium flex items-center justify-between gap-2">
                  <span>📍 Deliveries are <strong>100% FREE all over Vijayawada</strong>. Please fill your address details below.</span>
                </div>

                {gpsMsg && (
                  <p className="text-xs font-bold text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200">
                    {gpsMsg}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mahesh Vutukuri"
                      value={newFullName}
                      onChange={(e) => setNewFullName(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">Primary Mobile Phone *</label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">WhatsApp / Alternate Phone (Optional)</label>
                    <input
                      type="tel"
                      placeholder="Alternate contact number"
                      value={newAltPhone}
                      onChange={(e) => setNewAltPhone(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">Email Address (Optional)</label>
                    <input
                      type="email"
                      placeholder="e.g. customer@example.com"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-amber-950 mb-1">Flat, House / Door No., Building & Street *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Door No. 28-10-12, Flat 302, Sai Heights, Besant Road"
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                  />
                </div>

                {/* Quick Vijayawada Area Selector */}
                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200/80 space-y-1.5">
                  <label className="block text-xs font-bold text-amber-950">
                    ⚡ Quick Select Vijayawada Area (1-Click Auto Fill):
                  </label>
                  <select
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const area = VIJAYAWADA_AREAS.find((a) => a.name === e.target.value);
                      if (area) handleSelectVijayawadaArea(area);
                    }}
                    value={newLandmark && VIJAYAWADA_AREAS.some((a) => a.name === newLandmark) ? newLandmark : ''}
                    className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs font-semibold text-amber-950 focus:outline-hidden"
                  >
                    <option value="">-- Choose Your Vijayawada Neighborhood / Area --</option>
                    {VIJAYAWADA_AREAS.map((area) => (
                      <option key={area.name} value={area.name}>
                        {area.name} - Pin {area.pincode}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">Vijayawada Area / Landmark *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Near Benz Circle / Kanaka Durga Temple / Eluru Rd"
                      value={newLandmark}
                      onChange={(e) => setNewLandmark(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">City / Location *</label>
                    <input
                      type="text"
                      required
                      placeholder="Vijayawada"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">State *</label>
                    <input
                      type="text"
                      required
                      placeholder="Andhra Pradesh"
                      value={newState}
                      onChange={(e) => setNewState(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">Pincode *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 520002"
                      value={newPincode}
                      onChange={(e) => setNewPincode(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">Delivery Directions / Notes for Rider</label>
                    <input
                      type="text"
                      placeholder="e.g. Call before arrival / Ring doorbell at Gate 2"
                      value={newLocationNotes}
                      onChange={(e) => setNewLocationNotes(e.target.value)}
                      className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-amber-800 text-white font-bold rounded-xl text-xs hover:bg-amber-900 transition-colors shadow-sm"
                  >
                    Save Address
                  </button>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-5 py-2.5 bg-stone-200 text-amber-950 font-bold rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Payment Method Section */}
          <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-amber-950 text-base border-b border-amber-100 pb-3 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-amber-800" /> Payment Option
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* UPI QR Payment */}
              <div
                onClick={() => setPaymentMethod('UPI_QR')}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-2 ${
                  paymentMethod === 'UPI_QR'
                    ? 'border-amber-800 bg-amber-50/70 shadow-xs'
                    : 'border-amber-200 bg-white hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-amber-800" />
                    <span className="font-bold text-amber-950 text-xs">UPI QR Code & Online</span>
                  </div>
                  {paymentMethod === 'UPI_QR' && <CheckCircle2 className="w-4 h-4 text-amber-800" />}
                </div>
                <p className="text-[11px] text-amber-900/80">
                  Pay instantly using Google Pay, PhonePe, Paytm or any UPI app with zero extra charges.
                </p>
                <span className="inline-block bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Recommended
                </span>
              </div>

              {/* Cash on Delivery */}
              <div
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-2 ${
                  paymentMethod === 'COD'
                    ? 'border-amber-800 bg-amber-50/70 shadow-xs'
                    : 'border-amber-200 bg-white hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-amber-800" />
                    <span className="font-bold text-amber-950 text-xs">Cash on Delivery (COD)</span>
                  </div>
                  {paymentMethod === 'COD' && <CheckCircle2 className="w-4 h-4 text-amber-800" />}
                </div>
                <p className="text-[11px] text-amber-900/80">
                  Pay cash upon delivery with zero extra charges.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Summary & Place Order */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-amber-950 text-base border-b border-amber-100 pb-3">
              Order Products ({cart.length})
            </h3>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cart.map((c) => (
                <div key={c.product.id} className="flex items-center gap-3 text-xs">
                  <img
                    src={c.product.images[0]}
                    alt={c.product.name}
                    className="w-12 h-12 object-cover rounded-lg bg-amber-50 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-amber-950 truncate">{c.product.name}</p>
                    <p className="text-amber-800 text-[10px]">
                      Qty: {c.quantity} × ₹{(c.product.offerPrice || c.product.price).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-amber-100 pt-3 space-y-2 text-xs text-amber-900">
              <div className="flex justify-between">
                <span>Products Total</span>
                <span className="font-bold text-amber-950">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon Discount</span>
                  <span>- ₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Packaging & Shipping</span>
                <span className="font-bold text-amber-950">
                  {calculatedShippingFee === 0 ? 'FREE' : `₹${calculatedShippingFee}`}
                </span>
              </div>

              <div className="pt-3 border-t border-amber-100 flex justify-between items-baseline">
                <span className="text-sm font-bold text-amber-950">Total Amount</span>
                <span className="text-xl font-extrabold text-amber-950 font-sans">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrderClick}
              disabled={submittingOrder}
              className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3.5 rounded-xl shadow-md text-xs sm:text-sm transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <ShieldCheck className="w-4 h-4" />
              {paymentMethod === 'UPI_QR' ? 'Proceed to UPI Scan & Pay' : 'Confirm Cash on Delivery Order'}
            </button>
          </div>
        </div>
      </div>

      {/* UPI QR Payment Modal */}
      <UpiQrModal
        isOpen={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        orderNumber={`OM-${Date.now().toString().slice(-6)}`}
        totalAmount={finalTotal}
        settings={settings}
        onSubmitProof={handleUpiProofSubmit}
        onCancelPayment={handleUpiCancel}
      />
    </div>
  );
};
