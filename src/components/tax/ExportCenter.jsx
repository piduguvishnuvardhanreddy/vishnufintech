import React, { useState } from 'react';
import { fmtINR, fmtDate } from '../../utils/formatters.js';

const ExportButton = ({ icon, label, description, color, bg, border, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    aria-label={`Export ${label}`}
    style={{
      display: 'flex', flexDirection: 'column', gap: 6,
      padding: '16px 18px', borderRadius: 12, cursor: disabled ? 'not-allowed' : 'pointer',
      background: disabled ? 'rgba(30,45,74,0.2)' : bg,
      border: `1px solid ${disabled ? 'rgba(30,45,74,0.4)' : border}`,
      transition: 'all 0.3s ease', textAlign: 'left',
      opacity: disabled ? 0.5 : 1,
    }}
    onMouseEnter={e => { if (!disabled) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${border}40`; } }}
    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
  >
    <div style={{ fontSize: 24 }}>{icon}</div>
    <div style={{ fontSize: 13, fontWeight: 800, color: disabled ? '#475569' : color }}>{label}</div>
    <div style={{ fontSize: 11, color: '#475569', lineHeight: '1.4' }}>{description}</div>
  </button>
);

const ExportCenter = ({ exportData }) => {
  const [status, setStatus] = useState('');
  const [exporting, setExporting] = useState(false);

  const showStatus = (msg, delay = 3000) => {
    setStatus(msg);
    setTimeout(() => setStatus(''), delay);
  };

  const handleExportCSV = () => {
    setExporting(true);
    try {
      const { bs, tax, opening, records = [], trail = [], readiness } = exportData;

      const sections = [
        ['=== FINANCIAL SUMMARY ==='],
        ['Field', 'Value'],
        ['Gross Receipts', Math.round(bs?.pnl?.grossReceipts || 0)],
        ['Total Expenses', Math.round(bs?.pnl?.totalExpenses || 0)],
        ['Net Profit', Math.round(bs?.pnl?.netProfit || 0)],
        ['Profit Margin', `${(bs?.pnl?.profitMargin || 0).toFixed(1)}%`],
        ['Presumptive Income (44ADA)', Math.round(tax?.presumptive?.presumptiveIncome || 0)],
        ['Estimated Tax (Optimal)', Math.round(Math.min(tax?.presumptive?.tax || 0, tax?.regular?.tax || 0))],
        ['Net Worth', Math.round(bs?.capital?.total || 0)],
        ['Cash & Bank', Math.round(bs?.assets?.current?.cashAndBank || 0)],
        ['Readiness Score', readiness?.score || 0],
        [],
        ['=== BALANCE SHEET — ASSETS ==='],
        ['Category', 'Amount'],
        ['Cash & Bank Balance', Math.round(bs?.assets?.current?.cashAndBank || 0)],
        ['Sundry Debtors', Math.round(bs?.assets?.current?.sundryDebtors || 0)],
        ['GST Receivable', Math.round(bs?.assets?.current?.gstReceivable || 0)],
        ['Equipment / Fixed Assets', Math.round(bs?.assets?.fixed?.equipment || 0)],
        ['TOTAL ASSETS', Math.round(bs?.assets?.total || 0)],
        [],
        ['=== BALANCE SHEET — LIABILITIES & CAPITAL ==='],
        ['Category', 'Amount'],
        ['Sundry Creditors', Math.round(bs?.liabilities?.current?.sundryCreditors || 0)],
        ['GST Payable', Math.round(bs?.liabilities?.current?.gstPayable || 0)],
        ['Business Loans', Math.round(bs?.liabilities?.longTerm?.businessLoans || 0)],
        ['Opening Capital', Math.round(bs?.capital?.openingCapital || 0)],
        ['Net Profit', Math.round(bs?.capital?.netProfit || 0)],
        ['TOTAL LIABILITIES + CAPITAL', Math.round(bs?.totalLiabilitiesAndCapital || 0)],
        [],
        ['=== AUDIT TRAIL ==='],
        ['Time', 'Field', 'Old Value', 'New Value'],
        ...trail.map(t => [t.timestamp, t.fieldLabel, t.oldDisplay, t.newDisplay]),
      ];

      const csv = sections.map(row => row.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ITR4_TaxReport_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showStatus('✅ Excel/CSV exported successfully!');
    } catch (e) {
      showStatus('❌ Export failed. Please try again.');
    }
    setExporting(false);
  };

  const handleExportJSON = () => {
    try {
      const json = JSON.stringify({
        exportedAt: new Date().toISOString(),
        ...exportData,
      }, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ITR4_FullData_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showStatus('✅ JSON data exported successfully!');
    } catch {
      showStatus('❌ JSON export failed.');
    }
  };

  const handlePrintPDF = () => {
    showStatus('🖨️ Opening print dialog...');
    setTimeout(() => window.print(), 300);
  };

  const hasData = (exportData?.bs?.pnl?.grossReceipts || 0) > 0 || (exportData?.opening?.ownerCapital || 0) > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(6,182,212,0.1))',
          border: '1px solid rgba(52,211,153,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
        }}>📤</div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>Export Center</h3>
          <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>
            Export full financial report, balance sheet, ITR mapping & audit trail
          </p>
        </div>
      </div>

      {/* Status message */}
      {status && (
        <div style={{
          padding: '10px 16px', borderRadius: 8,
          background: status.startsWith('✅') ? 'rgba(16,185,129,0.1)' : status.startsWith('❌') ? 'rgba(244,63,94,0.1)' : 'rgba(245,158,11,0.1)',
          border: `1px solid ${status.startsWith('✅') ? 'rgba(16,185,129,0.3)' : status.startsWith('❌') ? 'rgba(244,63,94,0.3)' : 'rgba(245,158,11,0.3)'}`,
          color: status.startsWith('✅') ? '#34d399' : status.startsWith('❌') ? '#fb7185' : '#fbbf24',
          fontSize: 12, fontWeight: 700, animation: 'fadeIn 0.2s ease',
        }}>
          {status}
        </div>
      )}

      {/* Export buttons grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <ExportButton
          icon="📊"
          label="Export Excel (CSV)"
          description="Financial summary, balance sheet, and audit trail in spreadsheet format"
          color="#34d399"
          bg="rgba(52,211,153,0.06)"
          border="rgba(52,211,153,0.25)"
          onClick={handleExportCSV}
        />
        <ExportButton
          icon="📋"
          label="Export JSON"
          description="Complete financial state dump — all fields, calculations, and mappings"
          color="#818cf8"
          bg="rgba(129,140,248,0.06)"
          border="rgba(129,140,248,0.25)"
          onClick={handleExportJSON}
        />
        <ExportButton
          icon="🖨️"
          label="Print / PDF"
          description="Print-optimized full report with all sections for CA review"
          color="#06b6d4"
          bg="rgba(6,182,212,0.06)"
          border="rgba(6,182,212,0.25)"
          onClick={handlePrintPDF}
        />
      </div>

      {/* Export includes */}
      <div style={{
        padding: '14px 16px', borderRadius: 12,
        background: 'rgba(2,8,23,0.4)',
        border: '1px solid rgba(30,45,74,0.6)',
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
          All exports include:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
          {[
            '📈 Financial Summary',
            '📋 Balance Sheet',
            '🧮 Tax Computation',
            '📄 ITR-4 Mapping',
            '🎯 Readiness Score',
            '📝 Audit Trail',
          ].map(item => (
            <div key={item} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 11, color: '#94a3b8',
            }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#818cf8', flexShrink: 0 }} />
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* Print only styles (invisible in UI) */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; color: black !important; }
          .glass-card { background: white !important; border: 1px solid #ddd !important; }
        }
      `}</style>
    </div>
  );
};

export default ExportCenter;
