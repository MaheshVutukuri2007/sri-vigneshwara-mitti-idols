import React, { useEffect, useState } from 'react';
import { Tag, Plus, Trash2, Edit2, X } from 'lucide-react';
import { Coupon } from '../../types';
import { getCoupons, saveCoupon, deleteCoupon } from '../../services/db';

export const CouponsModule: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrderAmount, setMinOrderAmount] = useState<number | ''>(0);
  const [maxDiscountAmount, setMaxDiscountAmount] = useState<number | ''>('');

  const loadCoupons = async () => {
    const res = await getCoupons();
    setCoupons(res);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const openNewCouponModal = () => {
    setEditingCouponId(null);
    setCode('GANESH15');
    setDiscountType('percentage');
    setDiscountValue(15);
    setMinOrderAmount(0);
    setMaxDiscountAmount('');
    setModalOpen(true);
  };

  const openEditCouponModal = (coupon: Coupon) => {
    setEditingCouponId(coupon.id);
    setCode(coupon.code);
    setDiscountType(coupon.discountType);
    setDiscountValue(coupon.discountValue);
    setMinOrderAmount(coupon.minOrderAmount ?? 0);
    setMaxDiscountAmount(coupon.maxDiscountAmount ?? '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCoupon({
      id: editingCouponId || undefined,
      code: code.toUpperCase().trim(),
      discountType,
      discountValue: Number(discountValue) || 0,
      minOrderAmount: minOrderAmount === '' ? 0 : Number(minOrderAmount),
      maxDiscountAmount: maxDiscountAmount !== '' ? Number(maxDiscountAmount) : undefined,
      expiryDate: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString(),
      isActive: true,
    });
    setModalOpen(false);
    loadCoupons();
  };

  const handleDelete = async (id: string) => {
    await deleteCoupon(id);
    loadCoupons();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-amber-950">Coupons & Promo Codes</h1>
          <p className="text-xs text-amber-800">Create & manage discount coupons for promotions</p>
        </div>
        <button
          onClick={openNewCouponModal}
          className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-amber-200/80 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-amber-100/60 border-b border-amber-200 text-amber-950 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3">Coupon Code</th>
              <th className="p-3">Discount</th>
              <th className="p-3">Min Order Value</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-mono font-bold text-amber-950 text-sm">{c.code}</td>
                <td className="p-3 font-bold text-emerald-800">
                  {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                </td>
                <td className="p-3 font-medium">₹{c.minOrderAmount ?? 0}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                    Active
                  </span>
                </td>
                <td className="p-3 text-right space-x-1">
                  <button
                    onClick={() => openEditCouponModal(c)}
                    className="p-1.5 text-amber-800 hover:bg-amber-100 rounded-lg transition-colors"
                    title="Edit Coupon"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Coupon"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-amber-800/80 font-medium">
                  No coupons found. Click "Create Coupon" to add one!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-200 relative">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-amber-900 hover:text-amber-950">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-serif font-bold text-amber-950 mb-4">
              {editingCouponId ? 'Edit Coupon Code' : 'New Coupon Code'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-amber-950 mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. GANESH10"
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 font-mono uppercase font-bold text-amber-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e: any) => setDiscountType(e.target.value)}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-semibold text-amber-950"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Value</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value === '' ? ('' as any) : Number(e.target.value))}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-bold text-amber-950"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-amber-950 mb-1">Min Order Value (₹)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0 for no minimum order limit"
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-bold text-amber-950"
                />
                <p className="text-[10px] text-amber-800/80 mt-1">
                  Set to 0 if there is no minimum order requirement.
                </p>
              </div>
              <button
                type="submit"
                className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3 rounded-xl shadow-md transition-colors"
              >
                {editingCouponId ? 'Save Changes' : 'Create Coupon'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
