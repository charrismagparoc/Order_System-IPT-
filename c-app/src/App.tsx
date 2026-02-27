import React, { useState } from 'react';
import Customers from './components/Customers';
import Products from './components/Products';
import Orders from './components/Orders';
import OrderItems from './components/OrderItems';

function App() {
  const [page, setPage] = useState('customers');

  return (
    <div>
      <nav style={{ background: '#2c3e50', padding: '12px 20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <span style={{ color: 'white', fontWeight: 'bold', fontSize: '18px', marginRight: '20px' }}>C-App</span>
        {['customers', 'products', 'orders', 'orderitems'].map(p => (
          <button key={p} onClick={() => setPage(p)} style={{
            background: page === p ? '#3498db' : 'transparent',
            color: page === p ? 'white' : '#ccc',
            border: 'none', padding: '8px 16px', cursor: 'pointer', borderRadius: '4px', fontSize: '14px'
          }}>
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </nav>
      <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
        {page === 'customers' && <Customers />}
        {page === 'products' && <Products />}
        {page === 'orders' && <Orders />}
        {page === 'orderitems' && <OrderItems />}
      </div>
    </div>
  );
}

export default App;