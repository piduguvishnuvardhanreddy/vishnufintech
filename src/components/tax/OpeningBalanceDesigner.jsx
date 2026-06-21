import React, { useState } from 'react';
import { fmtINR } from '../../utils/formatters.js';
import { computeOpeningBalanceSummary } from '../../utils/balanceSheetEngine.js';

const FIELDS = [
  {
    key: 'ownerCapital',
    label: "Owner's Capital",
    icon: '👤',
    description: 'Proprietor opening capital',
    color: '#818cf8',
    side: 'equity',
  },
  {
    key: 'cashAndBank',
    label: 'Cash & Bank Balance',
    icon: '🏦',
    description: 'Opening cash + all bank accounts',
    color: '#34d399',
    side: 'asset',
  },
  {
    key: 'equipment',
    label: 'Equipment / Fixed Assets',
    icon: '💻',
    description: 'Laptops, tools, office equipment',
    color: '#06b6d4',
    side: 'asset',
  },
  {
    key: 'sundryDebtors',
    label: 'Sundry Debtors',
    icon: '📤',
    description: 'Outstanding receivables from clients',
    color: '#a78bfa',
    side: 'asset',
  },
  {
    key: 'sundryCreditors',
    label: 'Sundry Creditors',
    icon: '📥',
    description: 'Amounts payable to vendors',
    color: '#fb7185',
    side: 'liability',
  },
  {
    key: 'businessLoans',
    label: 'Business Loans',
    icon: '🏛️',
    description: 'Bank loans, term loans',
    color: '#f59e0b',
    side: 'liability',
  },
  {
    key: 'gstReceivable',
    label: 'GST Receivable (ITC)',
    icon: '📑',
    description: 'Input tax credit balance',
    color: '#34d399',
    side: 'asset',
  },
  {
    key: 'gstPayable',
    label: 'GST Payable',
    icon: '🧾',
    description: 'Output GST liability',
    color: '#fb7185',
    side: 'liability',
  },
];

