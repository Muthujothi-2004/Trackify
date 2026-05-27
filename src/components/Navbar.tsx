import { Sun, Moon, LogOut, Cloud, CloudOff, User, Sparkles } from 'lucide-react';

interface NavbarProps {
  user: any;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogout: () => void;
}

export function Navbar({ user, theme, onToggleTheme, onLogout }: NavbarProps) {
  const isGuest = user && user.uid === 'guest_user_id';
  
  return (
    <header className="glass-panel" style={{
      padding: '0.75rem 1.5rem',
      borderRadius: '0',
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      {/* Brand logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '2.5rem',
          height: '2.5rem',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--primary-glow)',
          color: 'var(--primary)'
        }}>
          <Sparkles size={20} />
        </div>
        <div>
          <h1 style={{ 
            fontSize: '1.25rem', 
            fontWeight: 700, 
            margin: 0,
            letterSpacing: '-0.5px',
            background: 'linear-gradient(135deg, var(--primary), var(--success))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Trackify
          </h1>
        </div>
      </div>

      {/* Sync Status Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {user && (
          <div 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.35rem 0.75rem',
              borderRadius: '50px',
              fontSize: '0.75rem',
              fontWeight: 500,
              background: !isGuest ? 'var(--success-glow)' : 'rgba(245, 158, 11, 0.08)',
              border: `1px solid ${!isGuest ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`,
              color: !isGuest ? 'var(--success)' : 'var(--warning)',
              cursor: 'default'
            }}
            title={!isGuest ? "Logged in via MockAPI Database" : "Saving locally in browser cache"}
          >
            {!isGuest ? (
              <>
                <Cloud size={14} />
                <span>MockAPI Sync</span>
              </>
            ) : (
              <>
                <CloudOff size={14} />
                <span>Local Sandbox</span>
              </>
            )}
          </div>
        )}

        {/* Profile Card & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Theme Toggle */}
          <button 
            className="btn-icon" 
            onClick={onToggleTheme} 
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{ width: '2.25rem', height: '2.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Details */}
          {user && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              paddingLeft: '0.5rem', 
              borderLeft: '1px solid var(--border-color)' 
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.displayName || 'User'}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
                  {!isGuest ? 'MockAPI' : 'Guest'}
                </span>
              </div>

              {/* Avatar placeholder */}
              <div style={{
                width: '2.25rem',
                height: '2.25rem',
                borderRadius: '50%',
                background: 'var(--primary-glow)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '0.9rem'
              }}>
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : <User size={16} />}
              </div>

              {/* Logout Button */}
              <button 
                className="btn-icon" 
                onClick={onLogout}
                title="Log Out"
                style={{ marginLeft: '0.25rem' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
