import React from 'react';

const LedgerTable = ({ records, fmt }) => {
  return (
    <div className="glass-card" style={{ padding: 24, overflow: 'hidden' }}>
      <div className="section-header">
        <h3>Audited Financial Ledger</h3>
        <span style={{ fontSize: 11, color: '#475569', marginLeft: 'auto', marginRight: 0 }}>
          {records.length} {records.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      {records.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 24px',
          border: '1px dashed rgba(30, 45, 74, 0.6)', borderRadius: 12,
        }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>📭</div>
          <div style={{ fontWeight: 700, color: '#475569', fontSize: 14, marginBottom: 8 }}>Ledger is empty</div>
          <div style={{ color: '#1e2d4a', fontSize: 12 }}>Paste a transaction on the left and click "Run AI Tax Audit" to see results here.</div>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Transaction Text</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Tax Category</th>
                <th>Tax Saved</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {records.map(r => (
                <tr key={r.id} className="fade-in">
                  <td style={{ maxWidth: 220, color: '#94a3b8', fontSize: 12 }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }} title={r.raw_transaction_text}>
                      {r.raw_transaction_text}
                    </div>
                  </td>
                  <td>
                    <span className={
                      r.transaction_type === 'INCOME' ? 'tag-income' :
                      r.transaction_type === 'EXPENSE' ? 'tag-expense' : 'tag-unknown'
                    }>{r.transaction_type || 'UNKNOWN'}</span>
                  </td>
                  <td style={{ fontWeight: 700, color: '#e2e8f0', fontFamily: 'monospace', fontSize: 13 }}>
                    {fmt(parseFloat(r.clean_amount || 0))}
                  </td>
                  <td style={{ fontSize: 11, color: '#6366f1', maxWidth: 180 }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }} title={r.tax_category}>
                      {r.tax_category || '—'}
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: '#34d399', fontFamily: 'monospace', fontSize: 13 }}>
                    {fmt(parseFloat(r.estimated_tax_saved || 0))}
                  </td>
                  <td style={{ fontSize: 11, color: '#475569', whiteSpace: 'nowrap' }}>
                    {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default LedgerTable;