const BalanceIndicator = ({ summary }) => {
  const { isBalanced, diff, totalAssets, totalLiabilities, netWorth } = summary;
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      padding: '16px 20px',
      background: isBalanced ? 'rgba(16,185,129,0.05)' : 'rgba(245,158,11,0.05)',
      border: `1px solid ${isBalanced ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.3)'}`,
      borderRadius: 12,
      transition: 'all 0.4s ease',
    }}>
      {/* Balance status badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: isBalanced ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>
            {isBalanced ? '✓' : '⚠'}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: isBalanced ? '#34d399' : '#fbbf24' }}>
              {isBalanced ? 'Opening Balances Balanced' : 'Balance Difference Detected'}
            </div>
            {!isBalanced && (
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                Difference: {fmtINR(diff)} — Adjust asset/liability values
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 999,
            background: isBalanced ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
            color: isBalanced ? '#34d399' : '#fbbf24',
            border: `1px solid ${isBalanced ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
          }}>
            {isBalanced ? '✓ BALANCED' : '⚠ UNBALANCED'}
          </span>
        </div>
      </div>

      {/* Summary figures */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {[
          { label: 'Total Assets', value: totalAssets, color: '#34d399' },
          { label: 'Total Liabilities', value: totalLiabilities, color: '#fb7185' },
          { label: 'Net Worth (Capital)', value: netWorth, color: '#818cf8' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'rgba(2,8,23,0.4)', borderRadius: 8, padding: '10px 12px',
            border: '1px solid rgba(30,45,74,0.6)',
          }}>
            <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
            <div style={{ fontSize: 15, fontWeight: 800, color, marginTop: 4, fontFamily: 'monospace' }}>{fmtINR(value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CurrencyInput = ({ field, value, onChange }) => {
  const [focused, setFocused] = useState(false);
  const [rawInput, setRawInput] = useState('');

  const handleFocus = () => {
    setFocused(true);
    setRawInput(value === 0 ? '' : String(value));
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseFloat(rawInput.replace(/[₹,\s]/g, '')) || 0;
    onChange(field.key, Math.max(0, parsed));
  };

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^0-9.]/g, '');
    setRawInput(raw);
  };

  const colorMap = {
    asset: 'rgba(52,211,153,0.12)',
    liability: 'rgba(251,113,133,0.12)',
    equity: 'rgba(129,140,248,0.12)',
  };

  return (
    <div style={{
      background: colorMap[field.side] || 'rgba(17,24,39,0.4)',
      border: `1px solid ${focused ? field.color : 'rgba(30,45,74,0.7)'}`,
      borderRadius: 12,
      padding: '14px 16px',
      transition: 'all 0.3s ease',
      boxShadow: focused ? `0 0 0 3px ${field.color}20` : 'none',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{ fontSize: 16 }}>{field.icon}</span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0' }}>{field.label}</div>
          <div style={{ fontSize: 10, color: '#475569', marginTop: 1 }}>{field.description}</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <span style={{
            fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
            background: field.side === 'asset' ? 'rgba(52,211,153,0.15)' : field.side === 'liability' ? 'rgba(251,113,133,0.15)' : 'rgba(129,140,248,0.15)',
            color: field.side === 'asset' ? '#34d399' : field.side === 'liability' ? '#fb7185' : '#818cf8',
            border: `1px solid ${field.side === 'asset' ? 'rgba(52,211,153,0.3)' : field.side === 'liability' ? 'rgba(251,113,133,0.3)' : 'rgba(129,140,248,0.3)'}`,
            textTransform: 'uppercase', letterSpacing: '0.08em',
          }}>
            {field.side}
          </span>
        </div>
      </div>
      <div style={{ position: 'relative' }}>
        <span style={{
          position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
          color: field.color, fontWeight: 700, fontSize: 14, fontFamily: 'monospace',
        }}>₹</span>
        <input
          type="text"
          inputMode="numeric"
          value={focused ? rawInput : value.toLocaleString('en-IN')}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder="0"
          style={{
            width: '100%', paddingLeft: 26, paddingRight: 10,
            paddingTop: 8, paddingBottom: 8,
            background: 'rgba(2,8,23,0.6)',
            border: 'none',
            borderRadius: 8,
            color: '#f1f5f9', fontFamily: 'monospace', fontSize: 15, fontWeight: 700,
            outline: 'none',
          }}
          aria-label={field.label}
        />
      </div>
    </div>
  );
};

const OpeningBalanceDesigner = ({ opening, onFieldChange }) => {
  const summary = computeOpeningBalanceSummary(opening);

  const assetFields = FIELDS.filter(f => f.side === 'asset');
  const liabilityFields = FIELDS.filter(f => f.side === 'liability');
  const equityFields = FIELDS.filter(f => f.side === 'equity');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 16, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(129,140,248,0.2), rgba(79,70,229,0.1))',
          border: '1px solid rgba(129,140,248,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
        }}>⚙️</div>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: '#e2e8f0' }}>Opening Balance Designer</h3>
          <p style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
            Set your FY opening figures. Values auto-update the Balance Sheet and ITR-4 Memo in real time.
          </p>
        </div>
      </div>

      {/* Balance Indicator */}
      <BalanceIndicator summary={summary} />

      {/* Equity */}
      <div>
        <div style={{ fontSize: 10, fontWeight: 800, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
          📊 Capital & Equity
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
          {equityFields.map(f => (
            <CurrencyInput key={f.key} field={f} value={opening[f.key] ?? 0} onChange={onFieldChange} />
          ))}
        </div>
      </div>

      {/* Assets */}
      <div>
        <div style={{ fontSize: 10, fontWeight: 800, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
          📈 Assets
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
          {assetFields.map(f => (
            <CurrencyInput key={f.key} field={f} value={opening[f.key] ?? 0} onChange={onFieldChange} />
          ))}
        </div>
      </div>

      {/* Liabilities */}
      <div>
        <div style={{ fontSize: 10, fontWeight: 800, color: '#fb7185', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
          📉 Liabilities
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
          {liabilityFields.map(f => (
            <CurrencyInput key={f.key} field={f} value={opening[f.key] ?? 0} onChange={onFieldChange} />
          ))}
        </div>
      </div>

      {/* Tip */}
      <div style={{
        padding: '12px 16px', borderRadius: 10,
        background: 'rgba(129,140,248,0.04)',
        border: '1px solid rgba(129,140,248,0.15)',
        fontSize: 11, color: '#475569', lineHeight: '1.6',
      }}>
        💡 <strong style={{ color: '#818cf8' }}>Tip:</strong> Enter amounts as of April 1st of the filing year. 
        For Section 44ADA, you don't need to maintain formal books — but these figures are required in 
        <strong style={{ color: '#94a3b8' }}> Financial Particulars of the Business</strong> on the ITR-4 portal.
      </div>
    </div>
  );
};

export default OpeningBalanceDesigner;
