import React, { useEffect, useRef } from 'react';
import { computeReadiness, getReadinessLevel } from '../../utils/readinessEngine.js';
import { useCountUpPercent } from '../../hooks/useCountUp.js';

// SVG circular progress ring
const CircularProgress = ({ score, color, ring, size = 140 }) => {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background ring */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(30,45,74,0.5)" strokeWidth={10}
        />
        {/* Progress ring */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={ring} strokeWidth={10}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
        {/* Glow ring */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={ring} strokeWidth={4}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          opacity={0.3}
          style={{ filter: 'blur(3px)', transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      {/* Center text */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ fontSize: 28, fontWeight: 900, color, fontFamily: 'monospace', lineHeight: 1 }}>{score}</div>
        <div style={{ fontSize: 11, color: '#475569', fontWeight: 700 }}>/ 100</div>
      </div>
    </div>
  );
};

const CheckItem = ({ check }) => {
  const { passed, label, hint, weight } = check;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '9px 12px', borderRadius: 8,
      background: passed ? 'rgba(16,185,129,0.04)' : 'rgba(2,8,23,0.3)',
      border: `1px solid ${passed ? 'rgba(16,185,129,0.15)' : 'rgba(30,45,74,0.5)'}`,
      transition: 'all 0.3s ease',
    }}>
      {/* Check icon */}
      <div style={{
        width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
        background: passed ? 'rgba(16,185,129,0.2)' : 'rgba(30,45,74,0.6)',
        border: `1.5px solid ${passed ? '#10b981' : 'rgba(30,45,74,0.8)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, color: passed ? '#34d399' : '#475569',
        transition: 'all 0.3s ease',
      }}>
        {passed ? '✓' : '○'}
      </div>

      {/* Label */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: passed ? '#e2e8f0' : '#94a3b8' }}>
          {label}
        </div>
        {!passed && (
          <div style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>
            {hint}
          </div>
        )}
      </div>

      {/* Weight badge */}
      <span style={{
        fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 4,
        background: passed ? 'rgba(16,185,129,0.15)' : 'rgba(30,45,74,0.6)',
        color: passed ? '#34d399' : '#475569',
        letterSpacing: '0.05em',
      }}>
        +{weight}pts
      </span>
    </div>
  );
};

const ReadinessScore = ({ state }) => {
  const { score, checks, categories } = computeReadiness(state);
  const { label, color, ring } = getReadinessLevel(score);
  const animatedScore = useCountUpPercent(score, 1000);

  const passed = checks.filter(c => c.passed).length;
  const total = checks.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: `linear-gradient(135deg, ${ring}30, ${ring}10)`,
          border: `1px solid ${ring}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
        }}>🎯</div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>Filing Readiness Score</h3>
          <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>
            {passed} of {total} checks completed
          </p>
        </div>
      </div>

      {/* Score display */}
      <div style={{
        display: 'flex', alignItems: 'center',
        padding: '20px', borderRadius: 16,
        background: `linear-gradient(135deg, ${ring}08, rgba(2,8,23,0.6))`,
        border: `1px solid ${ring}25`,
        flexWrap: 'wrap', gap: 20,
      }}>
        <CircularProgress score={animatedScore} color={color} ring={ring} />
        <div style={{ flex: 1, minWidth: 180 }}>
          <div style={{ fontSize: 20, fontWeight: 900, color, marginBottom: 6 }}>{label}</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16, lineHeight: '1.5' }}>
            {score >= 90
              ? 'All critical checks passed. You are ready to file your ITR-4.'
              : score >= 70
              ? 'Almost there! A few more items need attention before filing.'
              : score >= 40
              ? 'Good progress. Complete the remaining checks to improve your score.'
              : 'Getting started. Complete the checklist items below.'}
          </div>

          {/* Category summary */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {Object.entries(categories).map(([cat, { passed, total }]) => (
              <div key={cat} style={{
                padding: '6px 12px', borderRadius: 8,
                background: passed === total ? 'rgba(16,185,129,0.1)' : 'rgba(30,45,74,0.5)',
                border: `1px solid ${passed === total ? 'rgba(16,185,129,0.25)' : 'rgba(30,45,74,0.8)'}`,
              }}>
                <div style={{ fontSize: 9, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{cat}</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: passed === total ? '#34d399' : '#94a3b8', marginTop: 2 }}>
                  {passed}/{total}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
          Checklist
        </div>
        {checks.map(check => (
          <CheckItem key={check.id} check={check} />
        ))}
      </div>
    </div>
  );
};

export default ReadinessScore;
