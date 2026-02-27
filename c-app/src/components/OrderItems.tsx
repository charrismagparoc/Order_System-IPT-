import React, { useEffect, useState } from 'react';
import api from '../api';
import s from '../styles';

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
    setForm({ order: '', product: '', quantity: '' });
    setEditId(null);
    load();
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete?')) return;
    await api.delete(`/orderitems/${id}/`);
    load();
  };

  const edit = (i: OrderItem) => {
    setEditId(i.order_item_id);
    setForm({ order: String(i.order), product: String(i.product), quantity: String(i.quantity) });
  };

  const cancel = () => {
    setEditId(null);
    setForm({ order: '', product: '', quantity: '' });
  };

  return (
    <div>
      <h2 style={{ marginBottom: '16px' }}>Order Items</h2>
      <div style={s.formBox}>
        <h3 style={{ marginBottom: '12px' }}>{editId ? 'Edit Order Item' : 'Add Order Item'}</h3>
        <div style={s.formRow}>
          <select style={s.input} value={form.order} onChange={e => setForm({ ...form, order: e.target.value })}>
            <option value="">-- Select Order --</option>
            {orders.map(o => <option key={o.order_id} value={o.order_id}>Order #{o.order_id} - {o.customer_name}</option>)}
          </select>
          <select style={s.input} value={form.product} onChange={e => setForm({ ...form, product: e.target.value })}>
            <option value="">-- Select Product --</option>
            {products.map(p => <option key={p.product_id} value={p.product_id}>{p.p_name}</option>)}
          </select>
          <input style={s.input} type="number" placeholder="Quantity" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
          <button style={s.btnPrimary} onClick={save}>{editId ? 'Update' : 'Add'}</button>
          {editId && <button style={s.btnCancel} onClick={cancel}>Cancel</button>}
        </div>
      </div>
      <table style={s.table}>
        <thead>
          <tr style={s.thead}>
            <th style={s.th}>ID</th><th style={s.th}>Order</th><th style={s.th}>Product</th><th style={s.th}>Quantity</th><th style={s.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.length === 0 && <tr><td colSpan={5} style={s.empty}>No order items yet.</td></tr>}
          {list.map(i => (
            <tr key={i.order_item_id}>
              <td style={s.td}>{i.order_item_id}</td>
              <td style={s.td}>Order #{i.order}</td>
              <td style={s.td}>{i.product_name}</td>
              <td style={s.td}>{i.quantity}</td>
              <td style={s.td}>
                <button style={s.btnEdit} onClick={() => edit(i)}>Edit</button>
                <button style={s.btnDelete} onClick={() => remove(i.order_item_id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OrderItems;