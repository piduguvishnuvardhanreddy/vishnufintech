/**
 * readinessEngine.js — Filing Readiness Score computation
 * 
 * Calculates a 0-100 readiness score based on completion of
 * key filing requirements.
 */

/**
 * Individual readiness check definition
 */
const CHECKS = [
  {
    id: 'opening_capital',
    label: 'Opening Capital Entered',
    weight: 10,
    category: 'Opening Balances',
    check: (state) => (state.opening?.ownerCapital ?? 0) > 0,
    hint: 'Enter your proprietor\'s opening capital',
  },
  {
    id: 'opening_cash',
    label: 'Cash & Bank Balance Set',
    weight: 8,
    category: 'Opening Balances',
    check: (state) => (state.opening?.cashAndBank ?? 0) >= 0,
    hint: 'Enter opening cash and bank balance',
  },
  {
    id: 'opening_equipment',
    label: 'Fixed Assets Specified',
    weight: 8,
    category: 'Opening Balances',
    check: (state) => (state.opening?.equipment ?? 0) >= 0,
    hint: 'Enter equipment / fixed asset values',
  },
  {
    id: 'gross_receipts',
    label: 'Gross Receipts Recorded',
    weight: 20,
    category: 'Income',
    check: (state) => (state.totalIncome ?? 0) > 0,
    hint: 'Add income transactions via the AI Ledger',
  },
  {
    id: 'expenses_recorded',
    label: 'Business Expenses Recorded',
    weight: 10,
    category: 'Expenses',
    check: (state) => (state.totalExpense ?? 0) > 0,
    hint: 'Add expense transactions via the AI Ledger',
  },
  {
    id: 'within_44ada_limit',
    label: '44ADA Eligibility Confirmed',
    weight: 15,
    category: 'Compliance',
    check: (state) => (state.totalIncome ?? 0) <= 7500000,
    hint: 'Gross receipts must be under ₹75 Lakhs for 44ADA',
  },
  {
    id: 'balance_sheet_balanced',
    label: 'Balance Sheet Balanced',
    weight: 15,
    category: 'Balance Sheet',
    check: (state) => state.isBalanced === true,
    hint: 'Assets must equal Liabilities + Capital',
  },
  {
    id: 'tax_slab_selected',
    label: 'Tax Slab Selected',
    weight: 5,
    category: 'Tax',
    check: (state) => (state.taxSlab ?? 0) > 0,
    hint: 'Select your applicable income tax slab',
  },
  {
    id: 'advance_tax_reviewed',
    label: 'Advance Tax Schedule Reviewed',
    weight: 5,
    category: 'Compliance',
    check: (state) => state.advanceTaxReviewed === true,
    hint: 'Review and acknowledge advance tax due dates',
  },
  {
    id: 'itr_memo_reviewed',
    label: 'ITR Mapping Memo Reviewed',
    weight: 4,
    category: 'Filing',
    check: (state) => state.itrMemoReviewed === true,
    hint: 'Review the ITR-4 portal field mapping',
  },
];

/**
 * Compute readiness score and check results
 * 
 * @param {Object} state - Current financial state
 * @returns {{ score: number, checks: Array, categories: Object }}
 */
export const computeReadiness = (state) => {
  let totalWeight = 0;
  let earnedWeight = 0;

  const results = CHECKS.map((check) => {
    const passed = check.check(state);
    totalWeight += check.weight;
    if (passed) earnedWeight += check.weight;
    return {
      ...check,
      passed,
    };
  });

  const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  // Group by category
  const categories = {};
  results.forEach((c) => {
    if (!categories[c.category]) {
      categories[c.category] = { passed: 0, total: 0 };
    }
    categories[c.category].total++;
    if (c.passed) categories[c.category].passed++;
  });

  return { score, checks: results, categories };
};

/**
 * Get readiness level label and color
 */
export const getReadinessLevel = (score) => {
  if (score >= 90) return { label: 'Ready to File', color: '#34d399', ring: '#10b981' };
  if (score >= 70) return { label: 'Almost Ready', color: '#fbbf24', ring: '#f59e0b' };
  if (score >= 40) return { label: 'In Progress', color: '#818cf8', ring: '#6366f1' };
  return { label: 'Not Started', color: '#fb7185', ring: '#f43f5e' };
};
