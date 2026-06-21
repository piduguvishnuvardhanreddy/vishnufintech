import React from 'react';
import { fmtINR } from '../../utils/formatters.js';

const BSRow = ({ label, value, color = '#94a3b8', bold = false, dashed = false, indent = false }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '7px 0',
    borderTop: dashed ? '1px dashed rgba(30,45,74,0.5)' : 'none',
    marginTop: dashed ? 4 : 0,
    paddingLeft: indent ? 12 : 0,
    borderLeft: indent ? '2px solid rgba(30,45,74,0.4)' : 'none',
  }}>
    <span style={{ fontSize: 12, color: bold ? '#e2e8f0' : '#94a3b8', fontWeight: bold ? 700 : 500 }}>
      {label}
    </span>
    <span style={{ fontSize: 12, color, fontWeight: bold ? 800 : 600, fontFamily: 'monospace' }}>
      {fmtINR(value)}
    </span>
  </div>
);

const BSColumn = ({ title, color, children, total, totalColor }) => (
  <div style={{
    background: 'rgba(2,8,23,0.3)',
    borderRadius: 12,
    padding: '16px 18px',
    border: '1px solid rgba(30,45,74,0.6)',
    flex: 1,
    minWidth: 240,
  }}>
    <div style={{
      fontSize: 10, fontWeight: 800, color, textTransform: 'uppercase',
      letterSpacing: '0.1em', marginBottom: 12, paddingBottom: 8,
      borderBottom: `1px solid ${color}30`,
    }}>
      {title}
    </div>
    {children}
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      marginTop: 10, paddingTop: 8,
      borderTop: `2px solid ${totalColor || color}`,
    }}>
      <span style={{ fontSize: 13, fontWeight: 800, color: '#e2e8f0' }}>TOTAL</span>
      <span style={{ fontSize: 14, fontWeight: 900, color: totalColor || color, fontFamily: 'monospace' }}>
        {fmtINR(total)}
      </span>
    </div>
  </div>
);

const BalanceSheet = ({ bs }) => {
  if (!bs) return null;

  const { assets, liabilities, capital, totalLiabilitiesAndCapital, balanceDiff, isBalanced, pnl } = bs;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(8,145,178,0.1))',
            border: '1px solid rgba(6,182,212,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>📋</div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>Balance Sheet</h3>
            <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>As at end of Financial Year</p>
          </div>
        </div>

        {/* Balance status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 16px', borderRadius: 999,
          background: isBalanced ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
          border: `1px solid ${isBalanced ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
          transition: 'all 0.4s ease',
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: isBalanced ? '#10b981' : '#f59e0b',
            boxShadow: `0 0 8px ${isBalanced ? '#10b981' : '#f59e0b'}`,
          }} />
          <span style={{ fontSize: 12, fontWeight: 800, color: isBalanced ? '#34d399' : '#fbbf24' }}>
            {isBalanced ? '✓ Balanced' : `⚠ Difference: ${fmtINR(balanceDiff)}`}
          </span>
        </div>
      </div>

      {/* P&L Summary */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(167,139,250,0.08), rgba(129,140,248,0.04))',
        border: '1px solid rgba(167,139,250,0.2)',
        borderRadius: 12, padding: '14px 18px',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12,
      }}>
        <div>
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Gross Receipts</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#34d399', fontFamily: 'monospace', marginTop: 4 }}>{fmtINR(pnl.grossReceipts)}</div>
        </div>
        <div>
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total Expenses</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#fb7185', fontFamily: 'monospace', marginTop: 4 }}>{fmtINR(pnl.totalExpenses)}</div>
        </div>
        <div>
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Net Profit</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: pnl.netProfit >= 0 ? '#34d399' : '#fb7185', fontFamily: 'monospace', marginTop: 4 }}>{fmtINR(pnl.netProfit)}</div>
        </div>
        <div>
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Profit Margin</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#a78bfa', fontFamily: 'monospace', marginTop: 4 }}>{pnl.profitMargin.toFixed(1)}%</div>
        </div>
      </div>

      {/* Two-column Balance Sheet */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>

        {/* ASSETS Column */}
        <BSColumn title="📈 Assets" color="#34d399" total={assets.total} totalColor="#34d399">
          {/* Current Assets */}
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
            Current Assets
          </div>
          <BSRow label="Cash & Bank Balance" value={assets.current.cashAndBank} color="#34d399" indent />
          <BSRow label="Sundry Debtors" value={assets.current.sundryDebtors} indent />
          <BSRow label="GST Receivable (ITC)" value={assets.current.gstReceivable} indent />
          <BSRow label="Sub-Total Current Assets" value={assets.current.total} color="#34d399" bold dashed />

          {/* Fixed Assets */}
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 12, marginBottom: 6 }}>
            Fixed Assets
          </div>
          <BSRow label="Equipment & Tools" value={assets.fixed.equipment} indent />
          <BSRow label="Sub-Total Fixed Assets" value={assets.fixed.total} color="#06b6d4" bold dashed />
        </BSColumn>

        {/* LIABILITIES + CAPITAL Column */}
        <BSColumn title="📉 Liabilities & Capital" color="#fb7185" total={totalLiabilitiesAndCapital} totalColor={isBalanced ? '#34d399' : '#f59e0b'}>
          {/* Current Liabilities */}
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
            Current Liabilities
          </div>
          <BSRow label="Sundry Creditors" value={liabilities.current.sundryCreditors} color="#fb7185" indent />
          <BSRow label="GST Payable" value={liabilities.current.gstPayable} indent />
          <BSRow label="Sub-Total Current Liabilities" value={liabilities.current.total} color="#fb7185" bold dashed />

          {/* Long-term */}
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 12, marginBottom: 6 }}>
            Long-Term Liabilities
          </div>
          <BSRow label="Business Loans" value={liabilities.longTerm.businessLoans} color="#f59e0b" indent />
          <BSRow label="Sub-Total LT Liabilities" value={liabilities.longTerm.total} color="#f59e0b" bold dashed />

          {/* Capital Account */}
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 12, marginBottom: 6 }}>
            Capital Account
          </div>
          <BSRow label="Opening Capital" value={capital.openingCapital} color="#818cf8" indent />
          <BSRow label="Add: Net Profit for Year" value={capital.netProfit} color={capital.netProfit >= 0 ? '#34d399' : '#fb7185'} indent />
          <BSRow label="Closing Capital Account" value={capital.total} color="#818cf8" bold dashed />
        </BSColumn>
      </div>

      {/* Balance confirmation */}
      {isBalanced && (
        <div style={{
          textAlign: 'center', padding: '10px 20px',
          background: 'rgba(16,185,129,0.05)',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: 10,
          color: '#34d399', fontSize: 12, fontWeight: 700,
        }}>
          ✅ Balance sheet tallies: Assets {fmtINR(assets.total)} = Liabilities + Capital {fmtINR(totalLiabilitiesAndCapital)}
        </div>
      )}
    </div>
  );
};

export default BalanceSheet;
