import React, { useEffect, useState } from 'react';
import api from '../api';

interface Customer { customer_id: number; c_name: string; }
interface Order { order_id: number; customer: number; customer_name: string; order_date: string; }

function Orders() {
  const [list, setList] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState({ customer: '', order_date: '' });
  const [editId, setEditId] = useState<number | null>(null);

  const load = () => { api.get('/orders/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => { load(); api.get('/customers/').then((r: any) => setCustomers(r.data)).catch(() => {}); }, []);

  const save = async () => {
    if (!form.customer || !form.order_date) return alert('All fields required.');
    if (editId) { await api.put(`/orders/${editId}/`, form); } else { await api.post('/orders/', form); }
    setForm({ customer: '', order_date: '' }); setEditId(null); load();
  };

  const remove = async (id: number) => { if (!window.confirm('Delete?')) return; await api.delete(`/orders/${id}/`); load(); };
  const edit = (o: Order) => { setEditId(o.order_id); setForm({ customer: String(o.customer), order_date: o.order_date }); };
  const cancel = () => { setEditId(null); setForm({ customer: '', order_date: '' }); };

  const selectClass = "flex-1 min-w-40 bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all";

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-purple-600/20 border border-purple-500/30 rounded-xl flex items-center justify-center text-xl">🛒</div>
        <div>
          <h2 className="text-2xl font-bold text-white">Orders</h2>
          <p className="text-gray-500 text-sm">{list.length} total records</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-6 shadow-2xl">
        <h3 className="font-semibold mb-4 text-gray-300 flex items-center gap-2">
          <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
          {editId ? 'Edit Order' : 'Add New Order'}
        </h3>
        <div className="flex flex-wrap gap-3">
          <select className={selectClass} value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })}>
            <option value="">-- Select Customer --</option>
            {customers.map(c => <option key={c.customer_id} value={c.customer_id}>{c.c_name}</option>)}
          </select>
          <input className={selectClass} type="date" value={form.order_date} onChange={e => setForm({ ...form, order_date: e.target.value })} />
          <button className="bg-purple-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-purple-500 shadow-lg shadow-purple-500/25 cursor-pointer transition-all hover:scale-105" onClick={save}>{editId ? '✓ Update' : '+ Add'}</button>
          {editId && <button className="bg-gray-700/80 text-gray-300 px-5 py-2.5 rounded-xl text-sm hover:bg-gray-700 cursor-pointer transition-all border border-gray-600" onClick={cancel}>Cancel</button>}
        </div>
      </div>

      <div className="bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800/80">
              {['ID', 'Customer', 'Date', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={4} className="text-center py-16 text-gray-600"><div className="text-4xl mb-2">🛒</div><div>No orders yet</div></td></tr>}
            {list.map((o, idx) => (
              <tr key={o.order_id} className={`border-t border-gray-800/60 hover:bg-gray-800/40 transition-colors ${idx % 2 === 0 ? '' : 'bg-gray-900/30'}`}>
                <td className="px-5 py-4 text-sm"><span className="bg-purple-600/20 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-lg text-xs font-mono">#{o.order_id}</span></td>
                <td className="px-5 py-4 text-sm text-white font-semibold">{o.customer_name}</td>
                <td className="px-5 py-4 text-sm text-gray-300">{o.order_date}</td>
                <td className="px-5 py-4 text-sm">
                  <div className="flex gap-2">
                    <button className="bg-amber-500/15 text-amber-400 border border-amber-500/25 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-amber-500/25 cursor-pointer transition-all" onClick={() => edit(o)}>✏️ Edit</button>
                    <button className="bg-red-500/15 text-red-400 border border-red-500/25 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-500/25 cursor-pointer transition-all" onClick={() => remove(o.order_id)}>🗑️ Delete</button>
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

export default Orders;