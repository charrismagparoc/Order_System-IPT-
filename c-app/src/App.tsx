import React, { useState, useEffect } from 'react';
import Customers from './components/Customers';
import Products from './components/Products';
import Orders from './components/Orders';
import OrderItems from './components/OrderItems';
import { Theme, getT } from './theme';
import { IconUsers, IconBox, IconShoppingCart, IconList, IconSun, IconMoon, IconLayers } from './icons';

export default function App() {
  const [page, setPage] = useState('customers');
  const [theme, setTheme] = useState<Theme>('dark');
  const T = getT(theme);

  useEffect(() => {
    document.body.style.background = T.bg;
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.transition = 'background 0.3s ease';
  }, [theme, T.bg]);

  const tabs = [
    { key: 'customers',  label: 'Customers',   Icon: IconUsers,        accent: '#4f8ef7', rgb: '79,142,247'  },
    { key: 'products',   label: 'Products',    Icon: IconBox,          accent: '#2ec4a9', rgb: '46,196,169'  },
    { key: 'orders',     label: 'Orders',      Icon: IconShoppingCart, accent: '#9b72f5', rgb: '155,114,245' },
    { key: 'orderitems', label: 'Order Items', Icon: IconList,         accent: '#f5874f', rgb: '245,135,79'  },
  ];

  const activeTab = tabs.find(t => t.key === page)!;

  return (
    <div style={{ minHeight: '100vh', background: T.bg, fontFamily: "'Plus Jakarta Sans', 'Nunito', sans-serif", transition: 'background 0.3s ease' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${T.border2}; border-radius: 10px; }
        input, select, textarea, button { font-family: 'Plus Jakarta Sans', 'Nunito', sans-serif; }
        input::placeholder, textarea::placeholder { color: ${T.textMuted}; }
        select option { background: ${T.surface}; color: ${T.text}; }
        @keyframes fadeUp    { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideDown { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse     { 0%,100%{opacity:1} 50%{opacity:.4} }
      `}</style>

      {/* Top accent bar */}
      <div style={{ height: '2px', background: 'linear-gradient(90deg,#4f8ef7,#9b72f5,#f5874f,#2ec4a9)', position: 'sticky', top: 0, zIndex: 400 }} />

      {/* Navbar */}
      <header style={{
        position: 'sticky', top: '2px', zIndex: 300,
        background: T.navBg, backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${T.border}`,
        boxShadow: T.isDark ? '0 1px 20px rgba(0,0,0,0.4)' : '0 1px 12px rgba(15,20,50,0.08)',
        height: '60px', display: 'flex', alignItems: 'center',
        padding: '0 24px', gap: '4px', transition: 'all 0.3s',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginRight: '16px', flexShrink: 0 }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: 'linear-gradient(135deg,#4f8ef7,#9b72f5)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 14px rgba(155,114,245,0.45)', flexShrink: 0 }}>
            <IconLayers size={16} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '14px', color: T.text, letterSpacing: '-0.3px', lineHeight: 1 }}>C-App</div>
            <div style={{ fontSize: '9px', color: T.textMuted, fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', marginTop: '2px', lineHeight: 1 }}>ORDER SYSTEM</div>
          </div>
        </div>

        <div style={{ width: '1px', height: '24px', background: T.border, marginRight: '12px', flexShrink: 0 }} />

        {/* Tabs */}
        {tabs.map(({ key, label, Icon, accent, rgb }) => {
          const active = page === key;
          return (
            <button key={key} onClick={() => setPage(key)} style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '7px 14px', borderRadius: '8px',
              border: active ? `1px solid rgba(${rgb},0.25)` : '1px solid transparent',
              background: active ? `rgba(${rgb},0.12)` : 'transparent',
              color: active ? accent : T.textSub,
              fontWeight: active ? 700 : 500, fontSize: '13px',
              cursor: 'pointer', transition: 'all 0.18s', outline: 'none', flexShrink: 0,
            }}
            onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLButtonElement).style.background = T.surface3; (e.currentTarget as HTMLButtonElement).style.color = T.text; }}}
            onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = T.textSub; }}}>
              <Icon size={15} color={active ? accent : 'currentColor'} />
              {label}
            </button>
          );
        })}

        <div style={{ flex: 1 }} />

        {/* Active pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '20px', background: `rgba(${activeTab.rgb},0.1)`, border: `1px solid rgba(${activeTab.rgb},0.2)`, marginRight: '8px', flexShrink: 0 }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: activeTab.accent, display: 'inline-block', animation: 'pulse 2.5s infinite' }} />
          <span style={{ fontSize: '12px', fontWeight: 700, color: activeTab.accent }}>{activeTab.label}</span>
        </div>

        {/* Theme toggle */}
        <button onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} style={{ width: '36px', height: '36px', borderRadius: '9px', border: `1px solid ${T.border2}`, background: T.surface3, color: T.textSub, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.18s', outline: 'none', flexShrink: 0 }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = T.text; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = T.textSub; }}>
          {theme === 'dark' ? <IconSun size={15} color="currentColor" /> : <IconMoon size={15} color="currentColor" />}
        </button>
      </header>

      {/* Main content */}
      <main style={{ maxWidth: '1160px', margin: '0 auto', padding: '32px 24px' }}>
        <div key={page} style={{ animation: 'fadeUp 0.28s ease' }}>
          {page === 'customers'  && <Customers  theme={theme} />}
          {page === 'products'   && <Products   theme={theme} />}
          {page === 'orders'     && <Orders     theme={theme} />}
          {page === 'orderitems' && <OrderItems theme={theme} />}
        </div>
      </main>
    </div>
  );
}