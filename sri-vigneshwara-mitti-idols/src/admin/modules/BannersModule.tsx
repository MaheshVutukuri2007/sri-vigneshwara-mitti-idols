import React, { useEffect, useState } from 'react';
import { Image, Plus, Edit, Trash2, X } from 'lucide-react';
import { Banner } from '../../types';
import { getBanners, saveBanner, deleteBanner } from '../../services/db';
import { ImageUploader } from '../../components/ImageUploader';

export const BannersModule: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Partial<Banner> | null>(null);

  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('/shop');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [showTextOverlay, setShowTextOverlay] = useState(false);

  const loadBanners = async () => {
    const res = await getBanners();
    setBanners(res);
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const openAddModal = () => {
    setEditingBanner(null);
    setTitle('');
    setImageUrl('');
    setTargetUrl('/shop');
    setDisplayOrder(banners.length + 1);
    setShowTextOverlay(false);
    setModalOpen(true);
  };

  const openEditModal = (b: Banner) => {
    setEditingBanner(b);
    setTitle(b.title);
    setImageUrl(b.imageUrl);
    setTargetUrl(b.targetUrl || '/shop');
    setDisplayOrder(b.displayOrder || 1);
    setShowTextOverlay(!!b.showTextOverlay);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBanner({
      id: editingBanner?.id,
      title: title.trim() || 'Festival Offer Banner',
      imageUrl: imageUrl,
      targetUrl: targetUrl.trim() || '/shop',
      displayOrder: Number(displayOrder),
      showTextOverlay,
      isActive: true,
    });
    setModalOpen(false);
    loadBanners();
  };

  const handleDelete = async (id: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
    await deleteBanner(id);
    loadBanners();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-amber-950">Home Banners & Sliders</h1>
          <p className="text-xs text-amber-800">Add and manage promotional carousel banners displayed on the homepage hero section</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl border border-amber-200 overflow-hidden shadow-xs space-y-2">
            <div className="w-full aspect-[1920/400] bg-black flex items-center justify-center p-1 relative border-b border-amber-900/30">
              {b.imageUrl ? (
                <img
                  src={b.imageUrl}
                  alt={b.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <div className="text-amber-200/60 text-xs font-mono">No Image Uploaded</div>
              )}
              <span className="absolute bottom-2 right-2 bg-black/80 text-amber-200 font-mono text-[9px] px-2 py-0.5 rounded-md backdrop-blur-xs border border-amber-500/30">
                Website Hero Banner 1920×400
              </span>
            </div>
            <div className="p-4 flex justify-between items-center text-xs">
              <div>
                <h3 className="font-bold text-amber-950 text-sm">{b.title}</h3>
                <span className="text-[10px] text-amber-800 font-mono">Link: {b.targetUrl}</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-stone-500 font-bold">Order #{b.displayOrder}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.showTextOverlay ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'}`}>
                    {b.showTextOverlay ? 'Text Overlay Enabled' : 'Full Clear Image (No Text)'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => openEditModal(b)} className="p-2 text-amber-800 hover:bg-amber-100 rounded-lg">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(b.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {banners.length === 0 && (
          <div className="col-span-full py-12 text-center bg-amber-50/50 rounded-2xl border border-dashed border-amber-300">
            <Image className="w-10 h-10 text-amber-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-amber-950">No homepage banners added yet</p>
            <p className="text-xs text-amber-800 mb-4">Add your first promotional banner to showcase on the homepage</p>
            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-amber-800 text-white text-xs font-bold rounded-xl"
            >
              Add Banner Now
            </button>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-200 relative">
            <button onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-amber-900">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-serif font-bold text-amber-950 mb-4">
              {editingBanner ? 'Edit Home Banner' : 'New Home Banner'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-amber-950 mb-1">Banner Name / Internal Label *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Eco-Friendly Clay Ganesh Collection 2026"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5"
                />
              </div>

              <div>
                <ImageUploader
                  images={imageUrl ? [imageUrl] : []}
                  onChange={(imgs) => setImageUrl(imgs[0] || '')}
                  multiple={false}
                  label="Website Hero Banner Artwork (1920 × 400 px / Aspect Ratio 4.8:1 - Pure Black Background)"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-amber-950 text-xs select-none">
                  <input
                    type="checkbox"
                    checked={showTextOverlay}
                    onChange={(e) => setShowTextOverlay(e.target.checked)}
                    className="w-4 h-4 text-amber-800 rounded border-amber-300 focus:ring-amber-500"
                  />
                  <span>Show Text Overlay over Banner Image</span>
                </label>
                <p className="text-[11px] text-amber-900/80 leading-tight pl-6">
                  Unchecked (Default): The uploaded banner image will be shown 100% clearly without any dark shadows or text blocking your image graphics.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Target Link URL</label>
                  <input
                    type="text"
                    required
                    placeholder="/shop"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Display Order</label>
                  <input
                    type="number"
                    required
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3 rounded-xl shadow-md"
              >
                Save Banner
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
