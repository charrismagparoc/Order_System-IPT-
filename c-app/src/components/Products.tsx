import React, { useEffect, useState } from 'react';
import api from '../api';
import { Theme, getT } from '../theme';
import {
  IconBox, IconEdit, IconTrash, IconPlus, IconX,
  IconSearch, IconTag, IconFilter, IconHash, IconCheck,
} from '../icons';

interface Product {
  product_id: number;
  p_name: string;
  p_price: string;
  p_category: string;
  p_stock: number;
  p_description: string;
}
interface Props { theme: Theme; }

const AC_DARK  = '#2ec4a9';
const AC_LIGHT = '#0d9488';
const RGB      = '46,196,169';
const CATS     = ['Food', 'Beverage', 'Electronics', 'Clothing', 'Office', 'Household', 'Other'];

function FLabel({ children, T }: { children: string; T: any }) {
  return <div style={{ fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.2px', marginBottom: '6px' }}>{children}</div>;
}

function FInput({ T, ac, extraStyle, ...rest }: { T: any; ac: string; extraStyle?: React.CSSProperties; [k: string]: any }) {
  const [focused, setFocused] = useState(false);
  return (
    <input {...rest} style={{ width: '100%', background: T.inputBg, color: T.text, border: `1.5px solid ${focused ? ac : T.border}`, borderRadius: '9px', padding: '10px 13px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', transition: 'border 0.18s, box-shadow 0.18s', boxShadow: focused ? `0 0 0 3px rgba(${RGB},0.14)` : 'none', ...extraStyle }}
      onFocus={e => { setFocused(true); rest.onFocus?.(e); }}
      onBlur={e  => { setFocused(false); rest.onBlur?.(e);  }} />
  );
}

function FSelect({ T, ac, children, ...rest }: { T: any; ac: string; children: React.ReactNode; [k: string]: any }) {
  const [focused, setFocused] = useState(false);
  return (
    <select {...rest} style={{ width: '100%', background: T.inputBg, color: rest.value ? T.text : T.textMuted, border: `1.5px solid ${focused ? ac : T.border}`, borderRadius: '9px', padding: '10px 13px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', transition: 'border 0.18s, box-shadow 0.18s', boxShadow: focused ? `0 0 0 3px rgba(${RGB},0.14)` : 'none', cursor: 'pointer' }}
      onFocus={e => { setFocused(true); rest.onFocus?.(e); }}
      onBlur={e  => { setFocused(false); rest.onBlur?.(e);  }}>
      {children}
    </select>
  );
}

function FTextarea({ T, ac, ...rest }: { T: any; ac: string; [k: string]: any }) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea {...rest} style={{ width: '100%', background: T.inputBg, color: T.text, border: `1.5px solid ${focused ? ac : T.border}`, borderRadius: '9px', padding: '10px 13px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', resize: 'vertical' as const, minHeight: '68px', transition: 'border 0.18s, box-shadow 0.18s', boxShadow: focused ? `0 0 0 3px rgba(${RGB},0.14)` : 'none' }}
      onFocus={e => { setFocused(true); rest.onFocus?.(e); }}
      onBlur={e  => { setFocused(false); rest.onBlur?.(e);  }} />
  );
}

