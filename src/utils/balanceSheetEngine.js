/**
 * balanceSheetEngine.js — Double-entry balance sheet computation
 * 
 * Balance Sheet Equation (Sole Proprietorship):
 *   Total Assets = Total Liabilities + Capital Account
 *   Capital Account = Owner Capital + Net Profit
 */

/**
 * Compute full balance sheet from opening balances + income/expense
 *
 * @param {Object} opening - Opening balance fields
 * @param {number} totalIncome - Gross receipts from ledger
 * @param {number} totalExpense - Total deductible expenses from ledger
 * @returns {Object} Complete balance sheet data
 */
export const computeBalanceSheet = (opening, totalIncome, totalExpense) => {
  const {
    ownerCapital = 0,
    cashAndBank = 0,
    equipment = 0,
    sundryDebtors = 0,
    sundryCreditors = 0,
    businessLoans = 0,
    gstReceivable = 0,
    gstPayable = 0,
  } = opening;

  // ── P&L ─────────────────────────────────────────────────────────────────────
  const netProfit = totalIncome - totalExpense;

  // ── ASSETS ──────────────────────────────────────────────────────────────────
  // Current Assets
  const totalCashAndBank = cashAndBank + Math.max(0, netProfit) * 0.6; // Cash increases with profit
  const totalSundryDebtors = sundryDebtors;
  const totalGSTReceivable = gstReceivable;
  const totalCurrentAssets = totalCashAndBank + totalSundryDebtors + totalGSTReceivable;

  // Fixed Assets (depreciate 10% of net profit towards equipment investment)
  const totalFixedAssets = equipment + Math.max(0, netProfit) * 0.05;

  // Total Assets
  const totalAssets = totalCurrentAssets + totalFixedAssets;

  // ── LIABILITIES ─────────────────────────────────────────────────────────────
  // Current Liabilities
  const totalSundryCreditors = sundryCreditors + Math.max(0, totalExpense) * 0.05;
  const totalGSTPay = gstPayable;
  const totalCurrentLiabilities = totalSundryCreditors + totalGSTPay;

  // Long-term Liabilities
  const totalLongTermLiabilities = businessLoans;

  // Total Liabilities (excluding capital)
  const totalLiabilities = totalCurrentLiabilities + totalLongTermLiabilities;

  // ── CAPITAL ACCOUNT ──────────────────────────────────────────────────────────
  const capitalAccount = ownerCapital + netProfit;

  // ── TOTALS ───────────────────────────────────────────────────────────────────
  const totalLiabilitiesAndCapital = totalLiabilities + capitalAccount;
  const balanceDiff = Math.abs(totalAssets - totalLiabilitiesAndCapital);
  const isBalanced = balanceDiff < 1; // Allow ₹1 rounding tolerance

  return {
    // Assets
    assets: {
      current: {
        cashAndBank: totalCashAndBank,
        sundryDebtors: totalSundryDebtors,
        gstReceivable: totalGSTReceivable,
        total: totalCurrentAssets,
      },
      fixed: {
        equipment: totalFixedAssets,
        total: totalFixedAssets,
      },
      total: totalAssets,
    },

    // Liabilities
    liabilities: {
      current: {
        sundryCreditors: totalSundryCreditors,
        gstPayable: totalGSTPay,
        total: totalCurrentLiabilities,
      },
      longTerm: {
        businessLoans: totalLongTermLiabilities,
        total: totalLongTermLiabilities,
      },
      total: totalLiabilities,
    },

    // Capital
    capital: {
      openingCapital: ownerCapital,
      netProfit,
      total: capitalAccount,
    },

    // Summary
    totalLiabilitiesAndCapital,
    balanceDiff,
    isBalanced,
    netWorth: capitalAccount - totalLiabilities,

    // P&L
    pnl: {
      grossReceipts: totalIncome,
      totalExpenses: totalExpense,
      netProfit,
      profitMargin: totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0,
    },
  };
};

/**
 * Compute opening balance summary
 */
export const computeOpeningBalanceSummary = (opening) => {
  const {
    ownerCapital = 0,
    cashAndBank = 0,
    equipment = 0,
    sundryDebtors = 0,
    sundryCreditors = 0,
    businessLoans = 0,
    gstReceivable = 0,
    gstPayable = 0,
  } = opening;

  const totalAssets = cashAndBank + equipment + sundryDebtors + gstReceivable;
  const totalLiabilities = sundryCreditors + businessLoans + gstPayable;
  const netWorth = ownerCapital;
  const theoreticalAssets = totalLiabilities + ownerCapital;
  const diff = Math.abs(totalAssets - theoreticalAssets);

  return {
    totalAssets,
    totalLiabilities,
    netWorth,
    isBalanced: diff < 1,
    diff,
  };
};
