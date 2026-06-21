import React, { useState } from 'react';
import { generateInsights, INSIGHT_STYLES } from '../../utils/insightGenerator.js';

const InsightCard = ({ insight, index }) => {
  const style = INSIGHT_STYLES[insight.type] || INSIGHT_STYLES.info;

  return (
    <div
      style={{
        background: style.bg,
        border: `1px solid ${style.border}`,
        borderRadius: 12,
        padding: '14px 16px',
        display: 'flex',
        gap: 12,
        animation: `kpiSlideIn 0.35s ease ${index * 50}ms both`,
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateX(4px)';
        e.currentTarget.style.boxShadow = `0 4px 20px ${style.border}`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateX(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
      role="article"
      aria-label={`${insight.type} insight: ${insight.title}`}
    >
      {/* Icon + type badge */}
      <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: style.badgeBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
        }}>
          {insight.icon}
        </div>
        <span style={{
          fontSize: 8, fontWeight: 800, padding: '2px 6px', borderRadius: 4,
          background: style.badgeBg, color: style.color,
          letterSpacing: '0.08em', textTransform: 'uppercase',
          border: `1px solid ${style.border}`,
          whiteSpace: 'nowrap',
        }}>
          {insight.type}
        </span>
      </div>

      {/* Content */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: style.color, marginBottom: 6 }}>
          {insight.title}
        </div>
        <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: '1.6' }}>
          {insight.message}
        </div>
      </div>
    </div>
  );
};

const FILTER_TYPES = ['all', 'success', 'warning', 'danger', 'info'];
const FILTER_LABELS = { all: '🌐 All', success: '✅ Success', warning: '⚠️ Warning', danger: '🚨 Alert', info: 'ℹ️ Info' };
const TYPE_COUNT_COLORS = { success: '#34d399', warning: '#fbbf24', danger: '#fb7185', info: '#818cf8' };

const TaxIntelligence = ({ state, bs, tax }) => {
  const [filter, setFilter] = useState('all');
  const insights = generateInsights(state, bs, tax);

  const filtered = filter === 'all' ? insights : insights.filter(i => i.type === filter);

  // Count by type
  const counts = insights.reduce((acc, i) => {
    acc[i.type] = (acc[i.type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(129,140,248,0.1))',
          border: '1px solid rgba(6,182,212,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
        }}>🧠</div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>Tax Intelligence</h3>
          <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>
            {insights.length} AI-driven observations based on your financial profile
          </p>
        </div>
        {/* Summary badges */}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Object.entries(counts).map(([type, count]) => (
            <span key={type} style={{
              fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 4,
              background: `${TYPE_COUNT_COLORS[type]}15`,
              color: TYPE_COUNT_COLORS[type],
              border: `1px solid ${TYPE_COUNT_COLORS[type]}30`,
            }}>
              {count} {type}
            </span>
          ))}
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {FILTER_TYPES.filter(t => t === 'all' || counts[t] > 0).map(type => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            style={{
              padding: '6px 14px', borderRadius: 999, cursor: 'pointer',
              border: filter === type
                ? `1px solid ${TYPE_COUNT_COLORS[type] || '#818cf8'}`
                : '1px solid rgba(30,45,74,0.6)',
              background: filter === type
                ? `${TYPE_COUNT_COLORS[type] || '#818cf8'}15`
                : 'transparent',
              color: filter === type
                ? (TYPE_COUNT_COLORS[type] || '#818cf8')
                : '#475569',
              fontSize: 11, fontWeight: 700, transition: 'all 0.2s',
            }}
          >
            {FILTER_LABELS[type]} {type !== 'all' && counts[type] ? `(${counts[type]})` : ''}
          </button>
        ))}
      </div>

      {/* Insights list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.length === 0 ? (
          <div style={{
            padding: '24px', textAlign: 'center', color: '#475569', fontSize: 13,
            background: 'rgba(2,8,23,0.3)', border: '1px solid rgba(30,45,74,0.5)', borderRadius: 12,
          }}>
            No {filter} insights at the moment.
          </div>
        ) : (
          filtered.map((insight, i) => (
            <InsightCard key={insight.id} insight={insight} index={i} />
          ))
        )}
      </div>

      {/* Disclaimer */}
      <div style={{
        padding: '10px 14px', borderRadius: 8,
        background: 'rgba(2,8,23,0.4)',
        border: '1px solid rgba(30,45,74,0.5)',
        fontSize: 10, color: '#475569', lineHeight: '1.5',
      }}>
        ⚖️ These insights are rule-based observations derived from your data. They do not constitute professional tax advice. Consult a Chartered Accountant for filing decisions.
      </div>
    </div>
  );
};

export default TaxIntelligence;
