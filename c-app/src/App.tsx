import React, { useState } from 'react';
import Customers from './components/Customers';
import Products from './components/Products';
import Orders from './components/Orders';
import OrderItems from './components/OrderItems';

function App() {
  const [page, setPage] = useState('customers');
  const pages = ['customers', 'products', 'orders', 'orderitems'];
  const icons: any = { customers: '👥', products: '📦', orders: '🛒', orderitems: '📋' };

  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="bg-gray-900/80 backdrop-blur border-b border-gray-800 px-8 py-4 flex items-center gap-3 sticky top-0 z-50 shadow-2xl">
        <div className="flex items-center gap-2 mr-8">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/40">C</div>
          <span className="text-white font-bold text-lg tracking-tight">C-App</span>
        </div>
        {pages.map(p => (
          <button key={p} onClick={() => setPage(p)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border-none cursor-pointer flex items-center gap-2 ${
              page === p
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-105'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}>
            <span>{icons[p]}</span>
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </nav>
      <div className="max-w-6xl mx-auto p-8">
        {page === 'customers' && <Customers />}
        {page === 'products' && <Products />}
        {page === 'orders' && <Orders />}
        {page === 'orderitems' && <OrderItems />}
      </div>
    </div>
  );
}

export default App;