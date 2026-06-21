/**
 * TaxAdvisor.jsx — Premium CA-Grade Tax Intelligence Platform
 * 
 * Orchestrates all tax workspace components into a unified interface.
 * Features 12 advanced modules including Balance Sheet, ITR-4 Mapping,
 * AI Insights, Filing Navigator, Readiness Score, and Audit Trail.
 */

import React, { useState, useCallback, useMemo } from 'react';
import { useFinancialState } from '../hooks/useFinancialState.js';
import { useAuditTrail } from '../hooks/useAuditTrail.js';
import { computeReadiness } from '../utils/readinessEngine.js';
import { fmtINR } from '../utils/formatters.js';

// Sub-components
import OpeningBalanceDesigner from './tax/OpeningBalanceDesigner.jsx';
import FinancialKPIs from './tax/FinancialKPIs.jsx';
import BalanceSheet from './tax/BalanceSheet.jsx';
import ITR4Memo from './tax/ITR4Memo.jsx';
import FilingNavigator from './tax/FilingNavigator.jsx';
import TaxIntelligence from './tax/TaxIntelligence.jsx';
import ReadinessScore from './tax/ReadinessScore.jsx';
import AuditTrail from './tax/AuditTrail.jsx';
import ExportCenter from './tax/ExportCenter.jsx';

// Navigation sections
const SECTIONS = [
  { id: 'kpi', label: 'Dashboard', icon: '📊', shortLabel: 'Dashboard' },
  { id: 'opening', label: 'Opening Balances', icon: '⚙️', shortLabel: 'Balances' },
  { id: 'balance-sheet', label: 'Balance Sheet', icon: '📋', shortLabel: 'BS' },
  { id: 'filing', label: 'Filing Navigator', icon: '📄', shortLabel: 'Filing' },
  { id: 'itr-memo', label: 'ITR-4 Memo', icon: '🗂️', shortLabel: 'ITR Memo' },
  { id: 'intelligence', label: 'Tax Intelligence', icon: '🧠', shortLabel: 'AI' },
  { id: 'readiness', label: 'Readiness', icon: '🎯', shortLabel: 'Ready' },
  { id: 'audit', label: 'Audit Trail', icon: '📝', shortLabel: 'Audit' },
  { id: 'export', label: 'Export', icon: '📤', shortLabel: 'Export' },
];

// Toast notification
const Toast = ({ message, visible }) => (
  <div style={{
    position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
    padding: '12px 20px', borderRadius: 10,
    background: 'rgba(17,24,39,0.95)', backdropFilter: 'blur(12px)',
    border: '1px solid rgba(52,211,153,0.4)', color: '#34d399',
    fontSize: 13, fontWeight: 700, boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    transition: 'all 0.3s ease',
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(10px)',
    pointerEvents: 'none',
  }}>
    {message}
  </div>
);

