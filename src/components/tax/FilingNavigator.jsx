import React, { useState } from 'react';

const STEPS = [
  {
    id: 'part-a',
    code: 'Part A',
    label: 'General Information',
    icon: '👤',
    description: 'Personal details, PAN, AY, filing status, nature of profession',
    fields: ['Name & PAN', 'Assessment Year', 'Filing Status', 'Nature of Business', 'Residential Status'],
    color: '#94a3b8',
    border: 'rgba(148,163,184,0.3)',
  },
  {
    id: 'schedule-bp',
    code: 'Schedule BP',
    label: 'Business & Profession',
    icon: '🏢',
    description: 'Presumptive income details under Section 44ADA / 44AD',
    fields: ['Gross Receipts (3a)', 'Presumptive Expenses (3b)', 'Net Taxable Income (3d)', 'Declared Income (3e)'],
    color: '#a78bfa',
    border: 'rgba(167,139,250,0.3)',
  },
  {
    id: 'section-44ada',
    code: 'Sec 44ADA',
    label: 'Section 44ADA Details',
    icon: '🧮',
    description: 'Professional receipts and declared income under presumptive scheme',
    fields: ['Professional Receipts (E1)', 'Declared Profit ≥ 50% (E2)', 'No Books Required Checkbox'],
    color: '#34d399',
    border: 'rgba(52,211,153,0.3)',
  },
  {
    id: 'financial-particulars',
    code: 'Fin. Particulars',
    label: 'Financial Particulars',
    icon: '📊',
    description: 'Balance sheet items: Capital, Assets, Liabilities as at year end',
    fields: ["Capital Account (E1)", "Business Loans (E2)", "Sundry Creditors (E4)", "GST Payable (E6)", "Fixed Assets (E7)", "Sundry Debtors (E10)", "Cash & Bank (E11)", "GST Receivable (E12)"],
    color: '#06b6d4',
    border: 'rgba(6,182,212,0.3)',
  },
  {
    id: 'verification',
    code: 'Verification',
    label: 'Declaration & Verification',
    icon: '✅',
    description: 'Review, sign digitally (DSC or EVC via Aadhaar OTP), and submit',
    fields: ['Total Income', 'Taxable Income (44ADA)', 'Preview ITR-V', 'Submit with EVC / DSC'],
    color: '#f59e0b',
    border: 'rgba(245,158,11,0.3)',
  },
];

