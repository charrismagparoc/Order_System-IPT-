import React from 'react';

export const s: { [key: string]: React.CSSProperties } = {
  formBox: { background: 'white', border: '1px solid #ddd', borderRadius: '6px', padding: '20px', marginBottom: '24px' },
  formRow: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
  input: { flex: 1, minWidth: '140px', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' },
  table: { width: '100%', borderCollapse: 'collapse', background: 'white', border: '1px solid #ddd', borderRadius: '6px' },
  thead: { background: '#2c3e50' },
  th: { padding: '10px 14px', textAlign: 'left', color: 'white', fontSize: '13px' },
  td: { padding: '9px 14px', fontSize: '13px', borderBottom: '1px solid #eee' },
  empty: { textAlign: 'center', padding: '20px', color: '#999' },
  btnPrimary: { padding: '8px 20px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  btnCancel: { padding: '8px 16px', background: '#eee', color: '#333', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  btnEdit: { background: '#f0ad4e', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '3px', cursor: 'pointer', marginRight: '4px' },
  btnDelete: { background: '#e74c3c', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '3px', cursor: 'pointer' },
};

export default s;