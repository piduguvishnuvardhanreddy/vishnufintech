/**
 * insightGenerator.js — Rule-based AI tax intelligence observations
 * 
 * Generates deterministic financial observations based on the current
 * state of the filing data. No external API required.
 */

import { LIMIT_44ADA } from './taxCalculator.js';

/**
 * Generate all applicable tax insights
 * 
 * @param {Object} state - Financial state
 * @param {Object} bs - Balance sheet calculations
 * @param {Object} tax - Tax calculations
 * @returns {Array<{ id, type, title, message, icon }>}
 */
export const generateInsights = (state, bs, tax) => {
  const insights = [];
  const income = state.totalIncome || 0;
  const expense = state.totalExpense || 0;
  const expenseRatio = income > 0 ? expense / income : 0;
  const netProfit = bs?.pnl?.netProfit ?? (income - expense);
  const profitMargin = income > 0 ? (netProfit / income) * 100 : 0;
  const netWorth = bs?.capital?.total ?? 0;
  const fixedAssets = bs?.assets?.fixed?.total ?? 0;
  const totalAssets = bs?.assets?.total ?? 0;
  const presumptiveIncome = tax?.presumptive?.presumptiveIncome ?? income * 0.5;
  const regularTax = tax?.regular?.tax ?? 0;
  const presumptiveTax = tax?.presumptive?.tax ?? 0;

  // ─── ELIGIBILITY ────────────────────────────────────────────────────────────
  if (income > 0 && income <= LIMIT_44ADA) {
    insights.push({
      id: 'eligibility-ok',
      type: 'success',
      icon: '✅',
      title: '44ADA Eligibility Confirmed',
      message: `Your gross receipts of ₹${income.toLocaleString('en-IN')} are within the ₹75 Lakh limit. You are fully eligible for Section 44ADA presumptive taxation.`,
    });
  }

  if (income > LIMIT_44ADA) {
    insights.push({
      id: 'eligibility-fail',
      type: 'danger',
      icon: '🚨',
      title: 'Section 44ADA Limit Exceeded',
      message: `Gross receipts of ₹${income.toLocaleString('en-IN')} exceed the ₹75L limit. A mandatory tax audit under Section 44AB is required. Engage a CA immediately.`,
    });
  }

  // ─── PROFIT MARGIN ──────────────────────────────────────────────────────────
  if (income > 0 && profitMargin >= 50) {
    insights.push({
      id: 'profit-exceeds',
      type: 'success',
      icon: '📈',
      title: 'Declared Profit Exceeds Minimum Requirement',
      message: `Your actual profit margin is ${profitMargin.toFixed(1)}%, which exceeds the 44ADA minimum of 50%. Opting for presumptive taxation is safe and compliant.`,
    });
  }

  if (income > 0 && profitMargin < 50 && profitMargin > 0) {
    insights.push({
      id: 'profit-below',
      type: 'warning',
      icon: '⚠️',
      title: 'Actual Profit Below 50% Threshold',
      message: `Your actual profit margin is ${profitMargin.toFixed(1)}%. Under 44ADA, you must still declare at least 50% as income. Consider Section 37(1) if actual expenses are well-documented.`,
    });
  }

  // ─── TAX REGIME COMPARISON ──────────────────────────────────────────────────
  if (income > 0 && presumptiveTax < regularTax) {
    const savings = regularTax - presumptiveTax;
    insights.push({
      id: 'regime-44ada',
      type: 'success',
      icon: '💰',
      title: 'Section 44ADA Saves You More',
      message: `Presumptive taxation saves ₹${savings.toLocaleString('en-IN')} vs actual-expense filing. No need to maintain books of accounts under Section 44AA.`,
    });
  }

  if (income > 0 && regularTax < presumptiveTax) {
    const savings = presumptiveTax - regularTax;
    insights.push({
      id: 'regime-regular',
      type: 'info',
      icon: '📋',
      title: 'Section 37(1) Yields Better Results',
      message: `Filing under actual expenses could save ₹${savings.toLocaleString('en-IN')}. This requires formal bookkeeping and may warrant CA consultation.`,
    });
  }

  // ─── NET WORTH ───────────────────────────────────────────────────────────────
  if (netWorth > 0) {
    insights.push({
      id: 'networth-positive',
      type: 'success',
      icon: '🏦',
      title: 'Business Maintains Positive Net Worth',
      message: `Capital base of ₹${netWorth.toLocaleString('en-IN')} indicates financial health. A positive net worth strengthens your creditworthiness and business standing.`,
    });
  }

  if (netWorth < 0) {
    insights.push({
      id: 'networth-negative',
      type: 'danger',
      icon: '⚠️',
      title: 'Negative Net Worth Detected',
      message: `Your capital account shows a deficit of ₹${Math.abs(netWorth).toLocaleString('en-IN')}. This may indicate over-leveraging. Review business loans and expenses urgently.`,
    });
  }

  // ─── FIXED ASSET RATIO ──────────────────────────────────────────────────────
  if (totalAssets > 0) {
    const fixedRatio = (fixedAssets / totalAssets) * 100;
    if (fixedRatio > 40) {
      insights.push({
        id: 'fixed-high',
        type: 'info',
        icon: '🏭',
        title: 'Fixed Asset Ratio Above Average',
        message: `Fixed assets represent ${fixedRatio.toFixed(1)}% of total assets, above the typical 20-30% range for professional services. Ensure depreciation is properly accounted for.`,
      });
    }
  }

  // ─── EXPENSE EFFICIENCY ─────────────────────────────────────────────────────
  if (income > 0 && expenseRatio < 0.15) {
    insights.push({
      id: 'expense-lean',
      type: 'success',
      icon: '⚡',
      title: 'Lean Operations — High Tax Efficiency',
      message: `Your expense ratio is only ${(expenseRatio * 100).toFixed(1)}%. Section 44ADA is highly advantageous — declare the 50% deemed profit rather than tracking low actual expenses.`,
    });
  }

  if (income > 0 && expenseRatio > 0.6) {
    insights.push({
      id: 'expense-high',
      type: 'warning',
      icon: '📊',
      title: 'High Expense Ratio — Consider Section 37(1)',
      message: `Your expenses are ${(expenseRatio * 100).toFixed(1)}% of income. Section 37(1) may yield better results if all expenses are properly documented with valid proofs.`,
    });
  }

  // ─── ADVANCE TAX ────────────────────────────────────────────────────────────
  const optimalTax = Math.min(presumptiveTax, regularTax);
  if (optimalTax >= 10000) {
    insights.push({
      id: 'advance-tax',
      type: 'warning',
      icon: '📅',
      title: 'Advance Tax Payment Mandatory',
      message: `Estimated tax liability of ₹${optimalTax.toLocaleString('en-IN')} exceeds the ₹10,000 threshold. Quarterly advance tax payments are legally required to avoid Section 234B/234C interest.`,
    });
  }

  // ─── CASH MANAGEMENT ─────────────────────────────────────────────────────────
  const cashBalance = state.opening?.cashAndBank ?? 0;
  if (cashBalance > income * 0.3 && income > 0) {
    insights.push({
      id: 'cash-high',
      type: 'info',
      icon: '💵',
      title: 'High Cash Balance — Consider Investment',
      message: `Cash reserves represent over 30% of annual income. Consider deploying excess liquidity into business growth or tax-saving instruments (PPF, NSC, ELSS).`,
    });
  }

  // ─── DEBTORS WARNING ────────────────────────────────────────────────────────
  const debtors = state.opening?.sundryDebtors ?? 0;
  if (income > 0 && debtors > income * 0.2) {
    insights.push({
      id: 'debtors-high',
      type: 'warning',
      icon: '🔔',
      title: 'High Sundry Debtors — Collection Risk',
      message: `Outstanding debtors of ₹${debtors.toLocaleString('en-IN')} represent ${((debtors / income) * 100).toFixed(0)}% of annual income. Note: under 44ADA, income is taxed on receipt basis, not accrual.`,
    });
  }

  // ─── GST COMPLIANCE ─────────────────────────────────────────────────────────
  const gstPayable = state.opening?.gstPayable ?? 0;
  const gstReceivable = state.opening?.gstReceivable ?? 0;
  if (gstPayable > 0 || gstReceivable > 0) {
    insights.push({
      id: 'gst-note',
      type: 'info',
      icon: '📝',
      title: 'GST Balance Present — Separate Compliance',
      message: `GST balances (Payable: ₹${gstPayable.toLocaleString('en-IN')}, Receivable: ₹${gstReceivable.toLocaleString('en-IN')}) are balance sheet items only. Ensure GST returns (GSTR-1, GSTR-3B) are filed separately.`,
    });
  }

  // ─── EMPTY STATE ────────────────────────────────────────────────────────────
  if (income === 0) {
    insights.push({
      id: 'no-data',
      type: 'info',
      icon: '📭',
      title: 'No Income Data Yet',
      message: 'Add income transactions via the AI Ledger to generate tax insights and filing recommendations.',
    });
  }

  return insights;
};

/** Insight type styles */
export const INSIGHT_STYLES = {
  success: {
    border: 'rgba(16, 185, 129, 0.3)',
    bg: 'rgba(16, 185, 129, 0.05)',
    color: '#34d399',
    badgeBg: 'rgba(16, 185, 129, 0.15)',
  },
  warning: {
    border: 'rgba(245, 158, 11, 0.3)',
    bg: 'rgba(245, 158, 11, 0.05)',
    color: '#fbbf24',
    badgeBg: 'rgba(245, 158, 11, 0.15)',
  },
  danger: {
    border: 'rgba(244, 63, 94, 0.3)',
    bg: 'rgba(244, 63, 94, 0.05)',
    color: '#fb7185',
    badgeBg: 'rgba(244, 63, 94, 0.15)',
  },
  info: {
    border: 'rgba(129, 140, 248, 0.3)',
    bg: 'rgba(129, 140, 248, 0.05)',
    color: '#818cf8',
    badgeBg: 'rgba(129, 140, 248, 0.15)',
  },
};
