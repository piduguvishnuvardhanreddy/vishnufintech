import React, { useState, useCallback } from 'react';
import { getITR4Mappings, SCHEDULE_COLORS, STATUS_STYLES } from '../../utils/itr4Mappings.js';
import { fmtINR } from '../../utils/formatters.js';

const CopyButton = ({ value, label }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const text = typeof value === 'number' ? Math.round(value).toString() : String(value);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [value]);

  return (
    <button
      onClick={handleCopy}
      title={`Copy ${label}`}
      aria-label={`Copy value for ${label}`}
      style={{
        background: copied ? 'rgba(52,211,153,0.15)' : 'rgba(30,45,74,0.6)',
        border: `1px solid ${copied ? 'rgba(52,211,153,0.4)' : 'rgba(30,45,74,0.8)'}`,
        color: copied ? '#34d399' : '#475569',
        padding: '3px 10px', borderRadius: 6,
        fontSize: 10, fontWeight: 700, cursor: 'pointer',
        transition: 'all 0.25s ease',
        letterSpacing: '0.05em',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => { if (!copied) { e.currentTarget.style.borderColor = 'rgba(129,140,248,0.4)'; e.currentTarget.style.color = '#818cf8'; } }}
      onMouseLeave={e => { if (!copied) { e.currentTarget.style.borderColor = 'rgba(30,45,74,0.8)'; e.currentTarget.style.color = '#475569'; } }}
    >
      {copied ? '✓ COPIED' : '⎘ COPY'}
    </button>
  );
};

