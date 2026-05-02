import React from 'react';

const SymbolTable = ({ symbols }) => {
  if (!symbols || symbols.length === 0) {
    return (
      <div className="empty-state">
        <div>Symbol table is empty.</div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Identifier Name</th>
            <th>Data Type</th>
            <th>Scope Level</th>
            <th>Line Declared</th>
          </tr>
        </thead>
        <tbody>
          {symbols.map((sym, index) => (
            <tr key={index}>
              <td>{index + 1}</td>
              <td style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>{sym.name}</td>
              <td>{sym.type}</td>
              <td>{sym.scope === 0 ? 'Global (0)' : `Local (${sym.scope})`}</td>
              <td>{sym.line}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SymbolTable;
