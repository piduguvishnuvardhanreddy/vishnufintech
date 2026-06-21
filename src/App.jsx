import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Import split components
import Particles from './components/Particles';
import StatCard from './components/StatCard';
import AuthScreen from './components/AuthScreen';
import AuditPanel from './components/AuditPanel';
import LedgerTable from './components/LedgerTable';
import TaxAdvisor from './components/TaxAdvisor';
import CategoryBreakdown from './components/CategoryBreakdown';

// ─── Supabase Client Initialization ──────────────────────────────────────────
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─── Express Node.js Backend API URL ─────────────────────────────────────────
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

// ─── Dashboard Sub-Component ──────────────────────────────────────────────────
const Dashboard = ({ user, onSignOut }) => {
  const [profile, setProfile] = useState(null);
  const [records, setRecords] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [isError, setIsError] = useState(false);
  const [activeTab, setActiveTab] = useState('ledger'); // 'ledger' | 'ca_advisor'

  // Sync data from Supabase
  const syncData = async () => {
    try {
      const [{ data: prof }, { data: recs }] = await Promise.all([
        supabase.from('freelancer_profiles').select('*').eq('id', user.id).single(),
        supabase.from('financial_records').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      ]);
      if (prof) setProfile(prof);
      if (recs) setRecords(recs);
    } catch (err) {
      console.error('Error syncing Supabase data:', err);
    }
  };

  useEffect(() => {
    syncData();
  }, [user.id]);

  // Aggregate values
  const totalIncome = records
    .filter(r => r.transaction_type === 'INCOME')
    .reduce((s, r) => s + parseFloat(r.clean_amount || 0), 0);

  const totalExpense = records
    .filter(r => r.transaction_type === 'EXPENSE')
    .reduce((s, r) => s + parseFloat(r.clean_amount || 0), 0);

  const totalSaved = records.reduce((s, r) => s + parseFloat(r.estimated_tax_saved || 0), 0);

  const fmt = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

  // Reset Dashboard & Credits
  const handleReset = async () => {
    if (!window.confirm('🧹 Are you sure you want to clear the dashboard? This will delete all transactions and restore your AI credit balance to 25.')) return;
    
    setLoading(true);
    setStatusMsg('');
    setIsError(false);

    try {
      const sessionData = await supabase.auth.getSession();
      const token = sessionData.data?.session?.access_token;
      
      if (!token) {
        setStatusMsg('❌ Authentication token not found. Please sign in again.');
        setIsError(true);
        setLoading(false);
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const responseData = await res.json();

      if (res.ok) {
        setInputText('');
        await syncData();
        setStatusMsg('🧹 Dashboard successfully cleared! Credits reset to 25.');
        setIsError(false);
      } else {
        setStatusMsg(`❌ Reset error: ${responseData.error || 'Check server logs.'}`);
        setIsError(true);
      }
    } catch (e) {
      console.error(e);
      setStatusMsg('❌ Could not reach backend server. Is it running?');
      setIsError(true);
    }
    setLoading(false);
  };

  // Run AI Audit
  const runAudit = async () => {
    if (!inputText.trim()) return;
    
    if (profile && profile.trial_credits_left <= 0 && !profile.is_premium_subscriber) {
      setStatusMsg('🔒 You have 0 AI credits left. Upgrade to Premium to continue.');
      setIsError(true);
      return;
    }
    
    setLoading(true);
    setStatusMsg('');
    setIsError(false);

    try {
      // Fetch session token to authenticate request securely
      const sessionData = await supabase.auth.getSession();
      const token = sessionData.data?.session?.access_token;
      
      if (!token) {
        setStatusMsg('❌ Authentication token not found. Please sign in again.');
        setIsError(true);
        setLoading(false);
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/audit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ raw_transaction_text: inputText }),
      });

      const responseData = await res.json();

      if (res.ok) {
        setInputText('');
        await syncData();
        setStatusMsg('🎉 Transaction audited and ledger updated!');
        setIsError(false);
      } else {
        setStatusMsg(`❌ Backend error: ${responseData.error || 'Check server logs.'}`);
        setIsError(true);
      }
    } catch (e) {
      console.error(e);
      setStatusMsg('❌ Could not reach Express backend server. Is it running?');
      setIsError(true);
    }
    setLoading(false);
  };

  const creditsLeft = profile?.trial_credits_left ?? '—';
  const isPremium = profile?.is_premium_subscriber ?? false;
  const creditsWarning = !isPremium && typeof creditsLeft === 'number' && creditsLeft <= 2;

  return (
    <div className="hero-bg" style={{ minHeight: '100vh', padding: '0 0 40px', position: 'relative' }}>
      <Particles />
      <div style={{ position: 'relative', zIndex: 1 }}>

        {/* ── TOP NAV ── */}
        <nav style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 28px',
          background: 'rgba(17, 24, 39, 0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(30, 45, 74, 0.8)',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, boxShadow: '0 0 20px rgba(124,58,237,0.3)',
            }}>₹</div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 15, letterSpacing: '-0.01em', color: '#e2e8f0' }}>VISHNU FinTech</div>
              <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#475569' }}>{user.email}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {isPremium ? (
              <span style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', borderRadius: 999, fontSize: 11, fontWeight: 800, padding: '5px 14px', letterSpacing: '0.08em' }}>✅ PREMIUM</span>
            ) : (
              <span className={`badge-credits ${creditsWarning ? 'animate-pulse' : ''}`} style={creditsWarning ? { borderColor: 'rgba(244,63,94,0.5)', color: '#fb7185' } : {}}>
                ⚡ {creditsLeft} FREE AI CREDITS
              </span>
            )}
            <button
              id="clear-dashboard-btn"
              onClick={handleReset}
              style={{ background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#fb7185', padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6 }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(244, 63, 94, 0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(244, 63, 94, 0.1)'}
            >🧹 Clear Dashboard</button>
            <button
              id="signout-btn"
              onClick={onSignOut}
              style={{ background: 'rgba(30, 45, 74, 0.6)', border: '1px solid #1e2d4a', color: '#94a3b8', padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6 }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#7c3aed'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#1e2d4a'}
            >← Sign Out</button>
          </div>
        </nav>

        <div style={{ padding: '28px 28px 0', maxWidth: 1400, margin: '0 auto' }}>

          {/* ── STATS ROW ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 24 }}>
            <StatCard label="Total Income" value={fmt(totalIncome)} color="#34d399" icon="📈" />
            <StatCard label="Total Expenses" value={fmt(totalExpense)} color="#fb7185" icon="📉" />
            <StatCard label="AI Tax Savings" value={fmt(totalSaved)} color="#a78bfa" icon="🏛️" />
            <StatCard label="Audited Records" value={records.length} color="#67e8f9" icon="📋" />
          </div>

          {/* ── MAIN DASHBOARD GRID ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20 }}>
            {/* LEFT Column - Audit Input */}
            <AuditPanel
              inputText={inputText}
              setInputText={setInputText}
              runAudit={runAudit}
              loading={loading}
              statusMsg={statusMsg}
              isError={isError}
              creditsLeft={creditsLeft}
              isPremium={isPremium}
              creditsWarning={creditsWarning}
            />

            {/* RIGHT Column - Workspace Ledger / Tax Advisor */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Tab Selector */}
              <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)', paddingBottom: 4 }}>
                <button
                  onClick={() => setActiveTab('ledger')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderBottom: activeTab === 'ledger' ? '2px solid var(--accent-indigo)' : '2px solid transparent',
                    color: activeTab === 'ledger' ? '#f1f5f9' : '#475569',
                    fontSize: 14,
                    fontWeight: 700,
                    padding: '8px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  📋 Audited Ledger
                </button>
                <button
                  onClick={() => setActiveTab('category_breakdown')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderBottom: activeTab === 'category_breakdown' ? '2px solid var(--accent-indigo)' : '2px solid transparent',
                    color: activeTab === 'category_breakdown' ? '#f1f5f9' : '#475569',
                    fontSize: 14,
                    fontWeight: 700,
                    padding: '8px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  📊 Category Breakdown
                </button>
                <button
                  onClick={() => setActiveTab('ca_advisor')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderBottom: activeTab === 'ca_advisor' ? '2px solid var(--accent-indigo)' : '2px solid transparent',
                    color: activeTab === 'ca_advisor' ? '#f1f5f9' : '#475569',
                    fontSize: 14,
                    fontWeight: 700,
                    padding: '8px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  🏛️ CA Tax Intelligence
                </button>
              </div>

              {/* Tab Content Display */}
              {activeTab === 'ledger' && (
                <LedgerTable records={records} fmt={fmt} />
              )}
              {activeTab === 'category_breakdown' && (
                <CategoryBreakdown records={records} fmt={fmt} />
              )}
              {activeTab === 'ca_advisor' && (
                <TaxAdvisor
                  records={records}
                  totalIncome={totalIncome}
                  totalExpense={totalExpense}
                  fmt={fmt}
                />
              )}
            </div>
          </div>

          {/* ── BOTTOM FOOTER ── */}
          <div style={{ marginTop: 32, display: 'flex', justifycontent: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {['Section 44ADA Compliant', 'Section 37(1) Deductions', 'AES-256 Encrypted', 'Row-Level Security', 'OpenAI GPT'].map(tag => (
              <span key={tag} style={{
                background: 'rgba(30, 45, 74, 0.5)', border: '1px solid rgba(30, 45, 74, 0.8)',
                color: '#475569', fontSize: 10, fontWeight: 700,
                letterSpacing: '0.08em', padding: '5px 12px', borderRadius: 999,
              }}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setBooting(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (booting) return (
    <div style={{ minHeight: '100vh', background: '#020817', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3, margin: '0 auto 16px' }} />
        <div style={{ color: '#475569', fontSize: 13 }}>Loading VISHNU FinTech…</div>
      </div>
    </div>
  );

  if (!user) return <AuthScreen supabase={supabase} onAuth={setUser} />;
  return <Dashboard user={user} onSignOut={() => supabase.auth.signOut()} />;
}