// Sticky summary header
const StickyHeader = ({ totalIncome, optimalTax, score, isBalanced, activeSection }) => {
  const { color } = score >= 90 ? { color: '#34d399' } : score >= 70 ? { color: '#fbbf24' } : { color: '#818cf8' };
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      padding: '10px 20px', borderRadius: 12,
      background: 'rgba(17,24,39,0.85)', backdropFilter: 'blur(10px)',
      border: '1px solid rgba(30,45,74,0.8)',
      flexWrap: 'wrap', gap: 12,
      marginBottom: 20,
      position: 'sticky', top: 65, zIndex: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399' }} />
        <span style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>Receipts</span>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#34d399', fontFamily: 'monospace' }}>{fmtINR(totalIncome)}</span>
      </div>
      <div style={{ width: 1, height: 20, background: 'rgba(30,45,74,0.8)' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fb7185', boxShadow: '0 0 8px #fb7185' }} />
        <span style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>Est. Tax</span>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#fb7185', fontFamily: 'monospace' }}>{fmtINR(optimalTax)}</span>
      </div>
      <div style={{ width: 1, height: 20, background: 'rgba(30,45,74,0.8)' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>Balance Sheet</span>
        <span style={{ fontSize: 11, fontWeight: 800, color: isBalanced ? '#34d399' : '#fbbf24' }}>
          {isBalanced ? '✓ Balanced' : '⚠ Unbalanced'}
        </span>
      </div>
      <div style={{ width: 1, height: 20, background: 'rgba(30,45,74,0.8)' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>Filing Ready</span>
        <span style={{ fontSize: 13, fontWeight: 900, color, fontFamily: 'monospace' }}>{score}%</span>
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 10, color: '#475569', fontWeight: 600 }}>Viewing:</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#818cf8' }}>
          {SECTIONS.find(s => s.id === activeSection)?.label || 'Dashboard'}
        </span>
      </div>
    </div>
  );
};

// Section wrapper card
const SectionCard = ({ children }) => (
  <div className="glass-card" style={{ padding: '24px', animationFillMode: 'both' }}>
    {children}
  </div>
);

const TaxAdvisor = ({ records, totalIncome, totalExpense, fmt }) => {
  const [activeSection, setActiveSection] = useState('kpi');
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  }, []);

  // Central state
  const financial = useFinancialState(totalIncome, totalExpense);
  const { trail, logChange, clearTrail } = useAuditTrail();

  // Handle field changes with audit logging
  const handleFieldChange = useCallback((field, newValue) => {
    const oldValue = financial.opening[field] ?? 0;
    if (oldValue !== newValue) {
      logChange(
        FIELD_LABELS[field] || field,
        oldValue,
        newValue,
        'Opening Balance'
      );
    }
    financial.setOpening(field, newValue);
  }, [financial, logChange]);

  const handleTaxSlabChange = useCallback((newSlab) => {
    logChange('Tax Slab', `${financial.taxSlab * 100}%`, `${newSlab * 100}%`, 'Tax Config');
    financial.setTaxSlab(newSlab);
    showToast(`✓ Tax slab updated to ${newSlab * 100}%`);
  }, [financial, logChange, showToast]);

  // Readiness state for the score engine
  const readinessState = useMemo(() => ({
    opening: financial.opening,
    totalIncome,
    totalExpense,
    taxSlab: financial.taxSlab,
    isBalanced: financial.isBalanced,
    advanceTaxReviewed: financial.advanceTaxReviewed,
    itrMemoReviewed: financial.itrMemoReviewed,
  }), [financial, totalIncome, totalExpense]);

  const readiness = useMemo(() => computeReadiness(readinessState), [readinessState]);

  // KPI data
  const kpiData = useMemo(() => ({
    grossReceipts: totalIncome,
    presumptiveIncome: financial.presumptive.presumptiveIncome,
    taxableIncome: financial.presumptive.presumptiveIncome,
    estimatedTax: financial.optimalTax,
    netWorth: financial.bs?.capital?.total ?? 0,
    cashPosition: financial.bs?.assets?.current?.cashAndBank ?? 0,
  }), [totalIncome, financial]);

  // Export data bundle
  const exportData = useMemo(() => ({
    bs: financial.bs,
    tax: { presumptive: financial.presumptive, regular: financial.regular },
    opening: financial.opening,
    records,
    trail,
    readiness,
    exportedAt: new Date().toISOString(),
  }), [financial, records, trail, readiness]);

  // ITR-4 Memo calcs
  const itrCalcs = useMemo(() => ({
    bs: financial.bs,
    tax: { presumptive: financial.presumptive, regular: financial.regular },
    opening: financial.opening,
  }), [financial]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Sticky Summary Header */}
      <StickyHeader
        totalIncome={totalIncome}
        optimalTax={financial.optimalTax}
        score={readiness.score}
        isBalanced={financial.isBalanced}
        activeSection={activeSection}
      />

      {/* Tax Slab Selector (always visible) */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
        padding: '12px 18px', borderRadius: 12,
        background: 'rgba(2,8,23,0.4)', border: '1px solid rgba(30,45,74,0.7)',
      }}>
        <div>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>Income Tax Slab</span>
          <p style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>All calculations use this rate</p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[0, 0.05, 0.10, 0.15, 0.20, 0.30].map(slab => (
            <button
              key={slab}
              onClick={() => handleTaxSlabChange(slab)}
              style={{
                padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 700,
                background: financial.taxSlab === slab ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : 'rgba(30,45,74,0.5)',
                border: financial.taxSlab === slab ? 'none' : '1px solid rgba(30,45,74,0.8)',
                color: financial.taxSlab === slab ? 'white' : '#475569',
                transition: 'all 0.2s',
              }}
            >
              {slab === 0 ? 'Nil' : `${slab * 100}%`}
            </button>
          ))}
        </div>
      </div>

      {/* Section Navigation */}
      <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
        <div style={{ display: 'flex', gap: 4, minWidth: 'max-content' }}>
          {SECTIONS.map(sec => (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id)}
              style={{
                padding: '8px 14px', borderRadius: 8, cursor: 'pointer',
                background: activeSection === sec.id ? 'rgba(79,70,229,0.15)' : 'transparent',
                border: activeSection === sec.id ? '1px solid rgba(79,70,229,0.4)' : '1px solid transparent',
                color: activeSection === sec.id ? '#818cf8' : '#475569',
                fontSize: 12, fontWeight: 700, transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 5,
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => { if (activeSection !== sec.id) { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.background = 'rgba(30,45,74,0.4)'; } }}
              onMouseLeave={e => { if (activeSection !== sec.id) { e.currentTarget.style.color = '#475569'; e.currentTarget.style.background = 'transparent'; } }}
              aria-current={activeSection === sec.id ? 'page' : undefined}
            >
              <span>{sec.icon}</span>
              <span>{sec.shortLabel}</span>
              {sec.id === 'audit' && trail.length > 0 && (
                <span style={{
                  background: '#818cf8', color: 'white', borderRadius: '50%',
                  width: 16, height: 16, fontSize: 9, fontWeight: 900,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {trail.length > 9 ? '9+' : trail.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Section Content */}
      <div className="fade-in" key={activeSection}>
        <SectionCard>
          {activeSection === 'kpi' && (
            <FinancialKPIs data={kpiData} />
          )}

          {activeSection === 'opening' && (
            <OpeningBalanceDesigner
              opening={financial.opening}
              onFieldChange={handleFieldChange}
            />
          )}

          {activeSection === 'balance-sheet' && (
            <BalanceSheet bs={financial.bs} />
          )}

          {activeSection === 'filing' && (
            <FilingNavigator
              readinessScore={readiness.score}
              onStepChange={(step) => {
                if (step === 4) {
                  financial.setAdvanceTaxReviewed(true);
                  showToast('✓ Filing navigator reviewed');
                }
              }}
            />
          )}

          {activeSection === 'itr-memo' && (
            <ITR4Memo
              calcs={itrCalcs}
            />
          )}

          {activeSection === 'intelligence' && (
            <TaxIntelligence
              state={{ ...financial.opening, totalIncome, totalExpense }}
              bs={financial.bs}
              tax={{ presumptive: financial.presumptive, regular: financial.regular }}
            />
          )}

          {activeSection === 'readiness' && (
            <ReadinessScore state={readinessState} />
          )}

          {activeSection === 'audit' && (
            <AuditTrail
              trail={trail}
              onClear={() => {
                clearTrail();
                showToast('✓ Audit trail cleared');
              }}
            />
          )}

          {activeSection === 'export' && (
            <ExportCenter exportData={exportData} />
          )}
        </SectionCard>
      </div>

      {/* Legacy CA Report CSV button (preserved) */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
        <button
          onClick={() => {
            if (!records || records.length === 0) return;
            const headers = ['Date', 'Transaction Text', 'Type', 'Amount (INR)', 'Tax Category'];
            const rows = records.map(r => [
              new Date(r.created_at).toLocaleDateString('en-IN'),
              `"${(r.raw_transaction_text || '').replace(/"/g, '""')}"`,
              r.transaction_type,
              r.clean_amount || 0,
              `"${(r.tax_category || '').replace(/"/g, '""')}"`,
            ]);
            const csv = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.setAttribute('href', url);
            link.setAttribute('download', `CA_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast('✓ Ledger CSV exported!');
          }}
          disabled={!records || records.length === 0}
          style={{
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.25)',
            color: '#818cf8', padding: '7px 16px', borderRadius: 8,
            fontSize: 11, fontWeight: 700, cursor: records?.length > 0 ? 'pointer' : 'not-allowed',
            opacity: records?.length > 0 ? 1 : 0.5, transition: 'all 0.2s',
          }}
        >
          📥 Export Ledger CSV
        </button>
      </div>

      {/* Toast */}
      <Toast message={toastMsg} visible={toastVisible} />
    </div>
  );
};

// Field label map for audit trail
const FIELD_LABELS = {
  ownerCapital: "Owner's Capital",
  cashAndBank: 'Cash & Bank Balance',
  equipment: 'Equipment / Fixed Assets',
  sundryDebtors: 'Sundry Debtors',
  sundryCreditors: 'Sundry Creditors',
  businessLoans: 'Business Loans',
  gstReceivable: 'GST Receivable',
  gstPayable: 'GST Payable',
};

export default TaxAdvisor;
