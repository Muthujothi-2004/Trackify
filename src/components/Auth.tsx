import React, { useState } from 'react';
import { Wallet, LogIn, UserPlus, Sparkles, AlertCircle } from 'lucide-react';

interface AuthProps {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  loginGuest: (displayName: string, email: string) => void;
}

export function Auth({ login, register, loginGuest }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [guestName, setGuestName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showGuestForm, setShowGuestForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        await register(email, password);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setError('Please enter a nickname/name to start.');
      return;
    }
    loginGuest(guestName.trim(), 'guest@expensetracker.local');
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '1.5rem',
      background: 'radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.15) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(16, 185, 129, 0.1) 0%, transparent 40%)'
    }}>
      <div className="glass-panel animate-fade" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '2.5rem',
        border: '1px solid var(--border-color)',
        position: 'relative'
      }}>
        {/* Glowing aura */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '120px',
          height: '120px',
          background: 'var(--primary)',
          filter: 'blur(60px)',
          opacity: 0.15,
          zIndex: -1
        }} />

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '3.5rem',
            height: '3.5rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--primary-glow)',
            color: 'var(--primary)',
            marginBottom: '1rem',
            boxShadow: '0 8px 16px -4px var(--primary-glow)'
          }}>
            <Wallet size={28} />
          </div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.25rem', letterSpacing: '-0.5px' }}>
            Trackify
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Personal Finance Dashboard & Tracker
          </p>
        </div>

        {error && (
          <div className="animate-fade" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: 'var(--danger-glow)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            color: 'var(--danger)',
            fontSize: '0.85rem',
            marginBottom: '1.5rem'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {!showGuestForm ? (
          <div>
            {/* Form selectors */}
            <div style={{
              display: 'flex',
              background: 'var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.25rem',
              marginBottom: '1.5rem'
            }}>
              <button 
                className={`btn`} 
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  fontSize: '0.85rem',
                  background: isLogin ? 'var(--bg-card)' : 'transparent',
                  color: isLogin ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: 'none',
                  boxShadow: isLogin ? 'var(--card-shadow)' : 'none',
                  borderRadius: 'var(--radius-sm)'
                }}
                onClick={() => { setIsLogin(true); setError(''); }}
              >
                Sign In
              </button>
              <button 
                className={`btn`} 
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  fontSize: '0.85rem',
                  background: !isLogin ? 'var(--bg-card)' : 'transparent',
                  color: !isLogin ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: 'none',
                  boxShadow: !isLogin ? 'var(--card-shadow)' : 'none',
                  borderRadius: 'var(--radius-sm)'
                }}
                onClick={() => { setIsLogin(false); setError(''); }}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Password</label>
                </div>
                <input 
                  type="password" 
                  className="form-input" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '0.85rem' }}
                disabled={loading}
              >
                {loading ? (
                  <span className="spinner">Connecting...</span>
                ) : isLogin ? (
                  <>
                    <LogIn size={18} /> Sign In
                  </>
                ) : (
                  <>
                    <UserPlus size={18} /> Create Account
                  </>
                )}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{
                  width: '100%',
                  borderStyle: 'dashed',
                  fontSize: '0.85rem',
                  padding: '0.65rem'
                }}
                onClick={() => {
                  setShowGuestForm(true);
                  setError('');
                }}
              >
                <Sparkles size={16} /> Enter in Demo Mode (Local Storage)
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              color: 'var(--warning)',
              fontSize: '0.8rem',
              lineHeight: '1.4',
              marginBottom: '1.5rem',
              textAlign: 'left'
            }}>
              <strong>Demo Mode Active</strong>
              <p style={{ marginTop: '0.25rem', color: 'var(--text-secondary)' }}>
                The application will save data directly in your browser. Cloud authentication is bypassed.
              </p>
            </div>

            <form onSubmit={handleGuestSubmit}>
              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <label className="form-label">Choose a Nickname</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Enter name (e.g. MUTHOJOTHI)"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  maxLength={15}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ flex: 1, padding: '0.85rem' }}
                  onClick={() => {
                    setShowGuestForm(false);
                    setError('');
                  }}
                >
                  Back
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 2, padding: '0.85rem' }}
                >
                  <Sparkles size={18} /> Enter Dashboard
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
