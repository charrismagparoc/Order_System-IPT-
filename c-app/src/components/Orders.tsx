import React, { useEffect, useState } from 'react';
import api from '../api';
import { Theme, getT } from '../theme';
import {
  IconShoppingCart, IconEdit, IconTrash, IconPlus, IconX,
  IconSearch, IconCalendar, IconHash, IconCheck,
  IconClock, IconRefresh, IconCircleCheck, IconCircleX,
} from '../icons';

interface Customer { customer_id: number; c_name: string; }
interface Order    { order_id: number; customer: number; customer_name: string; order_date: string; status: string; notes: string; }
interface Props    { theme: Theme; }

const AC_DARK  = '#9b72f5';
const AC_LIGHT = '#7c3aed';
const RGB      = '155,114,245';

const STATUSES = ['pending', 'processing', 'completed', 'cancelled'] as const;
type Status = typeof STATUSES[number];

const STATUS_CFG: Record<Status, { label: string; bg: string; color: string; border: string; Icon: React.FC<any> }> = {
  pending:    { label: 'Pending',    bg: 'rgba(245,158,11,0.1)',  color: '#d97706', border: 'rgba(245,158,11,0.28)',  Icon: IconClock       },
  processing: { label: 'Processing', bg: 'rgba(59,130,246,0.1)',  color: '#2563eb', border: 'rgba(59,130,246,0.28)',  Icon: IconRefresh     },
  completed:  { label: 'Completed',  bg: 'rgba(16,185,129,0.1)', color: '#059669', border: 'rgba(16,185,129,0.28)', Icon: IconCircleCheck },
  cancelled:  { label: 'Cancelled',  bg: 'rgba(239,68,68,0.1)',  color: '#dc2626', border: 'rgba(239,68,68,0.28)',  Icon: IconCircleX     },
};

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
function FTextarea({ T, ac, ...rest }: { T: any; ac: string; [k: string]: any }) {
  const [focused, setFocused] = useState(false);
  return <textarea {...rest} style={{ width: '100%', background: T.inputBg, color: T.text, border: `1.5px solid ${focused ? ac : T.border}`, borderRadius: '9px', padding: '10px 13px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', resize: 'vertical' as const, minHeight: '64px', transition: 'border 0.18s, box-shadow 0.18s', boxShadow: focused ? `0 0 0 3px rgba(${RGB},0.14)` : 'none' }} onFocus={e => { setFocused(true); rest.onFocus?.(e); }} onBlur={e => { setFocused(false); rest.onBlur?.(e); }} />;
}

