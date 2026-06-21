import React from 'react';
import { useCountUp } from '../../hooks/useCountUp.js';
import { fmtINR, fmtAbbrev } from '../../utils/formatters.js';

const KPI_CONFIGS = [
  {
    key: 'grossReceipts',
    label: 'Gross Receipts',
    icon: '📈',
    gradient: 'linear-gradient(135deg, rgba(52,211,153,0.15) 0%, rgba(16,185,129,0.05) 100%)',
    border: 'rgba(52,211,153,0.25)',
    color: '#34d399',
    glow: '0 0 30px rgba(52,211,153,0.12)',
    description: 'Total professional income',
  },
  {
    key: 'presumptiveIncome',
    label: 'Presumptive Income',
    icon: '🧮',
    gradient: 'linear-gradient(135deg, rgba(129,140,248,0.15) 0%, rgba(99,102,241,0.05) 100%)',
    border: 'rgba(129,140,248,0.25)',
    color: '#818cf8',
    glow: '0 0 30px rgba(129,140,248,0.12)',
    description: '50% of gross receipts (44ADA)',
  },
  {
    key: 'taxableIncome',
    label: 'Taxable Income',
    icon: '📊',
    gradient: 'linear-gradient(135deg, rgba(167,139,250,0.15) 0%, rgba(124,58,237,0.05) 100%)',
    border: 'rgba(167,139,250,0.25)',
    color: '#a78bfa',
    glow: '0 0 30px rgba(167,139,250,0.12)',
    description: 'Optimal declared income',
  },
  {
    key: 'estimatedTax',
    label: 'Estimated Tax',
    icon: '🏛️',
    gradient: 'linear-gradient(135deg, rgba(251,113,133,0.15) 0%, rgba(244,63,94,0.05) 100%)',
    border: 'rgba(251,113,133,0.25)',
    color: '#fb7185',
    glow: '0 0 30px rgba(251,113,133,0.12)',
    description: 'Best-case tax liability (incl. cess)',
  },
  {
    key: 'netWorth',
    label: 'Net Worth',
    icon: '💎',
    gradient: 'linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(8,145,178,0.05) 100%)',
    border: 'rgba(6,182,212,0.25)',
    color: '#06b6d4',
    glow: '0 0 30px rgba(6,182,212,0.12)',
    description: 'Capital − Liabilities',
  },
  {
    key: 'cashPosition',
    label: 'Cash Position',
    icon: '💵',
    gradient: 'linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(217,119,6,0.05) 100%)',
    border: 'rgba(245,158,11,0.25)',
    color: '#fbbf24',
    glow: '0 0 30px rgba(245,158,11,0.12)',
    description: 'Current cash & bank balance',
  },
];

const KPICard = ({ config, value, index }) => {
  const animated = useCountUp(value, 1000, index * 80);
  const displayValue = fmtAbbrev(animated);

  return (
    <div
      style={{
        background: config.gradient,
        border: `1px solid ${config.border}`,
        borderRadius: 16,
        padding: '20px 20px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        cursor: 'default',
        animation: `kpiSlideIn 0.4s ease ${index * 60}ms both`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = config.glow;
        e.currentTarget.style.borderColor = config.color;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = config.border;
      }}
      role="region"
      aria-label={`${config.label}: ${fmtINR(value)}`}
    >
      {/* Background glow orb */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: config.color,
        opacity: 0.06,
        filter: 'blur(20px)',
        pointerEvents: 'none',
      }} />

      {/* Icon + Label row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: `${config.color}20`,
            border: `1px solid ${config.color}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
          }}>
            {config.icon}
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {config.label}
          </span>
        </div>
      </div>

      {/* Value */}
      <div style={{
        fontSize: 24, fontWeight: 900, color: config.color,
        fontFamily: 'monospace', letterSpacing: '-0.02em',
        lineHeight: 1.1,
      }}>
        {displayValue}
      </div>

      {/* Full formatted value */}
      <div style={{ fontSize: 11, color: '#475569', fontFamily: 'monospace' }}>
        {fmtINR(value)}
      </div>

      {/* Description */}
      <div style={{ fontSize: 11, color: '#475569', marginTop: 2, lineHeight: '1.4' }}>
        {config.description}
      </div>
    </div>
  );
};

const FinancialKPIs = ({ data }) => {
  const {
    grossReceipts = 0,
    presumptiveIncome = 0,
    taxableIncome = 0,
    estimatedTax = 0,
    netWorth = 0,
    cashPosition = 0,
  } = data;

  const values = {
    grossReceipts,
    presumptiveIncome,
    taxableIncome,
    estimatedTax,
    netWorth,
    cashPosition,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 12, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(6,182,212,0.1))',
          border: '1px solid rgba(52,211,153,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
        }}>📊</div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>Financial Intelligence Dashboard</h3>
          <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>Live KPI overview — updates instantly from your ledger</p>
        </div>
      </div>

      {/* KPI Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 14,
      }}>
        {KPI_CONFIGS.map((config, i) => (
          <KPICard key={config.key} config={config} value={values[config.key]} index={i} />
        ))}
      </div>
    </div>
  );
};

export default FinancialKPIs;
