/**
 * useFinancialState.js — Central state store for CA-grade tax workspace
 * 
 * Manages all opening balance fields, tax configuration, and 
 * derives computed financial values via memoization.
 */

import { useState, useMemo } from 'react';
import { computeBalanceSheet, computeOpeningBalanceSummary } from '../utils/balanceSheetEngine.js';
import { computePresumptive, computeRegular, determineBestRegime, computeAdvanceTax, computePL } from '../utils/taxCalculator.js';

const DEFAULT_OPENING = {
  ownerCapital: 50000,
  cashAndBank: 25000,
  equipment: 20000,
  sundryDebtors: 0,
  sundryCreditors: 5000,
  businessLoans: 0,
  gstReceivable: 0,
  gstPayable: 0,
};

export const useFinancialState = (totalIncome = 0, totalExpense = 0) => {
  const [opening, setOpeningRaw] = useState(DEFAULT_OPENING);
  const [taxSlab, setTaxSlab] = useState(0.30);
  const [paidQuarters, setPaidQuarters] = useState({ q1: false, q2: false, q3: false, q4: false });
  const [advanceTaxReviewed, setAdvanceTaxReviewed] = useState(false);
  const [itrMemoReviewed, setItrMemoReviewed] = useState(false);

  // Wrapped setter that returns [newValue, fieldName, oldValue] for audit trail
  const setOpening = (field, value, oldValue) => {
    setOpeningRaw(prev => ({ ...prev, [field]: value }));
    return { field, oldValue: oldValue ?? opening[field], newValue: value };
  };

  // ── Computed values (memoized) ───────────────────────────────────────────────
  const bs = useMemo(() =>
    computeBalanceSheet(opening, totalIncome, totalExpense),
    [opening, totalIncome, totalExpense]
  );

  const openingSummary = useMemo(() =>
    computeOpeningBalanceSummary(opening),
    [opening]
  );

  const presumptive = useMemo(() =>
    computePresumptive(totalIncome, taxSlab),
    [totalIncome, taxSlab]
  );

  const regular = useMemo(() =>
    computeRegular(totalIncome, totalExpense, taxSlab),
    [totalIncome, totalExpense, taxSlab]
  );

  const regime = useMemo(() =>
    determineBestRegime(presumptive.tax, regular.tax),
    [presumptive.tax, regular.tax]
  );

  const advanceTaxSchedule = useMemo(() =>
    computeAdvanceTax(Math.min(presumptive.tax, regular.tax)),
    [presumptive.tax, regular.tax]
  );

  const pnl = useMemo(() =>
    computePL(totalIncome, totalExpense),
    [totalIncome, totalExpense]
  );

  const isBalanced = bs.isBalanced;
  const optimalTax = Math.min(presumptive.tax, regular.tax);

  return {
    // State
    opening,
    taxSlab,
    paidQuarters,
    advanceTaxReviewed,
    itrMemoReviewed,

    // Setters
    setOpening,
    setTaxSlab,
    setPaidQuarters,
    setAdvanceTaxReviewed,
    setItrMemoReviewed,

    // Computed
    bs,
    openingSummary,
    presumptive,
    regular,
    regime,
    advanceTaxSchedule,
    pnl,
    isBalanced,
    optimalTax,

    // Derived context for other hooks
    totalIncome,
    totalExpense,
  };
};