export default function Products({ theme }: Props) {
  const T  = getT(theme);
  const ac = theme === 'dark' ? AC_DARK : AC_LIGHT;

  const empty = { p_name: '', p_price: '', p_category: '', p_stock: '0', p_description: '' };
  const [list,      setList]      = useState<Product[]>([]);
  const [form,      setForm]      = useState(empty);
  const [editId,    setEditId]    = useState<number | null>(null);
  const [search,    setSearch]    = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [hoverId,   setHoverId]   = useState<number | null>(null);
  const [showForm,  setShowForm]  = useState(false);

  const load = () => { api.get('/products/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.p_name.trim() || !form.p_price) return alert('Name and price required.');
    try {
      const payload = { ...form, p_stock: parseInt(form.p_stock) || 0 };
      if (editId) { await api.put(`/products/${editId}/`, payload); }
      else        { await api.post('/products/', payload); }
      setForm(empty); setEditId(null); setShowForm(false); load();
    } catch (e: any) {
      alert('Save failed: ' + (e.response?.data ? JSON.stringify(e.response.data) : e.message));
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}/`); load();
  };

  const startEdit = (p: Product) => {
    setEditId(p.product_id);
    setForm({ p_name: p.p_name, p_price: p.p_price, p_category: p.p_category || '', p_stock: String(p.p_stock || 0), p_description: p.p_description || '' });
    setShowForm(true);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
  };

  const cancel = () => { setEditId(null); setForm(empty); setShowForm(false); };

  const filtered   = list.filter(p => p.p_name.toLowerCase().includes(search.toLowerCase()) && (!filterCat || p.p_category === filterCat));
  const totalVal   = list.reduce((s, p) => s + parseFloat(p.p_price || '0'), 0);
  const totalStock = list.reduce((s, p) => s + (p.p_stock || 0), 0);

  const stockStyle = (s: number) =>
    s === 0 ? { c: '#dc2626', bg: 'rgba(220,38,38,0.1)',  bd: 'rgba(220,38,38,0.25)' } :
    s < 5   ? { c: '#d97706', bg: 'rgba(217,119,6,0.1)',  bd: 'rgba(217,119,6,0.25)' } :
              { c: ac,        bg: `rgba(${RGB},0.1)`,      bd: `rgba(${RGB},0.25)` };

  const StatCard = ({ label, value }: { label: string; value: string | number }) => (
    <div style={{ padding: '11px 18px', borderRadius: '12px', background: T.surface2, border: `1px solid ${T.border}`, textAlign: 'center', minWidth: '72px' }}>
      <div style={{ fontSize: typeof value === 'number' ? '20px' : '13px', fontWeight: 800, color: ac, lineHeight: '1.2', letterSpacing: '-0.3px' }}>{value}</div>
      <div style={{ fontSize: '10px', fontWeight: 600, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.2px', marginTop: '3px' }}>{label}</div>
    </div>
  );

  const TH = ({ children }: { children: string }) => (
    <th style={{ textAlign: 'left', padding: '11px 18px', fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1px', whiteSpace: 'nowrap' as const, background: T.surface2 }}>{children}</th>
  );

  return (
    <div>
      <style>{`@keyframes slideDown { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }`}</style>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '26px', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '14px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme === 'dark' ? 'linear-gradient(135deg,#0d3a30,#0d5c4a)' : 'linear-gradient(135deg,#ccfbf1,#99f6e4)', border: `1px solid rgba(${RGB},0.3)`, boxShadow: `0 0 24px rgba(${RGB},0.18)` }}>
            <IconBox size={22} color={ac} />
          </div>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: '26px', color: T.text, letterSpacing: '-0.5px', lineHeight: '1.1' }}>Products</h1>
            <p style={{ fontSize: '13px', color: T.textSub, fontWeight: 500, marginTop: '3px' }}>{list.length} items &nbsp;&middot;&nbsp; Inventory management</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <StatCard label="Items"   value={list.length} />
          <StatCard label="₱ Value" value={`₱${totalVal.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`} />
          <StatCard label="Stock"   value={totalStock} />
          <button onClick={() => { setShowForm(s => { if (s && editId) cancel(); return !s; }); }} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '10px', border: 'none', background: showForm ? T.surface3 : `linear-gradient(135deg,${ac},${ac}cc)`, color: showForm ? T.textSub : '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: showForm ? 'none' : `0 4px 14px rgba(${RGB},0.4)`, transition: 'all 0.2s', fontFamily: 'inherit' }}
            onMouseEnter={e => { if (!showForm) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}>
            {showForm ? <><IconX size={13} color="currentColor" /> Close</> : <><IconPlus size={13} color="currentColor" /> New Product</>}
          </button>
        </div>
      </div>

      {/* ── Form ── */}
      {showForm && (
        <div style={{ background: T.surface, border: `1px solid ${editId ? `rgba(${RGB},0.3)` : T.border}`, borderRadius: '16px', padding: '22px', marginBottom: '18px', boxShadow: T.shadow, animation: 'slideDown 0.22s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '3px', height: '22px', borderRadius: '4px', background: `linear-gradient(180deg,${ac},${ac}55)`, flexShrink: 0 }} />
            <span style={{ fontWeight: 700, fontSize: '14px', color: T.text }}>{editId ? 'Edit Product' : 'New Product'}</span>
            {editId && <span style={{ marginLeft: 'auto', background: `rgba(${RGB},0.12)`, color: ac, border: `1px solid rgba(${RGB},0.25)`, borderRadius: '20px', padding: '3px 12px', fontSize: '11px', fontWeight: 700 }}>EDITING #{editId}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <FLabel T={T}>Product Name *</FLabel>
              <FInput T={T} ac={ac} placeholder="e.g. Premium Coffee Blend" value={form.p_name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, p_name: e.target.value })} />
            </div>
            <div>
              <FLabel T={T}>Price (₱) *</FLabel>
              <FInput T={T} ac={ac} type="number" placeholder="0.00" value={form.p_price} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, p_price: e.target.value })} />
            </div>
            <div>
              <FLabel T={T}>Stock Qty</FLabel>
              <FInput T={T} ac={ac} type="number" placeholder="0" min="0" value={form.p_stock} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, p_stock: e.target.value })} />
            </div>
            <div>
              <FLabel T={T}>Category</FLabel>
              <FSelect T={T} ac={ac} value={form.p_category} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm({ ...form, p_category: e.target.value })}>
                <option value="" style={{ background: T.surface }}>— Select —</option>
                {CATS.map(c => <option key={c} value={c} style={{ background: T.surface }}>{c}</option>)}
              </FSelect>
            </div>
          </div>

          <div style={{ marginBottom: '18px' }}>
            <FLabel T={T}>Description</FLabel>
            <FTextarea T={T} ac={ac} placeholder="Product description or notes…" value={form.p_description} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, p_description: e.target.value })} />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={save} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 22px', borderRadius: '9px', border: 'none', background: `linear-gradient(135deg,${ac},${ac}cc)`, color: '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: `0 4px 14px rgba(${RGB},0.4)`, transition: 'transform 0.18s', fontFamily: 'inherit' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}>
              <IconCheck size={13} color="#fff" /> {editId ? 'Update Product' : 'Save Product'}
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
            <span style={{ fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.5px' }}>Inventory</span>
            <span style={{ background: `rgba(${RGB},0.12)`, color: ac, border: `1px solid rgba(${RGB},0.22)`, borderRadius: '20px', padding: '2px 9px', fontSize: '11px', fontWeight: 700 }}>{filtered.length}</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ position: 'relative' }}>
              <IconFilter size={12} color={T.textMuted} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <select style={{ background: T.inputBg, color: filterCat ? T.text : T.textMuted, border: `1.5px solid ${T.border}`, borderRadius: '9px', padding: '8px 12px 8px 30px', fontSize: '12px', outline: 'none', fontFamily: 'inherit', cursor: 'pointer', width: '150px' }}
                value={filterCat} onChange={e => setFilterCat(e.target.value)}
                onFocus={e => { (e.target as HTMLSelectElement).style.borderColor = ac; }}
                onBlur={e  => { (e.target as HTMLSelectElement).style.borderColor = T.border; }}>
                <option value="">All Categories</option>
                {CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ position: 'relative' }}>
              <IconSearch size={13} color={T.textMuted} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input style={{ background: T.inputBg, color: T.text, border: `1.5px solid ${T.border}`, borderRadius: '9px', padding: '8px 12px 8px 32px', fontSize: '12px', outline: 'none', width: '200px', fontFamily: 'inherit', transition: 'border 0.18s' }}
                placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)}
                onFocus={e => { (e.target as HTMLInputElement).style.borderColor = ac; }}
                onBlur={e  => { (e.target as HTMLInputElement).style.borderColor = T.border; }} />
            </div>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                <TH>ID</TH><TH>Product Name</TH><TH>Category</TH><TH>Price</TH><TH>Stock</TH><TH>Description</TH><TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '56px 20px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: T.surface3, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}><IconBox size={22} color={T.textMuted} /></div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: T.textSub }}>No products found</div>
                </td></tr>
              )}
              {filtered.map((p, i) => {
                const ss = stockStyle(p.p_stock);
                return (
                  <tr key={p.product_id}
                    style={{ borderBottom: `1px solid ${T.border}`, background: hoverId === p.product_id ? T.rowHover : (i % 2 === 0 ? 'transparent' : T.rowAlt), transition: 'background 0.12s' }}
                    onMouseEnter={() => setHoverId(p.product_id)}
                    onMouseLeave={() => setHoverId(null)}>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: `rgba(${RGB},0.1)`, border: `1px solid rgba(${RGB},0.2)`, borderRadius: '7px', padding: '3px 8px' }}>
                        <IconHash size={10} color={ac} /><span style={{ fontSize: '12px', fontWeight: 800, color: ac, fontFamily: 'monospace' }}>{p.product_id}</span>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px', fontWeight: 700, fontSize: '13.5px', color: T.text, whiteSpace: 'nowrap' as const }}>{p.p_name}</td>
                    <td style={{ padding: '13px 18px' }}>
                      {p.p_category
                        ? <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: T.surface3, border: `1px solid ${T.border}`, borderRadius: '6px', padding: '4px 9px' }}>
                            <IconTag size={11} color={T.textSub} /><span style={{ fontSize: '12px', fontWeight: 600, color: T.textSub }}>{p.p_category}</span>
                          </div>
                        : <span style={{ color: T.textMuted, fontSize: '13px' }}>—</span>}
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <span style={{ background: `rgba(${RGB},0.1)`, color: ac, border: `1px solid rgba(${RGB},0.22)`, borderRadius: '8px', padding: '5px 12px', fontSize: '13px', fontWeight: 800 }}>
                        ₱{parseFloat(p.p_price).toFixed(2)}
                      </span>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <span style={{ background: ss.bg, color: ss.c, border: `1px solid ${ss.bd}`, borderRadius: '8px', padding: '4px 10px', fontSize: '12px', fontWeight: 700 }}>{p.p_stock ?? 0}</span>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '12px', color: T.textSub, maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{p.p_description || '—'}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', gap: '7px' }}>
                        <button onClick={() => startEdit(p)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '7px', border: '1px solid rgba(234,179,8,0.3)', background: 'rgba(234,179,8,0.09)', color: '#b45309', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(234,179,8,0.18)'; }} onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(234,179,8,0.09)'; }}><IconEdit size={12} color="currentColor" /> Edit</button>
                        <button onClick={() => remove(p.product_id)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.09)', color: '#b91c1c', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.18)'; }} onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.09)'; }}><IconTrash size={12} color="currentColor" /> Delete</button>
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