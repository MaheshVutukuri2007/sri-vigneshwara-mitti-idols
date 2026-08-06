import React, { useEffect, useState } from 'react';
import { Package, Plus, Edit, Trash2, X, Check, Star, Search, Sparkles, AlertOctagon } from 'lucide-react';
import { Product, Category } from '../../types';
import { getProducts, getCategories, saveProduct, deleteProduct, clearAllProducts, restoreSampleProducts } from '../../services/db';
import { ImageUploader } from '../../components/ImageUploader';

export const ProductsModule: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [material, setMaterial] = useState('Natural Eco Clay (Mitti)');
  const [height, setHeight] = useState('14 Inch');
  const [weight, setWeight] = useState('3 kg');
  const [dimensions, setDimensions] = useState('14x10x8 Inch');
  const [deliveryTime, setDeliveryTime] = useState('3-5 Business Days');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState<number>(2499);
  const [offerPrice, setOfferPrice] = useState<number>(1999);
  const [stock, setStock] = useState<number>(20);
  const [images, setImages] = useState<string[]>(['']);
  const [isFeatured, setIsFeatured] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  const loadData = async () => {
    const p = await getProducts();
    const c = await getCategories();
    setProducts(p);
    setCategories(c);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Eco-Friendly Clay Ganesh');
    setDescription('100% Biodegradable natural clay Ganesh idol crafted by hand. Dissolves naturally in water.');
    setMaterial('Natural Eco Clay (Mitti)');
    setHeight('14 Inch');
    setWeight('3 kg');
    setDimensions('14x10x8 Inch');
    setDeliveryTime('3-5 Business Days');
    setSku(`OSGI-CLAY-${Date.now().toString().slice(-4)}`);
    setPrice(2499);
    setOfferPrice(1999);
    setStock(20);
    setImages([]);
    setIsFeatured(true);
    setIsBestSeller(false);
    setIsEnabled(true);
    setSeoTitle('');
    setSeoDescription('');
    setModalOpen(true);
  };

  const confirmClearAll = async () => {
    setProducts([]);
    setClearModalOpen(false);
    setToastMsg('All products deleted from catalog.');
    setTimeout(() => setToastMsg(''), 3000);
    await clearAllProducts();
    await loadData();
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setDescription(p.description);
    setMaterial(p.material);
    setHeight(p.height);
    setWeight(p.weight);
    setDimensions(p.dimensions);
    setDeliveryTime(p.deliveryTime);
    setSku(p.sku);
    setPrice(p.price);
    setOfferPrice(p.offerPrice);
    setStock(p.stock);
    setImages(p.images && p.images.length > 0 ? p.images : ['']);
    setIsFeatured(p.isFeatured);
    setIsBestSeller(p.isBestSeller);
    setIsEnabled(p.isEnabled);
    setSeoTitle(p.seoTitle || '');
    setSeoDescription(p.seoDescription || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCategory = category || 'Eco-Friendly Clay Ganesh';
    const cleanImages = images.filter((i) => i.trim().length > 0);
    const finalImages = cleanImages;

    const newProdData: Partial<Product> & { id?: string } = {
      id: editingProduct?.id,
      name,
      category: cleanCategory,
      description,
      material,
      height,
      weight,
      dimensions,
      deliveryTime,
      sku,
      price: Number(price),
      offerPrice: Number(offerPrice),
      stock: Number(stock),
      images: finalImages,
      isFeatured,
      isBestSeller,
      isEnabled,
      seoTitle,
      seoDescription,
      createdAt: editingProduct?.createdAt,
    };

    const savedId = await saveProduct(newProdData);

    // Optimistically update products state
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === savedId);
      const fullProd: Product = {
        id: savedId,
        name: name || 'Eco-Friendly Clay Ganesh Idol',
        slug: (name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        category: cleanCategory,
        description: description || '',
        material: material || 'Natural Clay (Mitti)',
        height: height || '14 Inch',
        weight: weight || '3 kg',
        dimensions: dimensions || '14x10x8 inch',
        deliveryTime: deliveryTime || '3-5 Business Days',
        sku: sku || `OSGI-CLAY-${Date.now().toString().slice(-4)}`,
        price: Number(price) || 2499,
        offerPrice: Number(offerPrice) || Number(price) || 1999,
        stock: Number(stock) || 15,
        images: finalImages,
        isFeatured,
        isBestSeller,
        isEnabled,
        seoTitle: seoTitle || name,
        seoDescription: seoDescription || description,
        createdAt: editingProduct?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = fullProd;
        return copy;
      }
      return [fullProd, ...prev];
    });

    setModalOpen(false);
    await loadData();
  };

  const handleRestoreSamples = async () => {
    await restoreSampleProducts();
    setToastMsg('Sample Eco-Friendly Clay Ganesh Idols restored.');
    setTimeout(() => setToastMsg(''), 3000);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setToastMsg('Product deleted successfully.');
    setTimeout(() => setToastMsg(''), 3000);
    await deleteProduct(id);
    await loadData();
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-amber-950">Products Catalog</h1>
          <p className="text-xs text-amber-800">Manage Ganesh Idols, pricing, stock, images & SEO</p>
        </div>

        <div className="flex items-center gap-3">
          {products.length > 0 && (
            <button
              onClick={() => setClearModalOpen(true)}
              className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-800 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors border border-red-200 cursor-pointer"
              title="Delete all products to start with a clean catalog"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All Products</span>
            </button>
          )}

          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> Add New Idol
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <input
          type="text"
          placeholder="Search by name, SKU or category..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-amber-200 rounded-xl py-2 pl-3 pr-8 text-xs text-amber-950"
        />
        <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-amber-700" />
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-amber-200/80 overflow-x-auto shadow-xs">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto">
              <Package className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="font-serif font-bold text-amber-950 text-base">No Products in Catalog</h3>
              <p className="text-xs text-amber-800">
                All demo data has been cleared. Use the <strong className="text-amber-950">"Add New Idol"</strong> button above to list your Eco-Friendly Ganesh Idols.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={openCreateModal}
                className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Your First Idol
              </button>
              <button
                onClick={handleRestoreSamples}
                className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold rounded-xl text-xs inline-flex items-center gap-1.5 border border-amber-300 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-700" /> Restore Sample Idols
              </button>
            </div>
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-100/60 border-b border-amber-200 text-amber-950 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-3">Idol</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price / Offer</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Badges</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-amber-50/50 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-10 h-10 object-cover rounded-lg bg-amber-50 shrink-0"
                      />
                      <div>
                        <span className="font-bold text-amber-950 block">{p.name}</span>
                        <span className="text-[10px] font-mono text-amber-700">SKU: {p.sku}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-amber-900 font-medium">{p.category}</td>
                  <td className="p-3 font-bold text-amber-950">
                    ₹{p.offerPrice ? p.offerPrice.toLocaleString('en-IN') : p.price.toLocaleString('en-IN')}
                    {p.offerPrice && p.offerPrice < p.price && (
                      <span className="text-[10px] text-amber-700/60 line-through block">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-bold">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] ${
                        p.stock > 5
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {p.stock} Units
                    </span>
                  </td>
                  <td className="p-3 space-x-1">
                    {p.isFeatured && (
                      <span className="bg-amber-200 text-amber-950 text-[9px] font-bold px-1.5 py-0.5 rounded-sm">
                        Featured
                      </span>
                    )}
                    {p.isBestSeller && (
                      <span className="bg-amber-800 text-amber-100 text-[9px] font-bold px-1.5 py-0.5 rounded-sm">
                        Best Seller
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(p)}
                      className="p-1.5 text-amber-800 hover:bg-amber-100 rounded-lg"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-amber-200 relative my-8">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-amber-900/60 hover:text-amber-950"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-serif font-bold text-amber-950 mb-4">
              {editingProduct ? 'Edit Idol Details' : 'Add New Ganesh Idol'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Eco-Friendly Clay Ganesh">Eco-Friendly Clay Ganesh</option>
                    {categories
                      .filter((c) => c.name !== 'Eco-Friendly Clay Ganesh')
                      .map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-amber-950 mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Material</label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Height</label>
                  <input
                    type="text"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Weight</label>
                  <input
                    type="text"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Regular Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Offer Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(Number(e.target.value))}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-950 mb-1">Stock Units</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2 font-bold"
                  />
                </div>
              </div>

              <div>
                <ImageUploader
                  images={images}
                  onChange={setImages}
                  multiple={true}
                  label="Ganesh Idol Photos (Direct File Upload from Device)"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <label className="flex items-center gap-1 font-bold text-amber-950">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1 font-bold text-amber-950">
                  <input
                    type="checkbox"
                    checked={isBestSeller}
                    onChange={(e) => setIsBestSeller(e.target.checked)}
                  />
                  Best Seller
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3 rounded-xl text-xs shadow-md"
              >
                Save Idol
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Clear All Confirmation Modal */}
      {clearModalOpen && (
        <div className="fixed inset-0 bg-amber-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-amber-200 text-stone-800 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-3 bg-red-100 rounded-2xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">Clear All Products?</h3>
                <p className="text-xs text-stone-500">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed bg-stone-50 p-3 rounded-xl border border-stone-200">
              Are you sure you want to delete all <strong className="text-stone-950">{products.length} products</strong> from your store database? This will completely empty your store catalog.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setClearModalOpen(false)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmClearAll}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-md flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Yes, Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
