import React, { useState } from 'react';
import Particles from './Particles';

const AuthScreen = ({ supabase, onAuth }) => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [msg, setMsg]           = useState('');
  const [isError, setIsError]   = useState(false);
  const [tab, setTab]           = useState('login'); // 'login' | 'register'

  const handleAuth = async () => {
    if (!email || !password) {
      setMsg('Please fill in both fields.');
      setIsError(true);
      return;
    }
    setLoading(true);
    setMsg('');
    setIsError(false);
    
    try {
      const { data, error } = tab === 'register'
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        setMsg(error.message);
        setIsError(true);
      } else if (tab === 'register') {
        setMsg('✅ Registered! Please log in now.');
      } else if (data?.session) {
        onAuth(data.session.user);
      }
    } catch (err) {
      setMsg('An unexpected authentication error occurred.');
      setIsError(true);
    }
    setLoading(false);
  };

  return (
    <div className="hero-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }}>
      <Particles />
      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 420, margin: 'auto' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, margin: '0 auto 16px',
            boxShadow: '0 0 40px rgba(124,58,237,0.4)'
          }}>₹</div>
          <h1 className="gradient-text" style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.02em' }}>VISHNU FinTech</h1>
          <p style={{ color: '#475569', fontSize: 13, marginTop: 6, fontWeight: 500 }}>AI-Powered Tax Optimizer for Indian Freelancers</p>
        </div>

        {/* Card */}
        <div className="glass-card glow-violet" style={{ padding: 32 }}>
          {/* Tabs */}
          <div style={{ display: 'flex', background: 'rgba(2,8,23,0.6)', borderRadius: 10, padding: 4, marginBottom: 28 }}>
            {['login', 'register'].map(t => (
              <button
                key={t}
                id={`tab-${t}`}
                onClick={() => { setTab(t); setMsg(''); }}
                style={{
                  flex: 1, padding: '8px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 700, transition: 'all 0.2s ease',
                  background: tab === t ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : 'transparent',
                  color: tab === t ? 'white' : '#475569',
                  boxShadow: tab === t ? '0 4px 12px rgba(124,58,237,0.3)' : 'none',
                }}
              >{t === 'login' ? 'Log In' : 'Register'}</button>
            ))}
          </div>

          {/* Inputs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <input
              id="auth-email"
              type="email"
              className="input-field"
              placeholder="Email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{ padding: '13px 16px', fontSize: 14 }}
            />
            <input
              id="auth-password"
              type="password"
              className="input-field"
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAuth()}
              style={{ padding: '13px 16px', fontSize: 14 }}
            />
            <button
              id="auth-submit"
              className="btn-primary"
              onClick={handleAuth}
              disabled={loading}
              style={{ padding: '14px', fontSize: 14, marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer' }}
            >
              {loading
                ? <><div className="spinner" /><span>Please wait…</span></>
                : tab === 'login' ? '🔐 Log In to Dashboard' : '🚀 Create Free Account'}
            </button>
          </div>

          {msg && (
            <div style={{
              marginTop: 16, padding: '12px 16px', borderRadius: 10, fontSize: 13, textAlign: 'center',
              background: isError ? 'rgba(244,63,94,0.08)' : 'rgba(16,185,129,0.08)',
              border: `1px solid ${isError ? 'rgba(244,63,94,0.3)' : 'rgba(16,185,129,0.3)'}`,
              color: isError ? '#fb7185' : '#34d399',
            }}>{msg}</div>
          )}

          {tab === 'register' && (
            <div style={{
              marginTop: 16, padding: '12px 16px', borderRadius: 10, fontSize: 12,
              background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
              color: '#a78bfa', textAlign: 'center', lineHeight: '1.6',
            }}>
              ⚡ <strong>25 FREE AI credits</strong> on signup — no card required
            </div>
          )}
        </div>

        {/* Footer */}
        <p style={{ textAlign: 'center', color: '#1e2d4a', fontSize: 11, marginTop: 20 }}>
          Protected by Supabase Auth &bull; Section 44ADA compliant
        </p>
      </div>
    </div>
  );
};

export default AuthScreen;
