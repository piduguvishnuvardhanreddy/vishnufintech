/**
 * taxCalculator.js — Section 44ADA & 37(1) tax computation engine
 */

/** Tax slabs (New Regime FY 2024-25) */
export const TAX_SLABS = [
  { label: 'Nil (Up to ₹3L)', rate: 0 },
  { label: '5% (₹3L – ₹6L)', rate: 0.05 },
  { label: '10% (₹6L – ₹9L)', rate: 0.10 },
  { label: '15% (₹9L – ₹12L)', rate: 0.15 },
  { label: '20% (₹12L – ₹15L)', rate: 0.20 },
  { label: '30% (Above ₹15L)', rate: 0.30 },
];

/** Section 44ADA limit */
export const LIMIT_44ADA = 7500000; // ₹75 Lakhs

/** Advance Tax threshold */
export const ADVANCE_TAX_THRESHOLD = 10000;

/**
 * Compute presumptive income under Section 44ADA
 */
export const computePresumptive = (grossReceipts, taxSlab = 0.30) => {
  const presumptiveIncome = grossReceipts * 0.5;
  const tax = computeTaxWithCess(presumptiveIncome, taxSlab);
  return { presumptiveIncome, tax, grossReceipts };
};

/**
 * Compute tax under regular Section 37(1)
 */
export const computeRegular = (grossReceipts, totalExpenses, taxSlab = 0.30) => {
  const taxableIncome = Math.max(0, grossReceipts - totalExpenses);
  const tax = computeTaxWithCess(taxableIncome, taxSlab);
  return { taxableIncome, tax, grossReceipts, totalExpenses };
};

/**
 * Apply 4% health & education cess
 */
export const computeTaxWithCess = (income, slab) => {
  const baseTax = income * slab;
  const cess = baseTax * 0.04;
  return baseTax + cess;
};

/**
 * Determine which regime is optimal
 */
export const determineBestRegime = (presumptiveTax, regularTax) => {
  if (presumptiveTax <= regularTax) {
    return {
      recommended: '44ADA',
      savings: regularTax - presumptiveTax,
      reason: 'Presumptive taxation yields lower tax with significantly less compliance burden.'
    };
  }
  return {
    recommended: '37(1)',
    savings: presumptiveTax - regularTax,
    reason: 'Actual expense deduction yields lower tax, but requires full bookkeeping.'
  };
};

/**
 * Generate quarterly advance tax schedule
 */
export const computeAdvanceTax = (optimalTax) => [
  {
    id: 'q1',
    label: 'Q1 — June 15',
    dueDate: 'June 15',
    pct: 0.15,
    amount: optimalTax * 0.15,
    cumulative: optimalTax * 0.15,
    description: 'Pay 15% of annual estimated tax',
  },
  {
    id: 'q2',
    label: 'Q2 — Sept 15',
    dueDate: 'September 15',
    pct: 0.45,
    amount: optimalTax * 0.30,
    cumulative: optimalTax * 0.45,
    description: 'Pay 45% cumulative (30% this quarter)',
  },
  {
    id: 'q3',
    label: 'Q3 — Dec 15',
    dueDate: 'December 15',
    pct: 0.75,
    amount: optimalTax * 0.30,
    cumulative: optimalTax * 0.75,
    description: 'Pay 75% cumulative (30% this quarter)',
  },
  {
    id: 'q4',
    label: 'Q4 — March 15',
    dueDate: 'March 15',
    pct: 1.00,
    amount: optimalTax * 0.25,
    cumulative: optimalTax,
    description: 'Clear 100% liability (25% this quarter)',
  },
];

/**
 * Check 44ADA eligibility
 */
export const check44ADAEligibility = (grossReceipts) => {
  const eligible = grossReceipts <= LIMIT_44ADA;
  return {
    eligible,
    limit: LIMIT_44ADA,
    excess: eligible ? 0 : grossReceipts - LIMIT_44ADA,
    message: eligible
      ? 'Eligible for Section 44ADA presumptive taxation.'
      : `Gross receipts exceed ₹75L limit by ₹${(grossReceipts - LIMIT_44ADA).toLocaleString('en-IN')}. Tax audit required.`
  };
};

/**
 * Compute P&L statement
 */
export const computePL = (totalIncome, totalExpense) => {
  const netProfit = totalIncome - totalExpense;
  const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;
  const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;
  return { netProfit, profitMargin, expenseRatio };
};