export default function Orders({ theme }: Props) {
  const T  = getT(theme);
  const ac = theme === 'dark' ? AC_DARK : AC_LIGHT;

  const empty = { customer: '', order_date: '', status: 'pending', notes: '' };
  const [list,         setList]         = useState<Order[]>([]);
  const [customers,    setCustomers]    = useState<Customer[]>([]);
  const [form,         setForm]         = useState(empty);
  const [editId,       setEditId]       = useState<number | null>(null);
  const [search,       setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [hoverId,      setHoverId]      = useState<number | null>(null);
  const [showForm,     setShowForm]     = useState(false);

  const load = () => { api.get('/orders/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => {
    load();
    api.get('/customers/').then((r: any) => setCustomers(r.data)).catch(() => {});
  }, []);

  const save = async () => {
    if (!form.customer || !form.order_date) return alert('Customer and date required.');
    try {
      if (editId) { await api.put(`/orders/${editId}/`, form); }
      else        { await api.post('/orders/', form); }
      setForm(empty); setEditId(null); setShowForm(false); load();
    } catch (e: any) {
      alert('Save failed: ' + (e.response?.data ? JSON.stringify(e.response.data) : e.message));
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this order?')) return;
    await api.delete(`/orders/${id}/`); load();
  };

  const startEdit = (o: Order) => {
    setEditId(o.order_id);
    setForm({ customer: String(o.customer), order_date: o.order_date, status: o.status || 'pending', notes: o.notes || '' });
    setShowForm(true);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
  };

  const cancel = () => { setEditId(null); setForm(empty); setShowForm(false); };

  const filtered = list.filter(o =>
    (o.customer_name.toLowerCase().includes(search.toLowerCase()) || o.order_date.includes(search)) &&
    (!filterStatus || o.status === filterStatus)
  );

  const counts = STATUSES.reduce((a, s) => ({ ...a, [s]: list.filter(o => o.status === s).length }), {} as Record<string, number>);

  const TH = ({ children }: { children: string }) => (
    <th style={{ textAlign: 'left', padding: '11px 18px', fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1px', whiteSpace: 'nowrap' as const, background: T.surface2 }}>{children}</th>
  );

  return (
    <div>
      <style>{`@keyframes slideDown { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }`}</style>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '14px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme === 'dark' ? 'linear-gradient(135deg,#2d1a5c,#3d246e)' : 'linear-gradient(135deg,#ede9fe,#c4b5fd)', border: `1px solid rgba(${RGB},0.3)`, boxShadow: `0 0 24px rgba(${RGB},0.18)` }}>
            <IconShoppingCart size={22} color={ac} />
          </div>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: '26px', color: T.text, letterSpacing: '-0.5px', lineHeight: '1.1' }}>Orders</h1>
            <p style={{ fontSize: '13px', color: T.textSub, fontWeight: 500, marginTop: '3px' }}>{list.length} total &nbsp;&middot;&nbsp; Customer order tracking</p>
          </div>
        </div>
        <button onClick={() => { setShowForm(s => { if (s && editId) cancel(); return !s; }); }} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '10px', border: 'none', background: showForm ? T.surface3 : `linear-gradient(135deg,${ac},${ac}cc)`, color: showForm ? T.textSub : '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: showForm ? 'none' : `0 4px 14px rgba(${RGB},0.4)`, transition: 'all 0.2s', fontFamily: 'inherit' }}
          onMouseEnter={e => { if (!showForm) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}>
          {showForm ? <><IconX size={13} color="currentColor" /> Close</> : <><IconPlus size={13} color="currentColor" /> New Order</>}
        </button>
      </div>

      {/* ── Status summary cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px', marginBottom: '18px' }}>
        {STATUSES.map(s => {
          const cfg    = STATUS_CFG[s];
          const SIcon  = cfg.Icon;
          const active = filterStatus === s;
          return (
            <div key={s}
              onClick={() => setFilterStatus(active ? '' : s)}
              style={{ padding: '14px 16px', borderRadius: '13px', background: active ? cfg.bg : T.surface, border: `1.5px solid ${active ? cfg.border : T.border}`, cursor: 'pointer', transition: 'all 0.2s', boxShadow: active ? T.shadowSm : 'none', userSelect: 'none' as const }}
              onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLDivElement).style.background = T.surface2; (e.currentTarget as HTMLDivElement).style.borderColor = T.border2; }}}
              onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLDivElement).style.background = T.surface; (e.currentTarget as HTMLDivElement).style.borderColor = T.border; }}}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: cfg.bg, border: `1px solid ${cfg.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SIcon size={14} color={cfg.color} />
                </div>
                <span style={{ fontSize: '22px', fontWeight: 800, color: active ? cfg.color : T.text, letterSpacing: '-0.5px' }}>{counts[s] || 0}</span>
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: active ? cfg.color : T.textSub }}>{cfg.label}</div>
            </div>
          );
        })}
      </div>

      {/* ── Form ── */}
      {showForm && (
        <div style={{ background: T.surface, border: `1px solid ${editId ? `rgba(${RGB},0.3)` : T.border}`, borderRadius: '16px', padding: '22px', marginBottom: '18px', boxShadow: T.shadow, animation: 'slideDown 0.22s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '3px', height: '22px', borderRadius: '4px', background: `linear-gradient(180deg,${ac},${ac}55)`, flexShrink: 0 }} />
            <span style={{ fontWeight: 700, fontSize: '14px', color: T.text }}>{editId ? 'Edit Order' : 'New Order'}</span>
            {editId && <span style={{ marginLeft: 'auto', background: `rgba(${RGB},0.12)`, color: ac, border: `1px solid rgba(${RGB},0.25)`, borderRadius: '20px', padding: '3px 12px', fontSize: '11px', fontWeight: 700 }}>EDITING #{editId}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <FLabel T={T}>Customer *</FLabel>
              <FSelect T={T} ac={ac} value={form.customer} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm({ ...form, customer: e.target.value })}>
                <option value="" style={{ background: T.surface }}>— Select Customer —</option>
                {customers.map(c => <option key={c.customer_id} value={c.customer_id} style={{ background: T.surface }}>{c.c_name}</option>)}
              </FSelect>
            </div>
            <div>
              <FLabel T={T}>Order Date *</FLabel>
              <div style={{ position: 'relative' }}>
                <IconCalendar size={13} color={T.textMuted} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <FInput T={T} ac={ac} type="date" extraStyle={{ paddingLeft: '34px' }} value={form.order_date} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, order_date: e.target.value })} />
              </div>
            </div>
            <div>
              <FLabel T={T}>Status</FLabel>
              <FSelect T={T} ac={ac} value={form.status} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map(s => <option key={s} value={s} style={{ background: T.surface }}>{STATUS_CFG[s].label}</option>)}
              </FSelect>
            </div>
          </div>

          <div style={{ marginBottom: '18px' }}>
            <FLabel T={T}>Notes</FLabel>
            <FTextarea T={T} ac={ac} placeholder="Order notes or special instructions…" value={form.notes} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, notes: e.target.value })} />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={save} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 22px', borderRadius: '9px', border: 'none', background: `linear-gradient(135deg,${ac},${ac}cc)`, color: '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: `0 4px 14px rgba(${RGB},0.4)`, transition: 'transform 0.18s', fontFamily: 'inherit' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}>
              <IconCheck size={13} color="#fff" /> {editId ? 'Update Order' : 'Save Order'}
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
            <span style={{ fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.5px' }}>Orders</span>
            <span style={{ background: `rgba(${RGB},0.12)`, color: ac, border: `1px solid rgba(${RGB},0.22)`, borderRadius: '20px', padding: '2px 9px', fontSize: '11px', fontWeight: 700 }}>{filtered.length}</span>
            {filterStatus && (
              <button onClick={() => setFilterStatus('')} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: STATUS_CFG[filterStatus as Status]?.bg, border: `1px solid ${STATUS_CFG[filterStatus as Status]?.border}`, color: STATUS_CFG[filterStatus as Status]?.color, borderRadius: '20px', padding: '2px 9px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                <IconX size={10} color="currentColor" /> {STATUS_CFG[filterStatus as Status]?.label}
              </button>
            )}
          </div>
          <div style={{ position: 'relative' }}>
            <IconSearch size={13} color={T.textMuted} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input style={{ background: T.inputBg, color: T.text, border: `1.5px solid ${T.border}`, borderRadius: '9px', padding: '8px 12px 8px 32px', fontSize: '12px', outline: 'none', width: '240px', fontFamily: 'inherit', transition: 'border 0.18s' }}
              placeholder="Search customer or date…" value={search} onChange={e => setSearch(e.target.value)}
              onFocus={e => { (e.target as HTMLInputElement).style.borderColor = ac; }}
              onBlur={e  => { (e.target as HTMLInputElement).style.borderColor = T.border; }} />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '660px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                <TH>ID</TH><TH>Customer</TH><TH>Date</TH><TH>Status</TH><TH>Notes</TH><TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '56px 20px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: T.surface3, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}><IconShoppingCart size={22} color={T.textMuted} /></div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: T.textSub }}>No orders found</div>
                </td></tr>
              )}
              {filtered.map((o, i) => {
                const cfg   = STATUS_CFG[o.status as Status] || STATUS_CFG.pending;
                const SIcon = cfg.Icon;
                return (
                  <tr key={o.order_id}
                    style={{ borderBottom: `1px solid ${T.border}`, background: hoverId === o.order_id ? T.rowHover : (i % 2 === 0 ? 'transparent' : T.rowAlt), transition: 'background 0.12s' }}
                    onMouseEnter={() => setHoverId(o.order_id)}
                    onMouseLeave={() => setHoverId(null)}>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: `rgba(${RGB},0.1)`, border: `1px solid rgba(${RGB},0.2)`, borderRadius: '7px', padding: '3px 8px' }}>
                        <IconHash size={10} color={ac} /><span style={{ fontSize: '12px', fontWeight: 800, color: ac, fontFamily: 'monospace' }}>{o.order_id}</span>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px', fontWeight: 700, fontSize: '13.5px', color: T.text, whiteSpace: 'nowrap' as const }}>{o.customer_name}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <IconCalendar size={12} color={T.textMuted} style={{ flexShrink: 0 }} />
                        <span style={{ fontSize: '13px', color: T.textSub, whiteSpace: 'nowrap' as const }}>{o.order_date}</span>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: '7px', padding: '4px 10px' }}>
                        <SIcon size={12} color={cfg.color} />
                        <span style={{ fontSize: '12px', fontWeight: 700, color: cfg.color, whiteSpace: 'nowrap' as const }}>{cfg.label}</span>
                      </div>
                    </td>
                    <td style={{ padding: '13px 18px', fontSize: '12px', color: T.textSub, maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{o.notes || '—'}</td>
                    <td style={{ padding: '13px 18px' }}>
                      <div style={{ display: 'flex', gap: '7px' }}>
                        <button onClick={() => startEdit(o)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '7px', border: '1px solid rgba(234,179,8,0.3)', background: 'rgba(234,179,8,0.09)', color: '#b45309', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(234,179,8,0.18)'; }} onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(234,179,8,0.09)'; }}><IconEdit size={12} color="currentColor" /> Edit</button>
                        <button onClick={() => remove(o.order_id)} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.09)', color: '#b91c1c', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit' }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.18)'; }} onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.09)'; }}><IconTrash size={12} color="currentColor" /> Delete</button>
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