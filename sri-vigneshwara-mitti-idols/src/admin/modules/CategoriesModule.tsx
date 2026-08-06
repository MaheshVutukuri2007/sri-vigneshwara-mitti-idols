import React, { useEffect, useState } from 'react';
import { Layers, Plus, Edit, Trash2, X } from 'lucide-react';
import { Category } from '../../types';
import { getCategories, saveCategory, deleteCategory } from '../../services/db';
import { ImageUploader } from '../../components/ImageUploader';

export const CategoriesModule: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Partial<Category> | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);

  const loadData = async () => {
    const res = await getCategories();
    setCategories(res);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingCat(null);
    setName('');
    setDescription('');
    setImage('');
    setDisplayOrder(categories.length + 1);
    setModalOpen(true);
  };

  const openEditModal = (c: Category) => {
    setEditingCat(c);
    setName(c.name);
    setDescription(c.description);
    setImage(c.image);
    setDisplayOrder(c.displayOrder);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCategory({
      id: editingCat?.id,
      name: name.trim() || 'Ganesh Idols',
      description,
      displayOrder: Number(displayOrder),
    });
    setModalOpen(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    await deleteCategory(id);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-amber-950">Store Categories</h1>
          <p className="text-xs text-amber-800">
            Create and manage categories for your store catalogue
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-amber-200 overflow-hidden shadow-xs">
            {c.image ? (
              <img src={c.image} alt={c.name} className="w-full h-32 object-cover bg-amber-50" />
            ) : (
              <div className="w-full h-32 bg-gradient-to-br from-amber-100 to-orange-50 flex items-center justify-center text-amber-800 font-serif font-bold text-lg">
                🪔 {c.name}
              </div>
            )}
            <div className="p-4 space-y-2">
              <h3 className="font-serif font-bold text-amber-950 text-base">{c.name}</h3>
              <p className="text-xs text-amber-900/80 line-clamp-2">{c.description || 'No description provided.'}</p>
              <div className="pt-2 flex justify-between items-center border-t border-amber-100 text-xs">
                <span className="font-bold text-amber-800">Order: #{c.displayOrder}</span>
                <div className="space-x-1 flex items-center">
                  <button onClick={() => openEditModal(c)} className="p-1.5 text-amber-800 hover:bg-amber-100 rounded-lg">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {categories.length === 0 && (
          <div className="col-span-full py-12 text-center bg-amber-50/50 rounded-2xl border border-dashed border-amber-300">
            <Layers className="w-10 h-10 text-amber-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-amber-950">No store categories found</p>
            <p className="text-xs text-amber-800 mb-4">Click below to add a new custom category for your catalogue</p>
            <button
              onClick={openCreateModal}
              className="px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold rounded-xl shadow-xs"
            >
              Add Category Now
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
              {editingCat ? 'Edit Category' : 'New Category'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-amber-950 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Eco Clay Idols, Large Idols, Puja Kit"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="block font-bold text-amber-950 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief description of this category..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5"
                />
              </div>
              <div>
                <ImageUploader
                  images={image ? [image] : []}
                  onChange={(imgs) => setImage(imgs[0] || '')}
                  multiple={false}
                  label="Category Cover Image (Upload from device)"
                />
              </div>
              <div>
                <label className="block font-bold text-amber-950 mb-1">Display Sequence</label>
                <input
                  type="number"
                  required
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3 rounded-xl shadow-md"
              >
                Save Category
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
