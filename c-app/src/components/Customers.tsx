import React, { useEffect, useState } from 'react';
import api from '../api';
import { Theme, getT } from '../theme';
import {
  IconUsers, IconEdit, IconTrash, IconPlus, IconX,
  IconSearch, IconPhone, IconMail, IconMapPin,
  IconCalendar, IconUser, IconHash, IconCheck,
} from '../icons';

interface Customer {
  customer_id: number;
  c_name: string;
  c_number: string;
  c_address: string;
  c_email: string;
  c_birthday: string;
  c_notes: string;
}
interface Props { theme: Theme; }

const AC_DARK  = '#4f8ef7';
const AC_LIGHT = '#2563eb';
const RGB      = '79,142,247';

/* ── Reusable form field components ── */
function FLabel({ children, T }: { children: string; T: any }) {
  return (
    <div style={{ fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.2px', marginBottom: '6px' }}>
      {children}
    </div>
  );
}

function FInput({ T, ac, extraStyle, ...rest }: { T: any; ac: string; extraStyle?: React.CSSProperties; [k: string]: any }) {
  const [focused, setFocused] = useState(false);
  const base: React.CSSProperties = {
    width: '100%', background: T.inputBg, color: T.text,
    border: `1.5px solid ${focused ? ac : T.border}`,
    borderRadius: '9px', padding: '10px 13px',
    fontSize: '13px', outline: 'none', fontFamily: 'inherit',
    transition: 'border 0.18s, box-shadow 0.18s',
    boxShadow: focused ? `0 0 0 3px rgba(${RGB},0.15)` : 'none',
    ...extraStyle,
  };
  return (
    <input {...rest} style={base}
      onFocus={e => { setFocused(true); rest.onFocus?.(e); }}
      onBlur={e  => { setFocused(false); rest.onBlur?.(e);  }}
    />
  );
}

function FTextarea({ T, ac, ...rest }: { T: any; ac: string; [k: string]: any }) {
  const [focused, setFocused] = useState(false);
  const base: React.CSSProperties = {
    width: '100%', background: T.inputBg, color: T.text,
    border: `1.5px solid ${focused ? ac : T.border}`,
    borderRadius: '9px', padding: '10px 13px',
    fontSize: '13px', outline: 'none', fontFamily: 'inherit',
    resize: 'vertical' as const, minHeight: '72px',
    transition: 'border 0.18s, box-shadow 0.18s',
    boxShadow: focused ? `0 0 0 3px rgba(${RGB},0.15)` : 'none',
  };
  return (
    <textarea {...rest} style={base}
      onFocus={e => { setFocused(true); rest.onFocus?.(e); }}
      onBlur={e  => { setFocused(false); rest.onBlur?.(e);  }}
    />
  );
}

export default function Customers({ theme }: Props) {
  const T  = getT(theme);
  const ac = theme === 'dark' ? AC_DARK : AC_LIGHT;

  const empty = { c_name: '', c_number: '', c_address: '', c_email: '', c_birthday: '', c_notes: '' };
  const [list,     setList]     = useState<Customer[]>([]);
  const [form,     setForm]     = useState(empty);
  const [editId,   setEditId]   = useState<number | null>(null);
  const [search,   setSearch]   = useState('');
  const [hoverId,  setHoverId]  = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => { api.get('/customers/').then((r: any) => setList(r.data)).catch(() => {}); };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.c_name.trim() || !form.c_number.trim()) return alert('Name and phone are required.');
    try {
      if (editId) { await api.put(`/customers/${editId}/`, form); }
      else        { await api.post('/customers/', form); }
      setForm(empty); setEditId(null); setShowForm(false); load();
    } catch (e: any) {
      alert('Save failed: ' + (e.response?.data ? JSON.stringify(e.response.data) : e.message));
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this customer?')) return;
    await api.delete(`/customers/${id}/`); load();
  };

  const startEdit = (c: Customer) => {
    setEditId(c.customer_id);
    setForm({ c_name: c.c_name, c_number: c.c_number, c_address: c.c_address || '', c_email: c.c_email || '', c_birthday: c.c_birthday || '', c_notes: c.c_notes || '' });
    setShowForm(true);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
  };

  const cancel = () => { setEditId(null); setForm(empty); setShowForm(false); };

  const filtered = list.filter(c =>
    c.c_name.toLowerCase().includes(search.toLowerCase()) ||
    (c.c_email  || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.c_number || '').includes(search)
  );

  /* ── Sub-components ── */
  const StatCard = ({ label, value }: { label: string; value: string | number }) => (
    <div style={{ padding: '11px 18px', borderRadius: '12px', background: T.surface2, border: `1px solid ${T.border}`, textAlign: 'center', minWidth: '72px' }}>
      <div style={{ fontSize: '20px', fontWeight: 800, color: ac, lineHeight: '1.2', letterSpacing: '-0.5px' }}>{value}</div>
      <div style={{ fontSize: '10px', fontWeight: 600, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.2px', marginTop: '3px' }}>{label}</div>
    </div>
  );

  const IdBadge = ({ id }: { id: number }) => (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: `rgba(${RGB},0.1)`, border: `1px solid rgba(${RGB},0.2)`, borderRadius: '7px', padding: '3px 8px' }}>
      <IconHash size={10} color={ac} />
      <span style={{ fontSize: '12px', fontWeight: 800, color: ac, fontFamily: 'monospace' }}>{id}</span>
    </div>
  );

  const EditBtn = ({ onClick }: { onClick: () => void }) => (
    <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '7px', border: '1px solid rgba(234,179,8,0.3)', background: 'rgba(234,179,8,0.09)', color: '#b45309', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit', whiteSpace: 'nowrap' as const }}
      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(234,179,8,0.18)'; (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.04)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(234,179,8,0.09)'; (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}>
      <IconEdit size={12} color="currentColor" /> Edit
    </button>
  );

  const DelBtn = ({ onClick }: { onClick: () => void }) => (
    <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.09)', color: '#b91c1c', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit', whiteSpace: 'nowrap' as const }}
      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.18)'; (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.04)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.09)'; (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}>
      <IconTrash size={12} color="currentColor" /> Delete
    </button>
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
          <div style={{ width: '50px', height: '50px', borderRadius: '14px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme === 'dark' ? 'linear-gradient(135deg,#1a2d5a,#1e3e8a)' : 'linear-gradient(135deg,#dbeafe,#93c5fd)', border: `1px solid rgba(${RGB},0.3)`, boxShadow: `0 0 24px rgba(${RGB},0.18)` }}>
            <IconUsers size={22} color={ac} />
          </div>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: '26px', color: T.text, letterSpacing: '-0.5px', lineHeight: '1.1' }}>Customers</h1>
            <p style={{ fontSize: '13px', color: T.textSub, fontWeight: 500, marginTop: '3px' }}>{list.length} records &nbsp;&middot;&nbsp; Manage your customer database</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <StatCard label="Total"   value={list.length}     />
          <StatCard label="Results" value={filtered.length} />
          <button
            onClick={() => { setShowForm(s => { if (s && editId) cancel(); return !s; }); }}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '10px', border: 'none', background: showForm ? T.surface3 : `linear-gradient(135deg,${ac},${ac}cc)`, color: showForm ? T.textSub : '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: showForm ? 'none' : `0 4px 14px rgba(${RGB},0.4)`, transition: 'all 0.2s', fontFamily: 'inherit' }}
            onMouseEnter={e => { if (!showForm) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}>
            {showForm ? <><IconX size={13} color="currentColor" /> Close</> : <><IconPlus size={13} color="currentColor" /> New Customer</>}
          </button>
        </div>
      </div>

      {/* ── Form ── */}
      {showForm && (
        <div style={{ background: T.surface, border: `1px solid ${editId ? `rgba(${RGB},0.3)` : T.border}`, borderRadius: '16px', padding: '22px', marginBottom: '18px', boxShadow: T.shadow, animation: 'slideDown 0.22s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '3px', height: '22px', borderRadius: '4px', background: `linear-gradient(180deg,${ac},${ac}55)`, flexShrink: 0 }} />
            <span style={{ fontWeight: 700, fontSize: '14px', color: T.text }}>{editId ? 'Edit Customer' : 'New Customer'}</span>
            {editId && (
              <span style={{ marginLeft: 'auto', background: `rgba(${RGB},0.12)`, color: ac, border: `1px solid rgba(${RGB},0.25)`, borderRadius: '20px', padding: '3px 12px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.3px' }}>
                EDITING #{editId}
              </span>
            )}
          </div>

          {/* Row 1 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <FLabel T={T}>Full Name *</FLabel>
              <div style={{ position: 'relative' }}>
                <IconUser size={13} color={T.textMuted} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <FInput T={T} ac={ac} extraStyle={{ paddingLeft: '32px' }} placeholder="Juan dela Cruz" value={form.c_name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, c_name: e.target.value })} />
              </div>
            </div>
            <div>
              <FLabel T={T}>Phone Number *</FLabel>
              <div style={{ position: 'relative' }}>
                <IconPhone size={13} color={T.textMuted} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <FInput T={T} ac={ac} extraStyle={{ paddingLeft: '32px' }} placeholder="09XX-XXX-XXXX" value={form.c_number} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, c_number: e.target.value })} />
              </div>
            </div>
            <div>
              <FLabel T={T}>Birthday</FLabel>
              <div style={{ position: 'relative' }}>
                <IconCalendar size={13} color={T.textMuted} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <FInput T={T} ac={ac} type="date" extraStyle={{ paddingLeft: '32px' }} value={form.c_birthday} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, c_birthday: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <FLabel T={T}>Email Address</FLabel>
              <div style={{ position: 'relative' }}>
                <IconMail size={13} color={T.textMuted} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <FInput T={T} ac={ac} type="email" extraStyle={{ paddingLeft: '32px' }} placeholder="email@example.com" value={form.c_email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, c_email: e.target.value })} />
              </div>
            </div>
            <div>
              <FLabel T={T}>Address</FLabel>
              <div style={{ position: 'relative' }}>
                <IconMapPin size={13} color={T.textMuted} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <FInput T={T} ac={ac} extraStyle={{ paddingLeft: '32px' }} placeholder="Street, City, Province" value={form.c_address} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, c_address: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div style={{ marginBottom: '20px' }}>
            <FLabel T={T}>Notes</FLabel>
            <FTextarea T={T} ac={ac} placeholder="Additional notes about this customer…" value={form.c_notes} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, c_notes: e.target.value })} />
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={save} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 22px', borderRadius: '9px', border: 'none', background: `linear-gradient(135deg,${ac},${ac}cc)`, color: '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: `0 4px 14px rgba(${RGB},0.4)`, transition: 'transform 0.18s', fontFamily: 'inherit' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}>
              <IconCheck size={13} color="#fff" />
              {editId ? 'Update Customer' : 'Save Customer'}
            </button>
            <button onClick={cancel} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '9px', border: `1px solid ${T.border2}`, background: T.surface2, color: T.textSub, fontWeight: 600, fontSize: '13px', cursor: 'pointer', transition: 'all 0.18s', fontFamily: 'inherit' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = T.text; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = T.textSub; }}>
              <IconX size={13} color="currentColor" /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: '16px', overflow: 'hidden', boxShadow: T.shadow }}>
        {/* Toolbar */}
        <div style={{ padding: '13px 20px', borderBottom: `1px solid ${T.border}`, background: T.surface2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: T.textSub, textTransform: 'uppercase' as const, letterSpacing: '1.5px' }}>Records</span>
            <span style={{ background: `rgba(${RGB},0.12)`, color: ac, border: `1px solid rgba(${RGB},0.22)`, borderRadius: '20px', padding: '2px 9px', fontSize: '11px', fontWeight: 700 }}>{filtered.length}</span>
          </div>
          <div style={{ position: 'relative' }}>
            <IconSearch size={13} color={T.textMuted} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              style={{ background: T.inputBg, border: `1.5px solid ${T.border}`, color: T.text, borderRadius: '9px', padding: '8px 12px 8px 32px', fontSize: '12px', outline: 'none', width: '240px', fontFamily: 'inherit', transition: 'border 0.18s' }}
              placeholder="Search name, email, phone…"
              value={search} onChange={e => setSearch(e.target.value)}
              onFocus={e => { (e.target as HTMLInputElement).style.borderColor = ac; }}
              onBlur={e  => { (e.target as HTMLInputElement).style.borderColor = T.border; }}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                <TH>ID</TH><TH>Name</TH><TH>Phone</TH><TH>Email</TH><TH>Address</TH><TH>Birthday</TH><TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '56px 20px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: T.surface3, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                    <IconUsers size={22} color={T.textMuted} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: T.textSub }}>{search ? 'No results match your search' : 'No customers yet'}</div>
                  <div style={{ fontSize: '12px', color: T.textMuted, marginTop: '5px' }}>Click "New Customer" to get started</div>
                </td></tr>
              )}
              {filtered.map((c, i) => (
                <tr key={c.customer_id}
                  style={{ borderBottom: `1px solid ${T.border}`, background: hoverId === c.customer_id ? T.rowHover : (i % 2 === 0 ? 'transparent' : T.rowAlt), transition: 'background 0.12s' }}
                  onMouseEnter={() => setHoverId(c.customer_id)}
                  onMouseLeave={() => setHoverId(null)}>
                  <td style={{ padding: '13px 18px' }}><IdBadge id={c.customer_id} /></td>
                  <td style={{ padding: '13px 18px', fontWeight: 700, fontSize: '13.5px', color: T.text, whiteSpace: 'nowrap' as const }}>{c.c_name}</td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <IconPhone size={12} color={T.textMuted} style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: '13px', color: T.textSub }}>{c.c_number || '—'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <IconMail size={12} color={T.textMuted} style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: '13px', color: T.textSub, maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{c.c_email || '—'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <IconMapPin size={12} color={T.textMuted} style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: '13px', color: T.textSub, maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{c.c_address || '—'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <IconCalendar size={12} color={T.textMuted} style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: '12px', color: T.textSub, whiteSpace: 'nowrap' as const }}>{c.c_birthday || '—'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', gap: '7px' }}>
                      <EditBtn onClick={() => startEdit(c)} />
                      <DelBtn  onClick={() => remove(c.customer_id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}