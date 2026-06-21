/**
 * itr4Mappings.js — Maps financial state to ITR-4 portal fields
 * 
 * Every entry represents one field in the official Indian Income Tax
 * e-filing portal (incometax.gov.in) for ITR-4 filing.
 */

/**
 * Get all ITR-4 field mappings with current values
 * 
 * @param {Object} calcs - Computed balance sheet and tax values
 * @returns {Array} Array of field mapping objects
 */
export const getITR4Mappings = (calcs) => {
  const { bs, tax, opening } = calcs;

  return [
    // ─── PART A — GENERAL INFORMATION ───────────────────────────────────────
    {
      id: 'pa-1',
      schedule: 'Part A – General Info',
      fieldCode: 'A1',
      fieldName: 'Filing Status',
      value: 'Original',
      source: 'Manual Entry',
      status: 'required',
      copyable: false,
    },
    {
      id: 'pa-2',
      schedule: 'Part A – General Info',
      fieldCode: 'A7',
      fieldName: 'Nature of Business / Profession',
      value: 'Professional Services',
      source: 'Manual Entry',
      status: 'required',
      copyable: false,
    },

    // ─── SCHEDULE BP — PRESUMPTIVE BUSINESS ─────────────────────────────────
    {
      id: 'bp-1',
      schedule: 'Schedule BP',
      fieldCode: '3a',
      fieldName: 'Gross Receipts from Profession',
      value: bs?.pnl?.grossReceipts ?? 0,
      source: 'Ledger (Auto)',
      status: 'computed',
      copyable: true,
      highlight: true,
    },
    {
      id: 'bp-2',
      schedule: 'Schedule BP',
      fieldCode: '3b',
      fieldName: 'Expenses Deductible under Sec 44ADA',
      value: (bs?.pnl?.grossReceipts ?? 0) * 0.5,
      source: 'Computed (50%)',
      status: 'computed',
      copyable: true,
    },
    {
      id: 'bp-3',
      schedule: 'Schedule BP',
      fieldCode: '3d',
      fieldName: 'Presumptive Net Income (50% of 3a)',
      value: tax?.presumptive?.presumptiveIncome ?? 0,
      source: 'Auto-computed',
      status: 'computed',
      copyable: true,
      highlight: true,
    },
    {
      id: 'bp-4',
      schedule: 'Schedule BP',
      fieldCode: '3e',
      fieldName: 'Income Declared (must be ≥ 50%)',
      value: tax?.presumptive?.presumptiveIncome ?? 0,
      source: 'Auto-computed',
      status: 'verified',
      copyable: true,
    },

    // ─── SECTION 44ADA ───────────────────────────────────────────────────────
    {
      id: '44ada-1',
      schedule: 'Section 44ADA',
      fieldCode: 'E1',
      fieldName: 'Receipts from Specified Profession',
      value: bs?.pnl?.grossReceipts ?? 0,
      source: 'Ledger (Auto)',
      status: 'computed',
      copyable: true,
    },
    {
      id: '44ada-2',
      schedule: 'Section 44ADA',
      fieldCode: 'E2',
      fieldName: 'Profit Declared (≥50% of E1)',
      value: tax?.presumptive?.presumptiveIncome ?? 0,
      source: 'Auto-computed',
      status: 'computed',
      copyable: true,
    },

    // ─── FINANCIAL PARTICULARS ───────────────────────────────────────────────
    {
      id: 'fp-1',
      schedule: 'Financial Particulars',
      fieldCode: 'E1',
      fieldName: 'Proprietor\'s Capital Account',
      value: bs?.capital?.total ?? 0,
      source: 'Balance Sheet',
      status: 'computed',
      copyable: true,
      highlight: true,
    },
    {
      id: 'fp-2',
      schedule: 'Financial Particulars',
      fieldCode: 'E2',
      fieldName: 'Secured Loans (Business Loans)',
      value: opening?.businessLoans ?? 0,
      source: 'Opening Balance',
      status: 'computed',
      copyable: true,
    },
    {
      id: 'fp-3',
      schedule: 'Financial Particulars',
      fieldCode: 'E4',
      fieldName: 'Sundry Creditors (Payables)',
      value: bs?.liabilities?.current?.sundryCreditors ?? 0,
      source: 'Balance Sheet',
      status: 'computed',
      copyable: true,
    },
    {
      id: 'fp-4',
      schedule: 'Financial Particulars',
      fieldCode: 'E6',
      fieldName: 'GST Payable (Other Current Liabilities)',
      value: opening?.gstPayable ?? 0,
      source: 'Opening Balance',
      status: 'computed',
      copyable: true,
    },
    {
      id: 'fp-5',
      schedule: 'Financial Particulars',
      fieldCode: 'E7',
      fieldName: 'Fixed Assets (Equipment & Tools)',
      value: bs?.assets?.fixed?.equipment ?? 0,
      source: 'Balance Sheet',
      status: 'computed',
      copyable: true,
    },
    {
      id: 'fp-6',
      schedule: 'Financial Particulars',
      fieldCode: 'E10',
      fieldName: 'Sundry Debtors (Receivables)',
      value: opening?.sundryDebtors ?? 0,
      source: 'Opening Balance',
      status: 'computed',
      copyable: true,
    },
    {
      id: 'fp-7',
      schedule: 'Financial Particulars',
      fieldCode: 'E11',
      fieldName: 'Cash-in-Hand & Bank Balances',
      value: bs?.assets?.current?.cashAndBank ?? 0,
      source: 'Balance Sheet',
      status: 'computed',
      copyable: true,
      highlight: true,
    },
    {
      id: 'fp-8',
      schedule: 'Financial Particulars',
      fieldCode: 'E12',
      fieldName: 'GST Receivable (Other Current Assets)',
      value: opening?.gstReceivable ?? 0,
      source: 'Opening Balance',
      status: 'computed',
      copyable: true,
    },

    // ─── VERIFICATION ─────────────────────────────────────────────────────────
    {
      id: 'ver-1',
      schedule: 'Verification',
      fieldCode: 'V1',
      fieldName: 'Total Income (Gross)',
      value: bs?.pnl?.grossReceipts ?? 0,
      source: 'Ledger (Auto)',
      status: 'computed',
      copyable: true,
    },
    {
      id: 'ver-2',
      schedule: 'Verification',
      fieldCode: 'V2',
      fieldName: 'Taxable Income (44ADA)',
      value: tax?.presumptive?.presumptiveIncome ?? 0,
      source: 'Auto-computed',
      status: 'verified',
      copyable: true,
      highlight: true,
    },
  ];
};

/** Portal section color codes for UI display */
export const SCHEDULE_COLORS = {
  'Part A – General Info': { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' },
  'Schedule BP': { color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  'Section 44ADA': { color: '#34d399', bg: 'rgba(52,211,153,0.1)' },
  'Financial Particulars': { color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
  'Verification': { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
};

/** Status badge styles */
export const STATUS_STYLES = {
  required: { color: '#fb7185', bg: 'rgba(251,113,133,0.1)', label: 'REQUIRED' },
  computed: { color: '#818cf8', bg: 'rgba(129,140,248,0.1)', label: 'COMPUTED' },
  verified: { color: '#34d399', bg: 'rgba(52,211,153,0.1)', label: 'VERIFIED' },
};
