import React, { useEffect, useState } from 'react';
import api from '../api';
import { Theme, getT } from '../theme';
import {
  IconList, IconEdit, IconTrash, IconPlus, IconX,
  IconSearch, IconHash, IconCheck,
} from '../icons';

interface Order     { order_id: number; customer_name: string; }
interface Product   { product_id: number; p_name: string; p_price: string; }
interface OrderItem { order_item_id: number; order: number; product: number; product_name: string; order_customer: string; quantity: number; }
interface Props     { theme: Theme; }

const AC_DARK  = '#f5874f';
const AC_LIGHT = '#ea580c';
const RGB      = '245,135,79';

function FLabel({ children, T }: { children: string; T: any }) {
  return <div style={{ fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.2px', marginBottom: '6px' }}>{children}</div>;
}
function FInput({ T, ac, extraStyle, ...rest }: { T: any; ac: string; extraStyle?: React.CSSProperties; [k: string]: any }) {
  const [focused, setFocused] = useState(false);
  return <input {...rest} style={{ width: '100%', background: T.inputBg, color: T.text, border: `1.5px solid ${focused ? ac : T.border}`, borderRadius: '9px', padding: '10px 13px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', transition: 'border 0.18s, box-shadow 0.18s', boxShadow: focused ? `0 0 0 3px rgba(${RGB},0.14)` : 'none', ...extraStyle }} onFocus={e => { setFocused(true); rest.onFocus?.(e); }} onBlur={e => { setFocused(false); rest.onBlur?.(e); }} />;
}
function FSelect({ T, ac, children, ...rest }: { T: any; ac: string; children: React.ReactNode; [k: string]: any }) {
  const [focused, setFocused] = useState(false);
  return <select {...rest} style={{ width: '100%', background: T.inputBg, color: rest.value ? T.text : T.textMuted, border: `1.5px solid ${focused ? ac : T.border}`, borderRadius: '9px', padding: '10px 13px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', transition: 'border 0.18s, box-shadow 0.18s', boxShadow: focused ? `0 0 0 3px rgba(${RGB},0.14)` : 'none', cursor: 'pointer' }} onFocus={e => { setFocused(true); rest.onFocus?.(e); }} onBlur={e => { setFocused(false); rest.onBlur?.(e); }}>{children}</select>;
}

export default function OrderItems({ theme }: Props) {
  const T  = getT(theme);
  const ac = theme === 'dark' ? AC_DARK : AC_LIGHT;

  const empty = { order: '', product: '', quantity: '' };
  const [list,     setList]     = useState<OrderItem[]>([]);
  const [orders,   setOrders]   = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form,     setForm]     = useState(empty);
  const [editId,   setEditId]   = useState<number | null>(null);
  const [search,   setSearch]   = useState('');
  const [hoverId,  setHoverId]  = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => { api.get('/orderitems/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => {
    load();
    api.get('/orders/').then((r: any) => setOrders(r.data)).catch(() => {});
    api.get('/products/').then((r: any) => setProducts(r.data)).catch(() => {});
  }, []);

  const save = async () => {
    if (!form.order || !form.product || !form.quantity) return alert('All fields are required.');
    try {
      const payload = { ...form, quantity: parseInt(form.quantity) || 1 };
      if (editId) { await api.put(`/orderitems/${editId}/`, payload); }
      else        { await api.post('/orderitems/', payload); }
      setForm(empty); setEditId(null); setShowForm(false); load();
    } catch (e: any) {
      alert('Save failed: ' + (e.response?.data ? JSON.stringify(e.response.data) : e.message));
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this item?')) return;
    await api.delete(`/orderitems/${id}/`); load();
  };

  const startEdit = (item: OrderItem) => {
    setEditId(item.order_item_id);
    setForm({ order: String(item.order), product: String(item.product), quantity: String(item.quantity) });
    setShowForm(true);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
  };

  const cancel = () => { setEditId(null); setForm(empty); setShowForm(false); };

  const filtered   = list.filter(i => i.product_name.toLowerCase().includes(search.toLowerCase()) || String(i.order).includes(search));
  const totalQty   = list.reduce((s, i) => s + i.quantity, 0);

  const selectedProd = products.find(p => String(p.product_id) === form.product);
  const subtotal     = selectedProd && form.quantity ? parseFloat(selectedProd.p_price || '0') * (parseInt(form.quantity) || 0) : 0;

  const getRowSub = (item: OrderItem) => {
    const p = products.find(pr => pr.product_id === item.product);
    return p ? parseFloat(p.p_price || '0') * item.quantity : null;
  };

  const purpleAc = theme === 'dark' ? '#9b72f5' : '#7c3aed';

  const TH = ({ children }: { children: string }) => (
    <th style={{ textAlign: 'left', padding: '11px 18px', fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1px', whiteSpace: 'nowrap' as const, background: T.surface2 }}>{children}</th>
  );

  return (
    <div>
      <style>{`@keyframes slideDown { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }`}</style>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '26px', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '14px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme === 'dark' ? 'linear-gradient(135deg,#3c1a0a,#5c2a10)' : 'linear-gradient(135deg,#ffedd5,#fed7aa)', border: `1px solid rgba(${RGB},0.3)`, boxShadow: `0 0 24px rgba(${RGB},0.18)` }}>
            <IconList size={22} color={ac} />
          </div>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: '26px', color: T.text, letterSpacing: '-0.5px', lineHeight: '1.1' }}>Order Items</h1>
            <p style={{ fontSize: '13px', color: T.textSub, fontWeight: 500, marginTop: '3px' }}>{list.length} line items &nbsp;&middot;&nbsp; Products per order</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ padding: '11px 18px', borderRadius: '12px', background: T.surface2, border: `1px solid ${T.border}`, textAlign: 'center', minWidth: '72px' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: ac, lineHeight: '1.2' }}>{list.length}</div>
            <div style={{ fontSize: '10px', fontWeight: 600, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.2px', marginTop: '3px' }}>Items</div>
          </div>
          <div style={{ padding: '11px 18px', borderRadius: '12px', background: T.surface2, border: `1px solid ${T.border}`, textAlign: 'center', minWidth: '72px' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: ac, lineHeight: '1.2' }}>{totalQty}</div>
            <div style={{ fontSize: '10px', fontWeight: 600, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.2px', marginTop: '3px' }}>Total Qty</div>
          </div>
          <button onClick={() => { setShowForm(s => { if (s && editId) cancel(); return !s; }); }} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '10px', border: 'none', background: showForm ? T.surface3 : `linear-gradient(135deg,${ac},${ac}cc)`, color: showForm ? T.textSub : '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: showForm ? 'none' : `0 4px 14px rgba(${RGB},0.4)`, transition: 'all 0.2s', fontFamily: 'inherit' }}
            onMouseEnter={e => { if (!showForm) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}>
            {showForm ? <><IconX size={13} color="currentColor" /> Close</> : <><IconPlus size={13} color="currentColor" /> Add Item</>}
          </button>
        </div>
      </div>

      {/* ── Form ── */}
      {showForm && (
        <div style={{ background: T.surface, border: `1px solid ${editId ? `rgba(${RGB},0.3)` : T.border}`, borderRadius: '16px', padding: '22px', marginBottom: '18px', boxShadow: T.shadow, animation: 'slideDown 0.22s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '3px', height: '22px', borderRadius: '4px', background: `linear-gradient(180deg,${ac},${ac}55)`, flexShrink: 0 }} />
            <span style={{ fontWeight: 700, fontSize: '14px', color: T.text }}>{editId ? 'Edit Order Item' : 'Add Order Item'}</span>
            {editId && <span style={{ marginLeft: 'auto', background: `rgba(${RGB},0.12)`, color: ac, border: `1px solid rgba(${RGB},0.25)`, borderRadius: '20px', padding: '3px 12px', fontSize: '11px', fontWeight: 700 }}>EDITING #{editId}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <FLabel T={T}>Order *</FLabel>
              <FSelect T={T} ac={ac} value={form.order} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm({ ...form, order: e.target.value })}>
                <option value="" style={{ background: T.surface }}>— Select Order —</option>
                {orders.map(o => <option key={o.order_id} value={o.order_id} style={{ background: T.surface }}>Order #{o.order_id} — {o.customer_name}</option>)}
              </FSelect>
            </div>
            <div>
              <FLabel T={T}>Product *</FLabel>
              <FSelect T={T} ac={ac} value={form.product} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm({ ...form, product: e.target.value })}>
                <option value="" style={{ background: T.surface }}>— Select Product —</option>
                {products.map(p => <option key={p.product_id} value={p.product_id} style={{ background: T.surface }}>{p.p_name} — ₱{parseFloat(p.p_price || '0').toFixed(2)}</option>)}
              </FSelect>
            </div>
            <div>
              <FLabel T={T}>Quantity *</FLabel>
              <FInput T={T} ac={ac} type="number" placeholder="1" min="1" value={form.quantity} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, quantity: e.target.value })} />
            </div>
          </div>

          {/* Subtotal preview */}
          {subtotal > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '10px', background: `rgba(${RGB},0.07)`, border: `1px solid rgba(${RGB},0.2)`, marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1px' }}>Subtotal Preview</div>
                {selectedProd && <div style={{ fontSize: '12px', color: T.textSub, marginTop: '2px' }}>{selectedProd.p_name} × {form.quantity} @ ₱{parseFloat(selectedProd.p_price).toFixed(2)}</div>}
              </div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: ac, letterSpacing: '-0.5px' }}>₱{subtotal.toFixed(2)}</div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={save} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 22px', borderRadius: '9px', border: 'none', background: `linear-gradient(135deg,${ac},${ac}cc)`, color: '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: `0 4px 14px rgba(${RGB},0.4)`, transition: 'transform 0.18s', fontFamily: 'inherit' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}>
              <IconCheck size={13} color="#fff" /> {editId ? 'Update Item' : 'Save Item'}
            </button>
            <button onClick={cancel} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '9px', border: `1px solid ${T.border2}`, background: T.surface2, color: T.textSub, fontWeight: 600, fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = T.text; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = T.textSub; }}>
              <IconX size={13} color="currentColor" /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: '16px', overflow: 'hidden', boxShadow: T.shadow }}>
        <div style={{ padding: '13px 20px', borderBottom: `1px solid ${T.border}`, background: T.surface2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.5px' }}>Line Items</span>
            <span style={{ background: `rgba(${RGB},0.12)`, color: ac, border: `1px solid rgba(${RGB},0.22)`, borderRadius: '20px', padding: '2px 9px', fontSize: '11px', fontWeight: 700 }}>{filtered.length}</span>
          </div>
          <div style={{ position: 'relative' }}>
            <IconSearch size={13} color={T.textMuted} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input style={{ background: T.inputBg, color: T.text, border: `1.5px solid ${T.border}`, borderRadius: '9px', padding: '8px 12px 8px 32px', fontSize: '12px', outline: 'none', width: '240px', fontFamily: 'inherit', transition: 'border 0.18s' }}
              placeholder="Search product or order…" value={search} onChange={e => setSearch(e.target.value)}
              onFocus={e => { (e.target as HTMLInputElement).style.borderColor = ac; }}
              onBlur={e  => { (e.target as HTMLInputElement).style.borderColor = T.border; }} />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                <TH>ID</TH><TH>Order</TH><TH>Customer</TH><TH>Product</TH><TH>Qty</TH><TH>Subtotal</TH><TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '56px 20px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: T.surface3, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}><IconList size={22} color={T.textMuted} /></div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: T.textSub }}>No order items found</div>
                </td></tr>
              )}
              {filtered.map((item, i) => {
                const sub = getRowSub(item);
                return (
                  <tr key={item.order_item_id}
                    style={{ borderBottom: `1px solid ${T.border}`, background: hoverId === item.order_item_id ? T.rowHover : (i % 2 === 0 ? 'transparent' : T.rowAlt), transition: 'background 0.12s' }}
                    onMouseEnter={() => setHoverId(item.order_item_id)}
                    onMouseLeave={() => setHoverId(null)}>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: `rgba(${RGB},0.1)`, border: `1px solid rgba(${RGB},0.2)`, borderRadius: '7px', padding: '3px 8px' }}>
                        <IconHash size={10} color={ac} /><span style={{ fontSize: '12px', fontWeight: 800, color: ac, fontFamily: 'monospace' }}>{item.order_item_id}</span>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(155,114,245,0.1)', border: '1px solid rgba(155,114,245,0.22)', borderRadius: '7px', padding: '3px 8px' }}>
                        <IconHash size={10} color={purpleAc} /><span style={{ fontSize: '12px', fontWeight: 800, color: purpleAc, fontFamily: 'monospace' }}>{item.order}</span>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '13px', color: T.textSub, whiteSpace: 'nowrap' as const }}>{item.order_customer || '—'}</td>
                    <td style={{ padding: '13px 18px', fontWeight: 700, fontSize: '13.5px', color: T.text, whiteSpace: 'nowrap' as const }}>{item.product_name}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <span style={{ background: `rgba(${RGB},0.1)`, color: ac, border: `1px solid rgba(${RGB},0.22)`, borderRadius: '8px', padding: '4px 12px', fontSize: '13px', fontWeight: 800 }}>× {item.quantity}</span>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      {sub !== null
                        ? <span style={{ fontWeight: 800, fontSize: '13px', color: theme === 'dark' ? '#2ec4a9' : '#0d9488' }}>₱{sub.toFixed(2)}</span>
                        : <span style={{ color: T.textMuted, fontSize: '13px' }}>—</span>}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', gap: '7px' }}>
                        <button onClick={() => startEdit(item)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '7px', border: '1px solid rgba(234,179,8,0.3)', background: 'rgba(234,179,8,0.09)', color: '#b45309', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(234,179,8,0.18)'; }} onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(234,179,8,0.09)'; }}><IconEdit size={12} color="currentColor" /> Edit</button>
                        <button onClick={() => remove(item.order_item_id)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.09)', color: '#b91c1c', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.18)'; }} onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.09)'; }}><IconTrash size={12} color="currentColor" /> Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}