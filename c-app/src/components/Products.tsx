import React, { useEffect, useState } from 'react';
import api from '../api';
import s from '../styles';

interface Product {
  product_id: number;
  p_name: string;
  p_price: string;
}

function Products() {
  const [list, setList] = useState<Product[]>([]);
  const [form, setForm] = useState({ p_name: '', p_price: '' });
  const [editId, setEditId] = useState<number | null>(null);

  const load = () => { api.get('/products/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.p_name || !form.p_price) return alert('All fields required.');
    if (editId) { await api.put(`/products/${editId}/`, form); } else { await api.post('/products/', form); }
    setForm({ p_name: '', p_price: '' });
    setEditId(null);
    load();
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete?')) return;
    await api.delete(`/products/${id}/`);
    load();
  };

  const edit = (p: Product) => {
    setEditId(p.product_id);
    setForm({ p_name: p.p_name, p_price: p.p_price });
  };

  const cancel = () => {
    setEditId(null);
    setForm({ p_name: '', p_price: '' });
  };

  return (
    <div>
      <h2 style={{ marginBottom: '16px' }}>Products</h2>
      <div style={s.formBox}>
        <h3 style={{ marginBottom: '12px' }}>{editId ? 'Edit Product' : 'Add Product'}</h3>
        <div style={s.formRow}>
          <input style={s.input} placeholder="Product Name" value={form.p_name} onChange={e => setForm({ ...form, p_name: e.target.value })} />
          <input style={s.input} placeholder="Price" type="number" value={form.p_price} onChange={e => setForm({ ...form, p_price: e.target.value })} />
          <button style={s.btnPrimary} onClick={save}>{editId ? 'Update' : 'Add'}</button>
          {editId && <button style={s.btnCancel} onClick={cancel}>Cancel</button>}
        </div>
      </div>
      <table style={s.table}>
        <thead>
          <tr style={s.thead}>
            <th style={s.th}>ID</th><th style={s.th}>Name</th><th style={s.th}>Price</th><th style={s.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.length === 0 && <tr><td colSpan={4} style={s.empty}>No products yet.</td></tr>}
          {list.map(p => (
            <tr key={p.product_id}>
              <td style={s.td}>{p.product_id}</td>
              <td style={s.td}>{p.p_name}</td>
              <td style={s.td}>₱{parseFloat(p.p_price).toFixed(2)}</td>
              <td style={s.td}>
                <button style={s.btnEdit} onClick={() => edit(p)}>Edit</button>
                <button style={s.btnDelete} onClick={() => remove(p.product_id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Products;