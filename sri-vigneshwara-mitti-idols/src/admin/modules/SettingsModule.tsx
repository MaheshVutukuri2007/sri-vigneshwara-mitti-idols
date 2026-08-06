import React, { useEffect, useState } from 'react';
import { Settings, Save, CheckCircle2, MessageSquare, ShieldCheck, QrCode, Upload, Building2, CreditCard } from 'lucide-react';
import { StoreSettings } from '../../types';
import { getStoreSettings, updateStoreSettings } from '../../services/db';

export const SettingsModule: React.FC = () => {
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
    whatsappApiKey: '',
    whatsappPhoneNumberId: '',
    shippingFee: 0,
    freeShippingThreshold: 0,
    codFee: 0,
    deliveryNotice: '🚚 100% FREE Express Doorstep Delivery All Over Vijayawada! Eco-friendly shockproof crates included.',
  });

  const [savedMsg, setSavedMsg] = useState('');
  const [testWhatsappMsg, setTestWhatsappMsg] = useState('');

  useEffect(() => {
    getStoreSettings().then((res) => {
      if (res) setSettings(res);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStoreSettings(settings);
    setSavedMsg('Store & WhatsApp configurations saved successfully!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleTestWhatsapp = () => {
    setTestWhatsappMsg('WhatsApp API notification trigger simulated! Message template sent.');
    setTimeout(() => setTestWhatsappMsg(''), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-serif font-bold text-amber-950">Store & WhatsApp Settings</h1>
        <p className="text-xs text-amber-800">
          Configure UPI QR VPA details, GPay/PhonePe numbers, WhatsApp Business API credentials & fees
        </p>
      </div>

      {savedMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{savedMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Website Logo Configuration */}
        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-amber-100 pb-2">
            <h3 className="font-serif font-bold text-amber-950 text-base flex items-center gap-2">
              <Upload className="w-5 h-5 text-amber-800" /> Website Custom Logo (Optional)
            </h3>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              {settings.customLogoUrl ? 'Custom Logo Active' : 'Default ॐ Logo Active'}
            </span>
          </div>

          <p className="text-xs text-amber-900/80 leading-relaxed">
            Upload a custom brand logo image to display across the website header, footer, and login modals. If you don't upload a custom logo, the website will keep the clean default traditional ॐ branding.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-amber-50/60 rounded-2xl border border-amber-200">
            {settings.customLogoUrl ? (
              <div className="relative group flex-shrink-0">
                <img
                  src={settings.customLogoUrl}
                  alt="Custom Website Logo"
                  className="w-28 h-28 object-contain rounded-2xl border-2 border-amber-400/80 bg-white p-2 shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, customLogoUrl: '' })}
                  className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1.5 text-xs font-bold shadow-md hover:bg-red-700 transition-colors"
                  title="Remove Custom Logo (revert to default ॐ)"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="w-28 h-28 bg-stone-100 rounded-2xl border-2 border-dashed border-amber-300 flex flex-col items-center justify-center text-stone-500 text-center p-2 flex-shrink-0">
                <div className="w-10 h-10 rounded-xl bg-amber-800 text-amber-100 flex items-center justify-center font-bold text-xl mb-1 shadow-xs">
                  ॐ
                </div>
                <span className="text-[10px] font-bold text-amber-950">Default ॐ Logo</span>
              </div>
            )}

            <div className="flex-1 space-y-3 w-full">
              <div>
                <label className="block font-bold text-amber-950 text-xs mb-1">
                  Upload Logo File from Gallery / Computer:
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setSettings({ ...settings, customLogoUrl: reader.result as string });
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="block w-full text-xs text-stone-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-amber-800 file:text-white hover:file:bg-amber-900 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Or Paste Direct Image URL:
                </label>
                <input
                  type="text"
                  placeholder="e.g. https://example.com/logo.png"
                  value={settings.customLogoUrl || ''}
                  onChange={(e) => setSettings({ ...settings, customLogoUrl: e.target.value })}
                  className="w-full bg-white border border-amber-200 rounded-xl p-2 text-xs font-mono"
                />
              </div>

              {settings.customLogoUrl && (
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, customLogoUrl: '' })}
                  className="text-xs font-bold text-red-700 hover:text-red-800 underline inline-flex items-center gap-1 transition-colors"
                >
                  <span>✕ Remove Custom Logo & Keep Default ॐ Branding</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* UPI Payment Configuration */}
        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-amber-950 text-base flex items-center gap-2 border-b border-amber-100 pb-2">
            <QrCode className="w-5 h-5 text-amber-800" /> UPI QR & Merchant Accounts
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-amber-950 mb-1">Merchant UPI VPA ID *</label>
              <input
                type="text"
                required
                value={settings.upiVpa}
                onChange={(e) => setSettings({ ...settings, upiVpa: e.target.value })}
                placeholder="e.g. yourname@upi or phone@ybl"
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-amber-950 mb-1">UPI Payee Business Name *</label>
              <input
                type="text"
                required
                value={settings.upiName}
                onChange={(e) => setSettings({ ...settings, upiName: e.target.value })}
                placeholder="e.g. Sri Vigneshwara Mitti Idols Store"
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-amber-950 mb-1">Google Pay Number</label>
              <input
                type="text"
                value={settings.gpayNumber}
                onChange={(e) => setSettings({ ...settings, gpayNumber: e.target.value })}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-amber-950 mb-1">PhonePe Number</label>
              <input
                type="text"
                value={settings.phonepeNumber}
                onChange={(e) => setSettings({ ...settings, phonepeNumber: e.target.value })}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-amber-950 mb-1">Paytm Number</label>
              <input
                type="text"
                value={settings.paytmNumber}
                onChange={(e) => setSettings({ ...settings, paytmNumber: e.target.value })}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-mono"
              />
            </div>
          </div>

          {/* Custom QR Code Image Upload */}
          <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-3">
            <label className="block font-bold text-amber-950 text-xs">
              📸 Custom QR Code Image (Optional - Overrides auto-generated QR):
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {settings.qrImageUrl ? (
                <div className="relative group">
                  <img
                    src={settings.qrImageUrl}
                    alt="Custom Store QR"
                    className="w-24 h-24 object-contain rounded-lg border border-amber-300 bg-white p-1"
                  />
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, qrImageUrl: '' })}
                    className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 text-[10px] font-bold shadow-md hover:bg-red-700"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="w-24 h-24 bg-stone-100 rounded-lg border border-dashed border-stone-300 flex items-center justify-center text-stone-400 text-[10px] text-center p-2">
                  No Custom QR
                </div>
              )}

              <div className="flex-1 space-y-2 w-full">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setSettings({ ...settings, qrImageUrl: reader.result as string });
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="block w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-amber-800 file:text-white hover:file:bg-amber-900 cursor-pointer"
                />
                <p className="text-[10px] text-amber-800/80">
                  Upload your Google Pay / PhonePe / Paytm / Bank Business QR image directly from your phone gallery.
                </p>
              </div>
            </div>
          </div>

          {/* Direct Bank Transfer Details */}
          <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
            <h4 className="font-bold text-amber-950 text-xs flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-amber-800" /> Direct Bank Account Transfer Details (Optional)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Bank Name</label>
                <input
                  type="text"
                  placeholder="e.g. State Bank of India / HDFC"
                  value={settings.bankName || ''}
                  onChange={(e) => setSettings({ ...settings, bankName: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Account Holder Name</label>
                <input
                  type="text"
                  placeholder="e.g. Mahesh Vutukuri"
                  value={settings.bankAccountHolder || ''}
                  onChange={(e) => setSettings({ ...settings, bankAccountHolder: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Account Number</label>
                <input
                  type="text"
                  placeholder="e.g. 384729103847"
                  value={settings.bankAccountNumber || ''}
                  onChange={(e) => setSettings({ ...settings, bankAccountNumber: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">IFSC Code</label>
                <input
                  type="text"
                  placeholder="e.g. SBIN0001234"
                  value={settings.bankIfsc || ''}
                  onChange={(e) => setSettings({ ...settings, bankIfsc: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs font-mono uppercase"
                />
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Business API Integration */}
        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-amber-100 pb-2">
            <h3 className="font-serif font-bold text-amber-950 text-base flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-700" /> WhatsApp Business API Integration
            </h3>
            <label className="flex items-center gap-2 font-bold text-emerald-800">
              <input
                type="checkbox"
                checked={settings.whatsappApiEnabled}
                onChange={(e) => setSettings({ ...settings, whatsappApiEnabled: e.target.checked })}
              />
              Enable Notifications
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-amber-950 mb-1">Business WhatsApp Number</label>
              <input
                type="text"
                value={settings.whatsappBusinessNumber}
                onChange={(e) => setSettings({ ...settings, whatsappBusinessNumber: e.target.value })}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-amber-950 mb-1">WhatsApp Phone Number ID</label>
              <input
                type="text"
                placeholder="Meta Graph Phone Number ID"
                value={settings.whatsappPhoneNumberId || ''}
                onChange={(e) => setSettings({ ...settings, whatsappPhoneNumberId: e.target.value })}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-amber-950 mb-1">API Token / Secret Key</label>
            <input
              type="password"
              placeholder="System User Permanent Token"
              value={settings.whatsappApiKey || ''}
              onChange={(e) => setSettings({ ...settings, whatsappApiKey: e.target.value })}
              className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 font-mono"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={handleTestWhatsapp}
              className="px-4 py-2 bg-emerald-700 text-white font-bold rounded-xl text-xs hover:bg-emerald-800"
            >
              Send Test Template Trigger
            </button>
            {testWhatsappMsg && <span className="text-emerald-700 font-bold">{testWhatsappMsg}</span>}
          </div>
        </div>

        {/* Shipping & COD Fees */}
        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-amber-950 text-base border-b border-amber-100 pb-2">
            Shipping & COD Handling Rules
          </h3>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-amber-950 mb-1">Base Shipping Fee (₹)</label>
              <input
                type="number"
                value={settings.shippingFee}
                onChange={(e) => setSettings({ ...settings, shippingFee: Number(e.target.value) })}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="block font-bold text-amber-950 mb-1">Free Delivery Min (₹)</label>
              <input
                type="number"
                value={settings.freeShippingThreshold}
                onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-amber-950 mb-1">COD Fee (₹) [0 = Free COD]</label>
              <input
                type="number"
                value={settings.codFee || 0}
                onChange={(e) => setSettings({ ...settings, codFee: Number(e.target.value) })}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-bold"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3.5 rounded-xl shadow-md text-sm flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" /> Save All Configurations
        </button>
      </form>
    </div>
  );
};
