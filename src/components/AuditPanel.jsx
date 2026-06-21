import React from 'react';

const AuditPanel = ({
  inputText,
  setInputText,
  runAudit,
  loading,
  statusMsg,
  isError,
  creditsLeft,
  isPremium,
  creditsWarning
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Input Card */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div className="section-header">
          <h3>Ingest Transaction</h3>
        </div>
        <textarea
          id="transaction-input"
          rows={6}
          className="input-field"
          placeholder="Paste your transaction text here…&#10;&#10;e.g. Received ₹85,000 from client for web dev project"
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          style={{ padding: '14px', fontSize: 13, resize: 'vertical', lineHeight: '1.7', minHeight: 140, marginBottom: 12 }}
        />
        <button
          id="run-audit-btn"
          className="btn-primary"
          onClick={runAudit}
          disabled={loading || !inputText.trim()}
          style={{ width: '100%', padding: 13, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}
        >
          {loading ? (
            <>
              <div className="spinner" />
              <span>Analysing…</span>
            </>
          ) : (
            <>
              <span>🤖</span>
              <span>Run AI Tax Audit</span>
            </>
          )}
        </button>

        {statusMsg && (
          <div style={{
            marginTop: 12, padding: '11px 14px', borderRadius: 10, fontSize: 12, lineHeight: '1.6',
            background: isError ? 'rgba(244,63,94,0.08)' : 'rgba(16,185,129,0.08)',
            border: `1px solid ${isError ? 'rgba(244,63,94,0.25)' : 'rgba(16,185,129,0.25)'}`,
            color: isError ? '#fb7185' : '#34d399',
          }}>{statusMsg}</div>
        )}
      </div>

      {/* Credits/Paywall card */}
      {creditsWarning && !isPremium && (
        <div className="paywall-overlay fade-in">
          <div style={{ fontSize: 32, marginBottom: 12 }}>🔒</div>
          <div style={{ fontWeight: 800, color: '#fb7185', fontSize: 15, marginBottom: 8 }}>Credits Running Low</div>
          <div style={{ color: '#94a3b8', fontSize: 13, lineHeight: '1.6', marginBottom: 16 }}>
            You have <strong style={{ color: '#fb7185' }}>{creditsLeft} credit{creditsLeft !== 1 ? 's' : ''}</strong> left. Upgrade to Premium for unlimited AI audits.
          </div>
          <button
            id="upgrade-btn"
            className="btn-primary"
            style={{ padding: '11px 24px', fontSize: 13, cursor: 'pointer' }}
            onClick={() => alert('🚀 Premium upgrade coming soon!')}
          >Upgrade to Premium</button>
        </div>
      )}

      {/* How it works */}
      <div className="glass-card" style={{ padding: 22 }}>
        <div className="section-header">
          <h3>How It Works</h3>
        </div>
        {[
          ['1', 'Paste raw text', 'Any bank statement line, invoice snippet, or manual note.'],
          ['2', 'AI Extraction', 'GPT parses amount, type and category automatically.'],
          ['3', 'Tax Mapping', 'Categorised under Section 44ADA or Section 37(1).'],
          ['4', '30% Rule', 'Expenses show estimated tax saved @ 30% slab.'],
        ].map(([n, title, desc]) => (
          <div key={n} style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div style={{ width: 24, height: 24, borderRadius: 8, background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'white', flexShrink: 0, marginTop: 2 }}>{n}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#e2e8f0', marginBottom: 3 }}>{title}</div>
              <div style={{ fontSize: 12, color: '#475569', lineHeight: '1.5' }}>{desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuditPanel;
