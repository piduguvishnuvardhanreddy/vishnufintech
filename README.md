# VISHNU FinTech — CA-Grade Tax Intelligence Platform

> A production-quality financial intelligence dashboard for Chartered Accountants, tax consultants, freelancers, and small business owners filing under **ITR-4 (Section 44ADA)**.

![VISHNU FinTech](https://img.shields.io/badge/ITR--4-Section%2044ADA-6366f1?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20DB-3ECF8E?style=for-the-badge&logo=supabase)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)

---

## ✨ Features

| Module | Description |
|--------|-------------|
| 📊 **Financial KPI Dashboard** | 6 animated KPI cards with count-up animations and glassmorphism design |
| ⚙️ **Opening Balance Designer** | 8-field currency input card with live double-entry balance check |
| 📋 **Dynamic Balance Sheet** | Auto-computed two-column balance sheet with real-time updates |
| 📄 **ITR-4 Filing Navigator** | 5-step stepper for guided portal filing (Part A → Verification) |
| 🗂️ **ITR Portal Mapping Engine** | 18 auto-populated ITR-4 field mappings with copy-to-clipboard |
| 🧠 **AI Tax Intelligence** | 12+ rule-based financial observations (44ADA eligibility, regime comparison, etc.) |
| 🎯 **Filing Readiness Score** | Animated SVG circular progress ring scoring 0-100 |
| 📝 **Audit Trail** | Time-stamped field change log with delta indicators |
| 📤 **Export Center** | Export CSV, JSON, and Print-to-PDF |
| 🤖 **AI Ledger** | Natural language transaction entry via Google Gemini AI |

---

## 🏗️ Tech Stack

**Frontend**
- React 18 + Vite 5
- Tailwind CSS (dark mode)
- Supabase JS client (auth + realtime)

**Backend**
- Node.js + Express
- Google Gemini AI (transaction parsing)
- Supabase (PostgreSQL + Row Level Security)

---

## 🚀 Local Development

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/vishnu-fintech.git
cd vishnu-fintech
```

### 2. Install frontend dependencies
```bash
npm install
```

### 3. Install backend dependencies
```bash
cd server
npm install
cd ..
```

### 4. Configure environment variables

Create `.env.local` in the root:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_BACKEND_URL=http://localhost:3001
```

Create `server/.env`:
```env
PORT=3001
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GEMINI_API_KEY=your_gemini_api_key
```

### 5. Start development servers

**Frontend** (in root directory):
```bash
npm run dev
```

**Backend** (in `/server` directory):
```bash
npm start
```

Frontend runs at `http://localhost:5173`  
Backend runs at `http://localhost:3001`

---

## ☁️ Deployment

### Frontend → Vercel
```bash
npx vercel --prod
```
Set these environment variables in Vercel Dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_BACKEND_URL` → your Render backend URL

### Backend → Render
1. Go to [render.com](https://render.com) → New Web Service
2. Connect this GitHub repo
3. **Root Directory**: `server`
4. **Build Command**: `npm install`
5. **Start Command**: `npm start`
6. Add environment variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`

---

## 📁 Project Structure

```
vishnu-fintech/
├── src/
│   ├── components/
│   │   ├── tax/                    # CA Tax Intelligence modules
│   │   │   ├── OpeningBalanceDesigner.jsx
│   │   │   ├── FinancialKPIs.jsx
│   │   │   ├── BalanceSheet.jsx
│   │   │   ├── ITR4Memo.jsx
│   │   │   ├── FilingNavigator.jsx
│   │   │   ├── TaxIntelligence.jsx
│   │   │   ├── ReadinessScore.jsx
│   │   │   ├── AuditTrail.jsx
│   │   │   └── ExportCenter.jsx
│   │   ├── TaxAdvisor.jsx          # Main orchestrator
│   │   ├── AuditPanel.jsx
│   │   ├── LedgerTable.jsx
│   │   └── ...
│   ├── hooks/
│   │   ├── useFinancialState.js    # Central memoized state
│   │   ├── useCountUp.js           # rAF count-up animation
│   │   └── useAuditTrail.js        # Change tracking
│   ├── utils/
│   │   ├── taxCalculator.js        # 44ADA / 37(1) engine
│   │   ├── balanceSheetEngine.js   # Double-entry logic
│   │   ├── itr4Mappings.js         # Portal field mappings
│   │   ├── readinessEngine.js      # Readiness score
│   │   ├── insightGenerator.js     # AI observations
│   │   └── formatters.js           # Indian currency format
│   ├── App.jsx
│   └── index.css
├── server/
│   ├── index.js                    # Express API + Gemini AI
│   └── package.json
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## 📜 Tax Compliance Scope

- ✅ Section 44ADA (Presumptive Taxation — Professional Services)
- ✅ Section 37(1) (Actual Expense Deduction)
- ✅ Advance Tax Schedule (June / Sept / Dec / March)
- ✅ ITR-4 Financial Particulars (Capital, Assets, Liabilities)
- ✅ Schedule BP (Business & Profession — Presumptive)
- ✅ AY 2024-25 field schema

---

## ⚠️ Disclaimer

This platform provides rule-based financial observations and ITR-4 filing assistance. It does **not** constitute professional tax advice. Always consult a Chartered Accountant before filing.

---

## 🔐 Security

- Supabase Row Level Security (RLS) enforced on all tables
- JWT-authenticated API requests
- Environment variables never committed to git
- AES-256 data encryption at rest (Supabase)

---

*Built with ❤️ for Indian freelancers, consultants, and CA professionals.*
