import React, { useEffect, useState } from 'react';
import { Package, AlertTriangle, Save, RefreshCw } from 'lucide-react';
import { Product } from '../../types';
import { getProducts, updateProductStock } from '../../services/db';

export const InventoryModule: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [stockEdits, setStockEdits] = useState<{ [id: string]: number }>({});
  const [savedMsg, setSavedMsg] = useState('');

  const loadData = async () => {
    const res = await getProducts();
    setProducts(res);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStockChange = (id: string, newStock: number) => {
    setStockEdits((prev) => ({ ...prev, [id]: newStock }));
  };

  const handleSaveStock = async (id: string) => {
    const newStock = stockEdits[id];
    if (newStock !== undefined) {
      // Optimistically update products state
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stock: Number(newStock) } : p))
      );
      // Clear specific edit key so it tracks product stock
      setStockEdits((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      setSavedMsg('Stock level updated successfully!');
      setTimeout(() => setSavedMsg(''), 2500);

      await updateProductStock(id, Number(newStock));
      await loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-amber-950">Inventory & Stock Management</h1>
        <p className="text-xs text-amber-800">Quickly adjust available stock numbers for Ganesh idols</p>
      </div>

      {savedMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">
          {savedMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-amber-200/80 overflow-x-auto shadow-xs">
        {products.length === 0 ? (
          <div className="p-10 text-center text-xs text-amber-800 space-y-2">
            <p className="font-bold text-amber-950 text-sm">No Inventory Listed</p>
            <p>You haven't added any Eco-Friendly Clay Idols yet. Add products in the Products section to manage stock numbers here.</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-100/60 border-b border-amber-200 text-amber-950 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-3">Idol</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Category</th>
                <th className="p-3">Current Stock</th>
                <th className="p-3">Quick Stock Adjustment</th>
                <th className="p-3 text-right">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-bold text-amber-950">{p.name}</td>
                  <td className="p-3 font-mono text-amber-800">{p.sku}</td>
                  <td className="p-3">{p.category}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.stock <= 5 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {p.stock} Units
                    </span>
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      value={stockEdits[p.id] !== undefined ? stockEdits[p.id] : p.stock}
                      onChange={(e) => handleStockChange(p.id, Number(e.target.value))}
                      className="w-24 bg-stone-50 border border-amber-300 rounded-lg p-1.5 font-bold text-xs"
                    />
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleSaveStock(p.id)}
                      className="px-3 py-1.5 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-lg text-xs"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
