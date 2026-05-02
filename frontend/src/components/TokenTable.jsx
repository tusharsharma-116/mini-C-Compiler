import React from 'react';

const TokenTable = ({ tokens }) => {
  if (!tokens || tokens.length === 0) {
    return (
      <div className="empty-state">
        <div>No tokens available.</div>
      </div>
    );
  }

  const getBadgeClass = (type) => {
    switch(type) {
      case 'KEYWORD': return 'badge-keyword';
      case 'IDENTIFIER': return 'badge-identifier';
      case 'NUMBER': return 'badge-number';
      case 'OPERATOR': return 'badge-operator';
      default: return '';
    }
  };

  return (
    <div className="fade-in">
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Type</th>
            <th>Value</th>
            <th>Line</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((token, index) => (
            <tr key={index}>
              <td>{index + 1}</td>
              <td>
                <span className={`badge ${getBadgeClass(token.type)}`}>
                  {token.type}
                </span>
              </td>
              <td>{token.value}</td>
              <td>{token.line}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TokenTable;
