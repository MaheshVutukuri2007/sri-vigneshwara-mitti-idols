import React, { useEffect, useState } from 'react';
import { Users, Mail, Phone, ShoppingBag } from 'lucide-react';
import { UserProfile } from '../../types';
import { getCustomers } from '../../services/db';

export const CustomersModule: React.FC = () => {
  const [customers, setCustomers] = useState<UserProfile[]>([]);

  useEffect(() => {
    getCustomers().then(setCustomers);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-amber-950">Registered Customers</h1>
        <p className="text-xs text-amber-800">Directory of registered devotees and customer accounts</p>
      </div>

      <div className="bg-white rounded-2xl border border-amber-200/80 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-amber-100/60 border-b border-amber-200 text-amber-950 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3">Customer Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Role</th>
              <th className="p-3">Joined Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {customers.map((c) => (
              <tr key={c.uid}>
                <td className="p-3 font-bold text-amber-950">{c.displayName || 'Devotee'}</td>
                <td className="p-3 font-mono text-amber-800">{c.email}</td>
                <td className="p-3 font-mono">{c.phone || 'N/A'}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      c.role === 'admin' ? 'bg-amber-800 text-amber-100' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {c.role}
                  </span>
                </td>
                <td className="p-3 text-amber-800">{new Date(c.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
