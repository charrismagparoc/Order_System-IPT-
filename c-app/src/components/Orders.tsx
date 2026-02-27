import React, { useEffect, useState } from 'react';
import api from '../api';
import s from '../styles';

interface Customer { customer_id: number; c_name: string; }
interface Order { order_id: number; customer: number; customer_name: string; order_date: string; }

function Orders() {
  const [list, setList] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState({ customer: '', order_date: '' });
  const [editId, setEditId] = useState<number | null>(null);

  const load = () => { api.get('/orders/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => {
    load();
    api.get('/customers/').then((r: any) => setCustomers(r.data)).catch(() => {});
  }, []);

  const save = async () => {
    if (!form.customer || !form.order_date) return alert('All fields required.');
    if (editId) { await api.put(`/orders/${editId}/`, form); } else { await api.post('/orders/', form); }
    setForm({ customer: '', order_date: '' });
    setEditId(null);
    load();
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete?')) return;
    await api.delete(`/orders/${id}/`);
    load();
  };

  const edit = (o: Order) => {
    setEditId(o.order_id);
    setForm({ customer: String(o.customer), order_date: o.order_date });
  };

  const cancel = () => {
    setEditId(null);
    setForm({ customer: '', order_date: '' });
  };

  return (
    <div>
      <h2 style={{ marginBottom: '16px' }}>Orders</h2>
      <div style={s.formBox}>
        <h3 style={{ marginBottom: '12px' }}>{editId ? 'Edit Order' : 'Add Order'}</h3>
        <div style={s.formRow}>
          <select style={s.input} value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })}>
            <option value="">-- Select Customer --</option>
            {customers.map(c => <option key={c.customer_id} value={c.customer_id}>{c.c_name}</option>)}
          </select>
          <input style={s.input} type="date" value={form.order_date} onChange={e => setForm({ ...form, order_date: e.target.value })} />
          <button style={s.btnPrimary} onClick={save}>{editId ? 'Update' : 'Add'}</button>
          {editId && <button style={s.btnCancel} onClick={cancel}>Cancel</button>}
        </div>
      </div>
      <table style={s.table}>
        <thead>
          <tr style={s.thead}>
            <th style={s.th}>ID</th><th style={s.th}>Customer</th><th style={s.th}>Date</th><th style={s.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.length === 0 && <tr><td colSpan={4} style={s.empty}>No orders yet.</td></tr>}
          {list.map(o => (
            <tr key={o.order_id}>
              <td style={s.td}>{o.order_id}</td>
              <td style={s.td}>{o.customer_name}</td>
              <td style={s.td}>{o.order_date}</td>
              <td style={s.td}>
                <button style={s.btnEdit} onClick={() => edit(o)}>Edit</button>
                <button style={s.btnDelete} onClick={() => remove(o.order_id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Orders;