const FilingNavigator = ({ currentStep = 0, onStepChange, readinessScore = 0 }) => {
  const [activeStep, setActiveStep] = useState(currentStep);
  const [expandedStep, setExpandedStep] = useState(null);

  const handleStepClick = (idx) => {
    setActiveStep(idx);
    setExpandedStep(expandedStep === idx ? null : idx);
    if (onStepChange) onStepChange(idx);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottom: '1px solid rgba(30,45,74,0.6)' }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.1))',
          border: '1px solid rgba(245,158,11,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
        }}>📄</div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0' }}>ITR-4 Filing Navigator</h3>
          <p style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>
            Step-by-step guide for filing on incometax.gov.in
          </p>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Step</div>
          <div style={{ fontSize: 15, fontWeight: 900, color: '#fbbf24' }}>
            {activeStep + 1} / {STEPS.length}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: 4, background: 'rgba(30,45,74,0.6)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${((activeStep + 1) / STEPS.length) * 100}%`,
          background: 'linear-gradient(90deg, #818cf8, #06b6d4)',
          borderRadius: 99,
          transition: 'width 0.4s ease',
        }} />
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {STEPS.map((step, idx) => {
          const isActive = idx === activeStep;
          const isDone = idx < activeStep;
          const isFuture = idx > activeStep;

          return (
            <div key={step.id}>
              <div
                onClick={() => handleStepClick(idx)}
                role="button"
                tabIndex={0}
                aria-label={`Filing step ${idx + 1}: ${step.label}`}
                onKeyDown={e => e.key === 'Enter' && handleStepClick(idx)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 16px',
                  background: isActive
                    ? `linear-gradient(135deg, ${step.color}15, ${step.color}05)`
                    : isDone ? 'rgba(16,185,129,0.04)' : 'rgba(2,8,23,0.3)',
                  border: `1px solid ${isActive ? step.border : isDone ? 'rgba(16,185,129,0.2)' : 'rgba(30,45,74,0.5)'}`,
                  borderRadius: 12,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(79,70,229,0.06)'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = isDone ? 'rgba(16,185,129,0.04)' : 'rgba(2,8,23,0.3)'; }}
              >
                {/* Step number / checkmark */}
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: isActive
                    ? `linear-gradient(135deg, ${step.color}, ${step.color}99)`
                    : isDone ? 'linear-gradient(135deg, #10b981, #059669)'
                    : 'rgba(30,45,74,0.6)',
                  border: `2px solid ${isActive ? step.color : isDone ? '#10b981' : 'rgba(30,45,74,0.8)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: isDone ? 16 : 14,
                  fontWeight: 900, color: 'white',
                  boxShadow: isActive ? `0 0 16px ${step.color}40` : 'none',
                  transition: 'all 0.3s ease',
                }}>
                  {isDone ? '✓' : isActive ? step.icon : idx + 1}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 4,
                      background: isActive ? `${step.color}20` : 'rgba(30,45,74,0.6)',
                      color: isActive ? step.color : '#475569',
                      letterSpacing: '0.08em', textTransform: 'uppercase',
                    }}>
                      {step.code}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: isActive ? '#e2e8f0' : isDone ? '#94a3b8' : '#475569' }}>
                      {step.label}
                    </span>
                    {isDone && (
                      <span style={{ fontSize: 9, fontWeight: 800, padding: '2px 8px', borderRadius: 4, background: 'rgba(16,185,129,0.15)', color: '#34d399', letterSpacing: '0.06em' }}>
                        DONE
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 3 }}>
                    {step.description}
                  </div>
                </div>

                {/* Arrow */}
                <div style={{ color: isActive ? step.color : '#475569', fontSize: 16, transition: 'transform 0.3s', transform: expandedStep === idx ? 'rotate(90deg)' : 'none' }}>
                  ›
                </div>
              </div>

              {/* Expanded field list */}
              {expandedStep === idx && (
                <div style={{
                  marginTop: 4,
                  marginLeft: 50,
                  padding: '12px 16px',
                  background: 'rgba(2,8,23,0.4)',
                  border: `1px solid ${step.border}`,
                  borderRadius: 10,
                  animation: 'fadeIn 0.2s ease forwards',
                }}>
                  <div style={{ fontSize: 10, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                    Fields to fill on portal:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {step.fields.map(f => (
                      <span key={f} style={{
                        padding: '4px 10px', borderRadius: 6,
                        background: `${step.color}15`,
                        border: `1px solid ${step.color}30`,
                        color: step.color, fontSize: 11, fontWeight: 600,
                      }}>
                        {f}
                      </span>
                    ))}
                  </div>
                  <div style={{ marginTop: 12, fontSize: 11, color: '#475569', lineHeight: '1.5' }}>
                    💡 Use values from the <strong style={{ color: '#818cf8' }}>ITR Portal Mapping Engine</strong> above to fill these fields.
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid rgba(30,45,74,0.5)' }}>
        <button
          onClick={() => setActiveStep(s => Math.max(0, s - 1))}
          disabled={activeStep === 0}
          style={{
            padding: '8px 16px', borderRadius: 8, cursor: activeStep === 0 ? 'not-allowed' : 'pointer',
            background: 'rgba(30,45,74,0.5)', border: '1px solid rgba(30,45,74,0.8)',
            color: activeStep === 0 ? '#475569' : '#94a3b8', fontSize: 12, fontWeight: 700, transition: 'all 0.2s',
          }}
        >
          ← Previous
        </button>
        <button
          onClick={() => setActiveStep(s => Math.min(STEPS.length - 1, s + 1))}
          disabled={activeStep === STEPS.length - 1}
          style={{
            padding: '8px 20px', borderRadius: 8, cursor: activeStep === STEPS.length - 1 ? 'not-allowed' : 'pointer',
            background: activeStep === STEPS.length - 1 ? 'rgba(30,45,74,0.5)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
            border: 'none', color: 'white', fontSize: 12, fontWeight: 700, transition: 'all 0.2s',
          }}
        >
          Next Step →
        </button>
      </div>
    </div>
  );
};

export default FilingNavigator;
