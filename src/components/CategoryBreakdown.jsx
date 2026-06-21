import React from 'react';

const CategoryBreakdown = ({ records, fmt }) => {
  const incomes = records.filter(r => r.transaction_type === 'INCOME');
  const expenses = records.filter(r => r.transaction_type === 'EXPENSE');

  const totalIncome = incomes.reduce((sum, r) => sum + parseFloat(r.clean_amount || 0), 0);
  const totalExpense = expenses.reduce((sum, r) => sum + parseFloat(r.clean_amount || 0), 0);

  // Group incomes by category
  const incomeCategories = {};
  incomes.forEach(r => {
    const cat = r.tax_category || 'Freelance Earnings';
    incomeCategories[cat] = (incomeCategories[cat] || 0) + parseFloat(r.clean_amount || 0);
  });

  // Group expenses by category
  const expenseCategories = {};
  expenses.forEach(r => {
    const cat = r.tax_category || 'General Business Expenditure';
    expenseCategories[cat] = (expenseCategories[cat] || 0) + parseFloat(r.clean_amount || 0);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} className="fade-in">
      {/* Income breakdown */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div className="section-header">
          <h3>📈 Income Sources & Options</h3>
        </div>
        {Object.keys(incomeCategories).length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#475569', fontSize: 13 }}>
            No income entries logged yet. Paste an invoice receipt on the left to test.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {Object.entries(incomeCategories)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, val]) => {
                const pct = totalIncome > 0 ? (val / totalIncome) * 100 : 0;
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                      <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{cat}</span>
                      <span style={{ color: '#34d399', fontWeight: 700, fontFamily: 'monospace' }}>
                        {fmt(val)} ({Math.round(pct)}%)
                      </span>
                    </div>
                    <div style={{ width: '100%', height: 8, background: 'rgba(2,8,23,0.5)', borderRadius: 999, overflow: 'hidden', border: '1px solid rgba(30,45,74,0.3)' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(to right, #10b981, #059669)', borderRadius: 999 }} />
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Expense breakdown */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div className="section-header">
          <h3>📉 Business Expenses & Deductions</h3>
        </div>
        {Object.keys(expenseCategories).length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#475569', fontSize: 13 }}>
            No expense entries logged yet. Audited expenses will classify here under Section 37(1).
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {Object.entries(expenseCategories)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, val]) => {
                const pct = totalExpense > 0 ? (val / totalExpense) * 100 : 0;
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                      <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{cat}</span>
                      <span style={{ color: '#fb7185', fontWeight: 700, fontFamily: 'monospace' }}>
                        {fmt(val)} ({Math.round(pct)}%)
                      </span>
                    </div>
                    <div style={{ width: '100%', height: 8, background: 'rgba(2,8,23,0.5)', borderRadius: 999, overflow: 'hidden', border: '1px solid rgba(30,45,74,0.3)' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(to right, #f43f5e, #fb7185)', borderRadius: 999 }} />
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryBreakdown;
