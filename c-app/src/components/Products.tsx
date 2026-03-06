import React, { useEffect, useState } from 'react';
import api from '../api';

interface Product { product_id: number; p_name: string; p_price: string; }

function Products() {
  const [list, setList] = useState<Product[]>([]);
  const [form, setForm] = useState({ p_name: '', p_price: '' });
  const [editId, setEditId] = useState<number | null>(null);

  const load = () => { api.get('/products/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.p_name || !form.p_price) return alert('All fields required.');
    if (editId) { await api.put(`/products/${editId}/`, form); } else { await api.post('/products/', form); }
    setForm({ p_name: '', p_price: '' }); setEditId(null); load();
  };

  const remove = async (id: number) => { if (!window.confirm('Delete?')) return; await api.delete(`/products/${id}/`); load(); };
  const edit = (p: Product) => { setEditId(p.product_id); setForm({ p_name: p.p_name, p_price: p.p_price }); };
  const cancel = () => { setEditId(null); setForm({ p_name: '', p_price: '' }); };

  const inputClass = "flex-1 min-w-40 bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all";

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-green-600/20 border border-green-500/30 rounded-xl flex items-center justify-center text-xl">📦</div>
        <div>
          <h2 className="text-2xl font-bold text-white">Products</h2>
          <p className="text-gray-500 text-sm">{list.length} total records</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-6 shadow-2xl">
        <h3 className="font-semibold mb-4 text-gray-300 flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          {editId ? 'Edit Product' : 'Add New Product'}
        </h3>
        <div className="flex flex-wrap gap-3">
          <input className={inputClass} placeholder="Product Name" value={form.p_name} onChange={e => setForm({ ...form, p_name: e.target.value })} />
          <input className={inputClass} placeholder="Price (₱)" type="number" value={form.p_price} onChange={e => setForm({ ...form, p_price: e.target.value })} />
          <button className="bg-green-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-500 shadow-lg shadow-green-500/25 cursor-pointer transition-all hover:scale-105" onClick={save}>{editId ? '✓ Update' : '+ Add'}</button>
          {editId && <button className="bg-gray-700/80 text-gray-300 px-5 py-2.5 rounded-xl text-sm hover:bg-gray-700 cursor-pointer transition-all border border-gray-600" onClick={cancel}>Cancel</button>}
        </div>
      </div>

      <div className="bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800/80">
              {['ID', 'Name', 'Price', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={4} className="text-center py-16 text-gray-600"><div className="text-4xl mb-2">📦</div><div>No products yet</div></td></tr>}
            {list.map((p, idx) => (
              <tr key={p.product_id} className={`border-t border-gray-800/60 hover:bg-gray-800/40 transition-colors ${idx % 2 === 0 ? '' : 'bg-gray-900/30'}`}>
                <td className="px-5 py-4 text-sm"><span className="bg-green-600/20 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-lg text-xs font-mono">#{p.product_id}</span></td>
                <td className="px-5 py-4 text-sm text-white font-semibold">{p.p_name}</td>
                <td className="px-5 py-4 text-sm"><span className="text-green-400 font-bold">₱{parseFloat(p.p_price).toFixed(2)}</span></td>
                <td className="px-5 py-4 text-sm">
                  <div className="flex gap-2">
                    <button className="bg-amber-500/15 text-amber-400 border border-amber-500/25 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-amber-500/25 cursor-pointer transition-all" onClick={() => edit(p)}>✏️ Edit</button>
                    <button className="bg-red-500/15 text-red-400 border border-red-500/25 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-500/25 cursor-pointer transition-all" onClick={() => remove(p.product_id)}>🗑️ Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;