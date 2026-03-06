import React, { useEffect, useState } from 'react';
import api from '../api';

interface Order { order_id: number; customer_name: string; }
interface Product { product_id: number; p_name: string; }
interface OrderItem { order_item_id: number; order: number; product: number; product_name: string; quantity: number; }

function OrderItems() {
  const [list, setList] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({ order: '', product: '', quantity: '' });
  const [editId, setEditId] = useState<number | null>(null);

  const load = () => { api.get('/orderitems/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => {
    load();
    api.get('/orders/').then((r: any) => setOrders(r.data)).catch(() => {});
    api.get('/products/').then((r: any) => setProducts(r.data)).catch(() => {});
  }, []);

  const save = async () => {
    if (!form.order || !form.product || !form.quantity) return alert('All fields required.');
    if (editId) { await api.put(`/orderitems/${editId}/`, form); } else { await api.post('/orderitems/', form); }
    setForm({ order: '', product: '', quantity: '' }); setEditId(null); load();
  };

  const remove = async (id: number) => { if (!window.confirm('Delete?')) return; await api.delete(`/orderitems/${id}/`); load(); };
  const edit = (i: OrderItem) => { setEditId(i.order_item_id); setForm({ order: String(i.order), product: String(i.product), quantity: String(i.quantity) }); };
  const cancel = () => { setEditId(null); setForm({ order: '', product: '', quantity: '' }); };

  const selectClass = "flex-1 min-w-40 bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all";

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-orange-600/20 border border-orange-500/30 rounded-xl flex items-center justify-center text-xl">📋</div>
        <div>
          <h2 className="text-2xl font-bold text-white">Order Items</h2>
          <p className="text-gray-500 text-sm">{list.length} total records</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-6 shadow-2xl">
        <h3 className="font-semibold mb-4 text-gray-300 flex items-center gap-2">
          <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
          {editId ? 'Edit Order Item' : 'Add New Order Item'}
        </h3>
        <div className="flex flex-wrap gap-3">
          <select className={selectClass} value={form.order} onChange={e => setForm({ ...form, order: e.target.value })}>
            <option value="">-- Select Order --</option>
            {orders.map(o => <option key={o.order_id} value={o.order_id}>Order #{o.order_id} — {o.customer_name}</option>)}
          </select>
          <select className={selectClass} value={form.product} onChange={e => setForm({ ...form, product: e.target.value })}>
            <option value="">-- Select Product --</option>
            {products.map(p => <option key={p.product_id} value={p.product_id}>{p.p_name}</option>)}
          </select>
          <input className={selectClass} type="number" placeholder="Quantity" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
          <button className="bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-orange-500 shadow-lg shadow-orange-500/25 cursor-pointer transition-all hover:scale-105" onClick={save}>{editId ? '✓ Update' : '+ Add'}</button>
          {editId && <button className="bg-gray-700/80 text-gray-300 px-5 py-2.5 rounded-xl text-sm hover:bg-gray-700 cursor-pointer transition-all border border-gray-600" onClick={cancel}>Cancel</button>}
        </div>
      </div>

      <div className="bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800/80">
              {['ID', 'Order', 'Product', 'Quantity', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={5} className="text-center py-16 text-gray-600"><div className="text-4xl mb-2">📋</div><div>No order items yet</div></td></tr>}
            {list.map((i, idx) => (
              <tr key={i.order_item_id} className={`border-t border-gray-800/60 hover:bg-gray-800/40 transition-colors ${idx % 2 === 0 ? '' : 'bg-gray-900/30'}`}>
                <td className="px-5 py-4 text-sm"><span className="bg-orange-600/20 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-lg text-xs font-mono">#{i.order_item_id}</span></td>
                <td className="px-5 py-4 text-sm"><span className="text-purple-400 font-medium">Order #{i.order}</span></td>
                <td className="px-5 py-4 text-sm text-white font-semibold">{i.product_name}</td>
                <td className="px-5 py-4 text-sm"><span className="bg-gray-800 text-gray-300 border border-gray-700 px-3 py-1 rounded-lg text-xs font-medium">×{i.quantity}</span></td>
                <td className="px-5 py-4 text-sm">
                  <div className="flex gap-2">
                    <button className="bg-amber-500/15 text-amber-400 border border-amber-500/25 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-amber-500/25 cursor-pointer transition-all" onClick={() => edit(i)}>✏️ Edit</button>
                    <button className="bg-red-500/15 text-red-400 border border-red-500/25 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-500/25 cursor-pointer transition-all" onClick={() => remove(i.order_item_id)}>🗑️ Delete</button>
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

export default OrderItems;