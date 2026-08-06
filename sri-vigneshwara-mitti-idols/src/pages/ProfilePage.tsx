import React, { useState } from 'react';
import {
  User,
  MapPin,
  Plus,
  Trash2,
  Heart,
  ShoppingBag,
  Navigation,
  ExternalLink,
  Gift,
  Share2,
  Copy,
  Check,
  Sparkles,
  Percent,
  Award,
  Send,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Address } from '../types';

interface ProfilePageProps {
  onNavigate: (tab: string) => void;
  onOpenAuth: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate, onOpenAuth }) => {
  const { currentUser, userProfile, updateAddresses, logout } = useAuth();
  const { wishlist } = useCart();
  const [showAddForm, setShowAddForm] = useState(false);

  const [fullName, setFullName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [altPhone, setAltPhone] = useState('');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('Vijayawada');
  const [state, setState] = useState('Andhra Pradesh');
  const [pincode, setPincode] = useState('');
  const [locationNotes, setLocationNotes] = useState('');
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [googleMapsUrl, setGoogleMapsUrl] = useState<string | undefined>(undefined);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [gpsMsg, setGpsMsg] = useState('');

  // Referral states & helpers
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);

  const rawName = userProfile?.displayName || currentUser?.email?.split('@')[0] || currentUser?.uid || 'DEVOTEE';
  const userUniquePart = rawName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const referralCode = `GANESH-${userUniquePart || '108'}`;
  const referralLink = typeof window !== 'undefined' ? `${window.location.origin}/?ref=${referralCode}` : `https://srivigneshwaramittiidols.com/?ref=${referralCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleCopyCouponCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(code);
    setTimeout(() => setCopiedCoupon(null), 3000);
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Sri Vigneshwara Mitti Idols - 10% Off Referral Discount',
          text: `Namaste! 🙏 Order pure eco-friendly Mitti Ganesh idols with 10% OFF using my referral link or code ${referralCode}!`,
          url: referralLink,
        });
      } catch (e) {
        /* ignore user cancel */
      }
    } else {
      handleCopyLink();
    }
  };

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

      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.address) {
            const addr = data.address;
            const road = addr.road || addr.suburb || addr.neighbourhood || '';
            const postcode = addr.postcode || '';
            if (road && !street) setStreet(road);
            if (!landmark && (addr.suburb || addr.neighbourhood)) setLandmark(addr.suburb || addr.neighbourhood);
            if (postcode && !pincode) setPincode(postcode);
          }
        })
        .catch(() => {});
    };

    navigator.geolocation.getCurrentPosition(
      capturePosition,
      (err1) => {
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

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-amber-950">User Profile</h2>
        <p className="text-xs text-amber-800">Please sign in to manage your profile and saved delivery addresses.</p>
        <button
          onClick={onOpenAuth}
          className="px-6 py-2.5 bg-amber-800 text-white font-bold rounded-xl text-xs"
        >
          Sign In
        </button>
      </div>
    );
  }

  const addresses = userProfile?.addresses || [];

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
    setLandmark(area.name);
    setCity('Vijayawada');
    setState('Andhra Pradesh');
    setPincode(area.pincode);
    setGpsMsg(`✅ Selected Area: ${area.name}, Vijayawada (${area.pincode})`);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const mapsUrl = googleMapsUrl || (latitude && longitude ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}` : undefined);
    const newAddr: Address = {
      id: `addr_${Date.now()}`,
      fullName: fullName.trim(),
      phone: phone.trim(),
      alternatePhone: altPhone.trim(),
      email: email.trim(),
      street: street.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      locationNotes: locationNotes.trim(),
      latitude,
      longitude,
      googleMapsUrl: mapsUrl,
      isDefault: addresses.length === 0,
    };
    const updated = [...addresses, newAddr];
    await updateAddresses(updated);
    setShowAddForm(false);
    setStreet('');
    setLandmark('');
    setLocationNotes('');
    setLatitude(undefined);
    setLongitude(undefined);
    setGoogleMapsUrl(undefined);
    setGpsMsg('');
  };

  const handleDeleteAddress = async (id: string) => {
    const updated = addresses.filter((a) => a.id !== id);
    await updateAddresses(updated);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* User Header */}
      <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-amber-800 text-white flex items-center justify-center font-bold text-2xl">
            {userProfile?.displayName?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="text-xl font-serif font-bold text-amber-950">
              {userProfile?.displayName || 'Customer Account'}
            </h1>
            <p className="text-xs text-amber-800 font-mono">{currentUser.email}</p>
            <span className="inline-block mt-1 text-[10px] uppercase font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
              Role: {userProfile?.role || 'Customer'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('orders')}
            className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold rounded-xl text-xs flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4 text-amber-800" /> My Orders
          </button>

          <button
            onClick={() => logout()}
            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl text-xs"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Refer a Friend & Earn Devotional Rewards Section */}
      <div className="bg-gradient-to-br from-amber-900 via-amber-950 to-orange-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-amber-500/30">
        {/* Background decorative glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-500/20 pb-5">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold font-mono tracking-wider text-amber-300 uppercase bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/30">
                <Gift className="w-3.5 h-3.5 text-amber-400" /> Devotee Referral Program
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100 flex items-center gap-2">
                Refer a Friend & Earn Rewards
              </h2>
              <p className="text-xs text-amber-200/90 max-w-xl leading-relaxed">
                Invite fellow devotees to order pure, eco-friendly Mitti Ganesh idols. Give them{' '}
                <strong className="text-amber-300">10% OFF</strong> their first booking, and receive a{' '}
                <strong className="text-amber-300">₹250 SANCTIFIED DISCOUNT</strong> code when they complete an order!
              </p>
            </div>

            {/* Impact Badges */}
            <div className="flex items-center gap-3 self-start sm:self-auto bg-amber-900/60 backdrop-blur-xs p-3 rounded-2xl border border-amber-500/30 shrink-0">
              <div className="text-center px-2">
                <span className="text-lg font-extrabold text-amber-300 block font-mono">3</span>
                <span className="text-[10px] text-amber-200 uppercase tracking-wider font-semibold">Invited</span>
              </div>
              <div className="w-px h-8 bg-amber-500/30" />
              <div className="text-center px-2">
                <span className="text-lg font-extrabold text-amber-300 block font-mono">2</span>
                <span className="text-[10px] text-amber-200 uppercase tracking-wider font-semibold">Orders</span>
              </div>
              <div className="w-px h-8 bg-amber-500/30" />
              <div className="text-center px-2">
                <span className="text-lg font-extrabold text-amber-300 block font-mono">₹500</span>
                <span className="text-[10px] text-amber-200 uppercase tracking-wider font-semibold">Earned</span>
              </div>
            </div>
          </div>

          {/* Referral Link & Code Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Unique Link Input Box */}
            <div className="md:col-span-2 bg-stone-900/80 p-4 rounded-2xl border border-amber-500/30 space-y-2">
              <label className="text-xs font-bold text-amber-300 flex items-center justify-between">
                <span>🔗 Your Unique Devotee Referral Link</span>
                {copiedLink && (
                  <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 animate-pulse">
                    <CheckCircle2 className="w-3 h-3" /> Copied to Clipboard!
                  </span>
                )}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={referralLink}
                  className="w-full bg-stone-950/80 border border-amber-500/30 text-amber-100 rounded-xl px-3 py-2 text-xs font-mono select-all focus:outline-hidden"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shrink-0 transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>
            </div>

            {/* Coupon Code Box */}
            <div className="bg-stone-900/80 p-4 rounded-2xl border border-amber-500/30 space-y-2">
              <label className="text-xs font-bold text-amber-300 flex items-center justify-between">
                <span>🏷️ Your Referral Code</span>
                {copiedCode && (
                  <span className="text-[10px] text-emerald-400 font-bold">Copied!</span>
                )}
              </label>
              <div className="flex items-center gap-2">
                <span className="w-full bg-stone-950/80 border border-amber-500/30 text-amber-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-center tracking-wider truncate">
                  {referralCode}
                </span>
                <button
                  onClick={() => handleCopyCode(referralCode)}
                  className="p-2 bg-amber-700/80 hover:bg-amber-600 text-white rounded-xl text-xs shrink-0 transition-colors cursor-pointer"
                  title="Copy Referral Code"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Share Action Buttons */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-amber-200 block">🚀 Share Instantly With Devotees:</span>
            <div className="flex flex-wrap items-center gap-3">
              {/* WhatsApp Share */}
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  `Namaste! 🙏 Order pure eco-friendly Mitti Ganesh idols from Sri Vigneshwara Mitti Idols Vijayawada. Use my referral link to get 10% OFF on your idol booking:\n\n${referralLink}\n\nReferral Coupon Code: ${referralCode}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md active:scale-95"
              >
                <Send className="w-4 h-4" /> Share on WhatsApp
              </a>

              {/* Mailto Share */}
              <a
                href={`mailto:?subject=${encodeURIComponent(
                  'Special 10% Discount on Eco-Friendly Ganesh Idols'
                )}&body=${encodeURIComponent(
                  `Namaste!\n\nI am sharing a special 10% discount on pure Mitti Ganesh idols from Sri Vigneshwara Mitti Idols Vijayawada.\n\nUse my referral link: ${referralLink}\nCoupon Code: ${referralCode}\n\nBlessings!`
                )}`}
                className="px-4 py-2.5 bg-amber-800 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md active:scale-95"
              >
                <Share2 className="w-4 h-4" /> Send via Email
              </a>

              {/* Native Mobile Share */}
              <button
                onClick={handleNativeShare}
                className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-amber-200 font-bold rounded-xl text-xs flex items-center gap-2 border border-amber-500/30 transition-all active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" /> More Share Options
              </button>
            </div>
          </div>

          {/* Unlocked Reward Coupons Grid */}
          <div className="pt-4 border-t border-amber-500/20 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> Your Active Devotee Reward Coupons
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Coupon 1 */}
              <div className="bg-stone-900/90 p-4 rounded-2xl border border-amber-500/30 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-lg border border-amber-500/40">
                      DEVOTEE10
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      10% OFF
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-200/80">
                    Welcome discount for your referred friends on any idol booking.
                  </p>
                </div>
                <button
                  onClick={() => handleCopyCouponCode('DEVOTEE10')}
                  className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 text-white font-bold rounded-xl text-xs shrink-0 transition-colors cursor-pointer"
                >
                  {copiedCoupon === 'DEVOTEE10' ? 'Copied' : 'Copy'}
                </button>
              </div>

              {/* Coupon 2 */}
              <div className="bg-stone-900/90 p-4 rounded-2xl border border-amber-500/30 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-lg border border-amber-500/40">
                      REFER250
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      ₹250 OFF
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-200/80">
                    Sanctified reward coupon for orders over ₹999.
                  </p>
                </div>
                <button
                  onClick={() => handleCopyCouponCode('REFER250')}
                  className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 text-white font-bold rounded-xl text-xs shrink-0 transition-colors cursor-pointer"
                >
                  {copiedCoupon === 'REFER250' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Delivery Addresses */}
      <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-amber-100 pb-3">
          <h3 className="font-serif font-bold text-amber-950 text-base flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-800" /> Saved Delivery Addresses
          </h3>
          {!showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
          )}
        </div>

        {addresses.length === 0 && !showAddForm && (
          <p className="text-xs text-amber-800 italic">No saved addresses yet. Add one for quick checkout.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 relative">
              <button
                onClick={() => handleDeleteAddress(addr.id)}
                className="absolute top-3 right-3 text-red-600 hover:text-red-800 p-1"
                title="Delete Address"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <p className="font-bold text-amber-950 text-xs">{addr.fullName}</p>
              <p className="text-xs text-amber-900/80 mt-0.5">{addr.street}</p>
              {addr.landmark && <p className="text-xs text-amber-800 font-medium">Landmark: {addr.landmark}</p>}
              <p className="text-xs text-amber-900/80">
                {addr.city}, {addr.state} - {addr.pincode}
              </p>
              <p className="text-xs font-mono text-amber-950 font-bold mt-1">Phone: {addr.phone}</p>
              {addr.alternatePhone && (
                <p className="text-[11px] font-mono text-amber-800">Alt/WhatsApp: {addr.alternatePhone}</p>
              )}
              {addr.locationNotes && (
                <p className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-1 rounded-md mt-1.5">
                  📍 {addr.locationNotes}
                </p>
              )}
            </div>
          ))}
        </div>

        {showAddForm && (
          <form onSubmit={handleAddAddress} className="space-y-4 pt-4 border-t border-amber-100">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-amber-950 text-xs">Add New Delivery Address (Vijayawada)</h4>
            </div>

            {gpsMsg && (
              <p className="text-xs font-bold text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200">
                {gpsMsg}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">Primary Mobile Phone *</label>
                <input
                  type="tel"
                  required
                  placeholder="Primary Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">WhatsApp / Alternate Phone</label>
                <input
                  type="tel"
                  placeholder="WhatsApp or Alt Number"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-amber-950 mb-1">Flat, House / Door No., Building, Street *</label>
              <input
                type="text"
                required
                placeholder="Door No. 28-10-12, Flat 302, Street Name"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
              />
            </div>

            {/* Live GPS Pin Component */}
            <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-emerald-700 animate-pulse" /> Pin Live Location (For Delivery Rider)
                  </span>
                  <p className="text-[11px] text-emerald-800">
                    Capture your precise doorstep GPS location or paste a Google Maps link!
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGetLiveLocation}
                    disabled={gettingLocation}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs active:scale-95 transition-all cursor-pointer"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>{gettingLocation ? 'Locating...' : 'Auto GPS Pin'}</span>
                  </button>
                  <a
                    href="https://www.google.com/maps"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 font-bold rounded-xl text-xs flex items-center gap-1 border border-emerald-300 shadow-xs"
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

            {/* Quick Vijayawada Area Selector */}
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200/80 space-y-1">
              <label className="block text-[11px] font-bold text-amber-950">
                ⚡ Select Vijayawada Neighborhood (1-Click Auto Fill):
              </label>
              <select
                onChange={(e) => {
                  if (!e.target.value) return;
                  const area = VIJAYAWADA_AREAS.find((a) => a.name === e.target.value);
                  if (area) handleSelectVijayawadaArea(area);
                }}
                value={landmark && VIJAYAWADA_AREAS.some((a) => a.name === landmark) ? landmark : ''}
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
                <label className="block text-[11px] font-bold text-amber-950 mb-1">Vijayawada Area / Landmark *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Near Benz Circle / Kanaka Durga Temple"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">City *</label>
                <input
                  type="text"
                  required
                  placeholder="Vijayawada"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">State *</label>
                <input
                  type="text"
                  required
                  placeholder="Andhra Pradesh"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 520002"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">Delivery Directions / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Ring bell at main gate"
                  value={locationNotes}
                  onChange={(e) => setLocationNotes(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="px-6 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs transition-colors"
              >
                Save Address
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-5 py-2 bg-stone-200 text-stone-700 font-bold rounded-xl text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
