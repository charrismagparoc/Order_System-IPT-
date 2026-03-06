import React, { useEffect, useState } from 'react';
import api from '../api';

interface Customer {
  customer_id: number;
  c_name: string;
  c_number: string;
  c_address: string;
  c_email: string;
}

function Customers() {
  const [list, setList] = useState<Customer[]>([]);
  const [form, setForm] = useState({ c_name: '', c_number: '', c_address: '', c_email: '' });
  const [editId, setEditId] = useState<number | null>(null);

  const load = () => { api.get('/customers/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.c_name || !form.c_number) return alert('Name and number required.');
    if (editId) { await api.put(`/customers/${editId}/`, form); } else { await api.post('/customers/', form); }
    setForm({ c_name: '', c_number: '', c_address: '', c_email: '' });
    setEditId(null); load();
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete?')) return;
    await api.delete(`/customers/${id}/`); load();
  };

  const edit = (c: Customer) => {
    setEditId(c.customer_id);
    setForm({ c_name: c.c_name, c_number: c.c_number, c_address: c.c_address, c_email: c.c_email });
  };

  const cancel = () => { setEditId(null); setForm({ c_name: '', c_number: '', c_address: '', c_email: '' }); };

  const inputClass = "flex-1 min-w-40 bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all";

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-blue-600/20 border border-blue-500/30 rounded-xl flex items-center justify-center text-xl">👥</div>
        <div>
          <h2 className="text-2xl font-bold text-white">Customers</h2>
          <p className="text-gray-500 text-sm">{list.length} total records</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-6 shadow-2xl">
        <h3 className="font-semibold mb-4 text-gray-300 flex items-center gap-2">
          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
          {editId ? 'Edit Customer' : 'Add New Customer'}
        </h3>
        <div className="flex flex-wrap gap-3">
          <input className={inputClass} placeholder="Full Name" value={form.c_name} onChange={e => setForm({ ...form, c_name: e.target.value })} />
          <input className={inputClass} placeholder="Phone Number" value={form.c_number} onChange={e => setForm({ ...form, c_number: e.target.value })} />
          <input className={inputClass} placeholder="Address" value={form.c_address} onChange={e => setForm({ ...form, c_address: e.target.value })} />
          <input className={inputClass} placeholder="Email" value={form.c_email} onChange={e => setForm({ ...form, c_email: e.target.value })} />
          <button className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-500 shadow-lg shadow-blue-500/25 cursor-pointer transition-all hover:scale-105 hover:shadow-blue-500/40" onClick={save}>
            {editId ? '✓ Update' : '+ Add'}
          </button>
          {editId && <button className="bg-gray-700/80 text-gray-300 px-5 py-2.5 rounded-xl text-sm hover:bg-gray-700 cursor-pointer transition-all border border-gray-600" onClick={cancel}>Cancel</button>}
        </div>
      </div>

      <div className="bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800/80">
              {['ID', 'Name', 'Number', 'Address', 'Email', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan={6} className="text-center py-16 text-gray-600">
                <div className="text-4xl mb-2">👥</div>
                <div>No customers yet</div>
              </td></tr>
            )}
            {list.map((c, idx) => (
              <tr key={c.customer_id} className={`border-t border-gray-800/60 hover:bg-gray-800/40 transition-colors ${idx % 2 === 0 ? '' : 'bg-gray-900/30'}`}>
                <td className="px-5 py-4 text-sm">
                  <span className="bg-blue-600/20 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-lg text-xs font-mono">#{c.customer_id}</span>
                </td>
                <td className="px-5 py-4 text-sm text-white font-semibold">{c.c_name}</td>
                <td className="px-5 py-4 text-sm text-gray-300">{c.c_number}</td>
                <td className="px-5 py-4 text-sm text-gray-300">{c.c_address}</td>
                <td className="px-5 py-4 text-sm text-gray-300">{c.c_email}</td>
                <td className="px-5 py-4 text-sm">
                  <div className="flex gap-2">
                    <button className="bg-amber-500/15 text-amber-400 border border-amber-500/25 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-amber-500/25 cursor-pointer transition-all" onClick={() => edit(c)}>✏️ Edit</button>
                    <button className="bg-red-500/15 text-red-400 border border-red-500/25 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-500/25 cursor-pointer transition-all" onClick={() => remove(c.customer_id)}>🗑️ Delete</button>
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

export default Customers;