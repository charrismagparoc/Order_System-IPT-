import React, { useEffect, useState } from 'react';
import api from '../api';
import s from '../styles';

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
    setEditId(null);
    load();
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete?')) return;
    await api.delete(`/customers/${id}/`);
    load();
  };

  const edit = (c: Customer) => {
    setEditId(c.customer_id);
    setForm({ c_name: c.c_name, c_number: c.c_number, c_address: c.c_address, c_email: c.c_email });
  };

  const cancel = () => {
    setEditId(null);
    setForm({ c_name: '', c_number: '', c_address: '', c_email: '' });
  };

  return (
    <div>
      <h2 style={{ marginBottom: '16px' }}>Customers</h2>
      <div style={s.formBox}>
        <h3 style={{ marginBottom: '12px' }}>{editId ? 'Edit Customer' : 'Add Customer'}</h3>
        <div style={s.formRow}>
          <input style={s.input} placeholder="Name" value={form.c_name} onChange={e => setForm({ ...form, c_name: e.target.value })} />
          <input style={s.input} placeholder="Phone" value={form.c_number} onChange={e => setForm({ ...form, c_number: e.target.value })} />
          <input style={s.input} placeholder="Address" value={form.c_address} onChange={e => setForm({ ...form, c_address: e.target.value })} />
          <input style={s.input} placeholder="Email" value={form.c_email} onChange={e => setForm({ ...form, c_email: e.target.value })} />
          <button style={s.btnPrimary} onClick={save}>{editId ? 'Update' : 'Add'}</button>
          {editId && <button style={s.btnCancel} onClick={cancel}>Cancel</button>}
        </div>
      </div>
      <table style={s.table}>
        <thead>
          <tr style={s.thead}>
            <th style={s.th}>ID</th><th style={s.th}>Name</th><th style={s.th}>Number</th>
            <th style={s.th}>Address</th><th style={s.th}>Email</th><th style={s.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.length === 0 && <tr><td colSpan={6} style={s.empty}>No customers yet.</td></tr>}
          {list.map(c => (
            <tr key={c.customer_id}>
              <td style={s.td}>{c.customer_id}</td>
              <td style={s.td}>{c.c_name}</td>
              <td style={s.td}>{c.c_number}</td>
              <td style={s.td}>{c.c_address}</td>
              <td style={s.td}>{c.c_email}</td>
              <td style={s.td}>
                <button style={s.btnEdit} onClick={() => edit(c)}>Edit</button>
                <button style={s.btnDelete} onClick={() => remove(c.customer_id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Customers;