const ITR4Memo = ({ calcs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSchedule, setFilterSchedule] = useState('All');
  const [copiedAll, setCopiedAll] = useState(false);

  const allMappings = getITR4Mappings(calcs);

  // Get unique schedules for filter
  const schedules = ['All', ...new Set(allMappings.map(m => m.schedule))];

  // Filter by search + schedule
  const filtered = allMappings.filter(m => {
    const matchesSearch = !searchQuery ||
      m.fieldName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.fieldCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.schedule.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSchedule = filterSchedule === 'All' || m.schedule === filterSchedule;
    return matchesSearch && matchesSchedule;
  });

  // Copy all computed values as formatted text
  const handleCopyAll = async () => {
    const rows = allMappings
      .filter(m => m.copyable)
      .map(m => `${m.schedule} | ${m.fieldCode} | ${m.fieldName}: ${typeof m.value === 'number' ? Math.round(m.value) : m.value}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(rows);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 3000);
    } catch {}
  };

  const formatValue = (value) => {
    if (typeof value === 'number') return fmtINR(value);
    return String(value);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, paddingBottom: 14, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(167,139,250,0.2), rgba(99,102,241,0.1))',
            border: '1px solid rgba(167,139,250,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>📄</div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>ITR-4 Portal Mapping Engine</h3>
            <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>
              Copy these values directly to <strong style={{ color: '#818cf8' }}>incometax.gov.in</strong> during ITR-4 filing
            </p>
          </div>
        </div>
        <button
          onClick={handleCopyAll}
          style={{
            background: copiedAll ? 'rgba(52,211,153,0.1)' : 'rgba(167,139,250,0.1)',
            border: `1px solid ${copiedAll ? 'rgba(52,211,153,0.3)' : 'rgba(167,139,250,0.3)'}`,
            color: copiedAll ? '#34d399' : '#a78bfa',
            padding: '8px 16px', borderRadius: 8, cursor: 'pointer',
            fontSize: 12, fontWeight: 700, transition: 'all 0.3s ease',
          }}
        >
          {copiedAll ? '✓ All Copied!' : '⎘ Copy All Values'}
        </button>
      </div>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: 14 }}>🔍</span>
          <input
            type="text"
            placeholder="Search fields, codes, schedules..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: '100%', paddingLeft: 36, paddingRight: 12, paddingTop: 9, paddingBottom: 9,
              background: 'rgba(2,8,23,0.6)', border: '1px solid rgba(30,45,74,0.8)',
              borderRadius: 10, color: '#e2e8f0', fontSize: 13,
              outline: 'none', transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = '#818cf8'}
            onBlur={e => e.target.style.borderColor = 'rgba(30,45,74,0.8)'}
            aria-label="Search ITR-4 fields"
          />
        </div>
        <select
          value={filterSchedule}
          onChange={e => setFilterSchedule(e.target.value)}
          style={{
            background: 'rgba(2,8,23,0.6)', border: '1px solid rgba(30,45,74,0.8)',
            borderRadius: 10, color: '#e2e8f0', fontSize: 12, padding: '9px 12px',
            outline: 'none', cursor: 'pointer',
          }}
          aria-label="Filter by schedule"
        >
          {schedules.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Results count */}
      <div style={{ fontSize: 11, color: '#475569' }}>
        Showing {filtered.length} of {allMappings.length} fields
        {searchQuery && ` matching "${searchQuery}"`}
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid rgba(30,45,74,0.6)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'rgba(2,8,23,0.5)' }}>
              {['Portal Schedule', 'Field Code', 'Field Name', 'Value (INR)', 'Source', 'Status', ''].map((h, i) => (
                <th key={i} style={{
                  padding: '12px 14px', textAlign: i === 3 ? 'right' : 'left',
                  fontSize: 10, fontWeight: 700, color: '#475569',
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  borderBottom: '1px solid rgba(30,45,74,0.8)',
                  whiteSpace: 'nowrap',
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, idx) => {
              const scheduleStyle = SCHEDULE_COLORS[row.schedule] || { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' };
              const statusStyle = STATUS_STYLES[row.status] || STATUS_STYLES.computed;
              const isHighlighted = row.highlight;

              return (
                <tr
                  key={row.id}
                  style={{
                    background: isHighlighted ? 'rgba(129,140,248,0.04)' : idx % 2 === 0 ? 'transparent' : 'rgba(2,8,23,0.2)',
                    borderLeft: isHighlighted ? '2px solid rgba(129,140,248,0.3)' : 'none',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(79,70,229,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = isHighlighted ? 'rgba(129,140,248,0.04)' : idx % 2 === 0 ? 'transparent' : 'rgba(2,8,23,0.2)'}
                >
                  <td style={{ padding: '11px 14px', borderBottom: '1px solid rgba(30,45,74,0.3)' }}>
                    <span style={{
                      background: scheduleStyle.bg, color: scheduleStyle.color,
                      padding: '2px 8px', borderRadius: 4,
                      fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap',
                    }}>
                      {row.schedule}
                    </span>
                  </td>
                  <td style={{ padding: '11px 14px', borderBottom: '1px solid rgba(30,45,74,0.3)' }}>
                    <code style={{ color: '#a78bfa', fontFamily: 'monospace', fontSize: 12, fontWeight: 700 }}>
                      {row.fieldCode}
                    </code>
                  </td>
                  <td style={{ padding: '11px 14px', borderBottom: '1px solid rgba(30,45,74,0.3)', color: '#e2e8f0', maxWidth: 220 }}>
                    {row.fieldName}
                  </td>
                  <td style={{ padding: '11px 14px', borderBottom: '1px solid rgba(30,45,74,0.3)', textAlign: 'right' }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 800, color: '#f1f5f9', fontSize: 13 }}>
                      {typeof row.value === 'number' ? fmtINR(row.value) : row.value}
                    </span>
                  </td>
                  <td style={{ padding: '11px 14px', borderBottom: '1px solid rgba(30,45,74,0.3)', color: '#475569', whiteSpace: 'nowrap', fontSize: 11 }}>
                    {row.source}
                  </td>
                  <td style={{ padding: '11px 14px', borderBottom: '1px solid rgba(30,45,74,0.3)' }}>
                    <span style={{
                      background: statusStyle.bg, color: statusStyle.color,
                      padding: '2px 8px', borderRadius: 4,
                      fontSize: 9, fontWeight: 800, letterSpacing: '0.08em',
                      border: `1px solid ${statusStyle.color}40`,
                    }}>
                      {statusStyle.label}
                    </span>
                  </td>
                  <td style={{ padding: '11px 14px', borderBottom: '1px solid rgba(30,45,74,0.3)' }}>
                    {row.copyable && (
                      <CopyButton value={row.value} label={row.fieldName} />
                    )}
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: '30px', textAlign: 'center', color: '#475569', fontSize: 13 }}>
                  No fields match your search. Try a different keyword.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Note */}
      <div style={{
        padding: '12px 16px', borderRadius: 10,
        background: 'rgba(129,140,248,0.04)',
        border: '1px solid rgba(129,140,248,0.15)',
        fontSize: 11, color: '#475569', lineHeight: '1.6',
      }}>
        📝 <strong style={{ color: '#818cf8' }}>Note:</strong> All values are computed automatically from your ledger and opening balances.
        Verify each value on the portal before submitting. Field codes correspond to the AY 2024-25 ITR-4 schema.
      </div>
    </div>
  );
};

export default ITR4Memo;
