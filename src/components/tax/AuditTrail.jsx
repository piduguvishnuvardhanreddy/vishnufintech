import React from 'react';

const TYPE_COLORS = {
  'Opening Balance': '#818cf8',
  'Tax Config': '#06b6d4',
  'Advance Tax': '#f59e0b',
};

const getDelta = (entry) => {
  if (entry.delta === null) return null;
  const pos = entry.delta > 0;
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 4,
      background: pos ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.15)',
      color: pos ? '#34d399' : '#fb7185',
      border: `1px solid ${pos ? 'rgba(52,211,153,0.3)' : 'rgba(251,113,133,0.3)'}`,
      marginLeft: 6,
    }}>
      {pos ? '+' : ''}{entry.delta.toLocaleString('en-IN')}
    </span>
  );
};

const AuditTrail = ({ trail, onClear }) => {
  if (trail.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.1))',
            border: '1px solid rgba(245,158,11,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>📝</div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>Audit Trail</h3>
            <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>No changes recorded yet</p>
          </div>
        </div>
        <div style={{
          padding: '32px', textAlign: 'center', color: '#475569',
          background: 'rgba(2,8,23,0.3)', border: '1px solid rgba(30,45,74,0.5)', borderRadius: 12,
        }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>📋</div>
          <div style={{ fontSize: 13 }}>Modify any opening balance or tax field to start tracking changes.</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingBottom: 14, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.1))',
            border: '1px solid rgba(245,158,11,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>📝</div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>Audit Trail</h3>
            <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>
              {trail.length} change{trail.length !== 1 ? 's' : ''} recorded — newest first
            </p>
          </div>
        </div>
        <button
          onClick={onClear}
          style={{
            background: 'rgba(244,63,94,0.08)',
            border: '1px solid rgba(244,63,94,0.2)',
            color: '#fb7185', padding: '6px 14px', borderRadius: 8,
            fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(244,63,94,0.15)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(244,63,94,0.08)'}
          aria-label="Clear audit trail"
        >
          🗑 Clear Trail
        </button>
      </div>

      {/* Timeline */}
      <div style={{
        maxHeight: 420, overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 6,
        paddingRight: 4,
      }}>
        {trail.map((entry, idx) => {
          const catColor = TYPE_COLORS[entry.category] || '#475569';
          return (
            <div
              key={entry.id}
              style={{
                display: 'flex', gap: 12,
                padding: '12px 14px',
                background: idx === 0 ? 'rgba(129,140,248,0.04)' : 'rgba(2,8,23,0.25)',
                border: `1px solid ${idx === 0 ? 'rgba(129,140,248,0.2)' : 'rgba(30,45,74,0.4)'}`,
                borderRadius: 10,
                animation: idx === 0 ? 'fadeIn 0.3s ease forwards' : 'none',
                transition: 'background 0.2s',
              }}
            >
              {/* Timeline dot */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', marginTop: 6, flexShrink: 0,
                  background: catColor,
                  boxShadow: idx === 0 ? `0 0 8px ${catColor}` : 'none',
                }} />
                {idx < trail.length - 1 && (
                  <div style={{ width: 1, flex: 1, background: 'rgba(30,45,74,0.5)' }} />
                )}
              </div>

              {/* Content */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, color: catColor, fontWeight: 700 }}>
                    {entry.timestamp}
                  </span>
                  {entry.category && (
                    <span style={{
                      fontSize: 9, padding: '1px 7px', borderRadius: 4, fontWeight: 700, letterSpacing: '0.06em',
                      background: `${catColor}15`, color: catColor, border: `1px solid ${catColor}30`,
                      textTransform: 'uppercase',
                    }}>
                      {entry.category}
                    </span>
                  )}
                  {idx === 0 && (
                    <span style={{
                      fontSize: 9, padding: '1px 7px', borderRadius: 4, fontWeight: 800,
                      background: 'rgba(129,140,248,0.15)', color: '#818cf8',
                      border: '1px solid rgba(129,140,248,0.3)', letterSpacing: '0.06em',
                    }}>
                      LATEST
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0', marginBottom: 3 }}>
                  {entry.fieldLabel} {getDelta(entry)}
                </div>
                <div style={{ fontSize: 11, color: '#475569', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ color: '#fb7185', fontFamily: 'monospace' }}>{entry.oldDisplay}</span>
                  <span>→</span>
                  <span style={{ color: '#34d399', fontFamily: 'monospace' }}>{entry.newDisplay}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AuditTrail;
