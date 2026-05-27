import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useExpenses, type Transaction } from './hooks/useExpenses';
import { useTheme } from './hooks/useTheme';
import { Auth } from './components/Auth';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseForm } from './components/ExpenseForm';
import { Settings } from './components/Settings';
import { 
  LayoutDashboard, 
  ReceiptText, 
  Settings as SettingsIcon,
  Plus, 
  Loader2 
} from 'lucide-react';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { user, loading: authLoading, login, register, loginGuest, logout } = useAuth();
  const { 
    expenses, 
    categoryBudgets, 
    loading: dbLoading, 
    addExpense, 
    updateExpense, 
    deleteExpense, 
    updateBudget 
  } = useExpenses(user?.uid);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'settings'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Transaction | null>(null);

  const handleEditExpense = (transaction: Transaction) => {
    setEditingExpense(transaction);
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingExpense(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingExpense(null);
    setIsModalOpen(false);
  };

  if (authLoading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'var(--bg-app)',
        color: 'var(--text-primary)',
        gap: '1rem',
        fontFamily: 'var(--font-heading)'
      }}>
        <Loader2 className="animate-spin" size={36} style={{ color: 'var(--primary)', animation: 'spin 1.5s linear infinite' }} />
        <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>Initializing Trackify...</span>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) {
    return <Auth login={login} register={register} loginGuest={loginGuest} />;
  }

  return (
    <div className="app-container">
      
      {/* Sidebar Navigation */}
      <aside className="glass-panel" style={{
        width: '240px',
        borderRadius: '0',
        borderTop: 'none',
        borderLeft: 'none',
        borderBottom: 'none',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        zIndex: 50
      }}>
        {/* Workspace Brand / Header */}
        <div style={{ 
          padding: '1.75rem 1.5rem', 
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '2rem',
            height: '2rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--primary-glow)',
            color: 'var(--primary)'
          }}>
            <Plus size={16} />
          </div>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.5px' }}>
            Trackify
          </span>
        </div>

        {/* Sidebar Nav Links */}
        <nav style={{ padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <button 
            className={`btn`} 
            style={{
              justifyContent: 'flex-start',
              padding: '0.65rem 1rem',
              fontSize: '0.9rem',
              background: activeTab === 'dashboard' ? 'var(--primary-glow)' : 'transparent',
              color: activeTab === 'dashboard' ? 'var(--primary)' : 'var(--text-secondary)',
              border: 'none',
              boxShadow: 'none'
            }}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          
          <button 
            className={`btn`} 
            style={{
              justifyContent: 'flex-start',
              padding: '0.65rem 1rem',
              fontSize: '0.9rem',
              background: activeTab === 'transactions' ? 'var(--primary-glow)' : 'transparent',
              color: activeTab === 'transactions' ? 'var(--primary)' : 'var(--text-secondary)',
              border: 'none',
              boxShadow: 'none'
            }}
            onClick={() => setActiveTab('transactions')}
          >
            <ReceiptText size={18} /> Transactions
          </button>
          
          <button 
            className={`btn`} 
            style={{
              justifyContent: 'flex-start',
              padding: '0.65rem 1rem',
              fontSize: '0.9rem',
              background: activeTab === 'settings' ? 'var(--primary-glow)' : 'transparent',
              color: activeTab === 'settings' ? 'var(--primary)' : 'var(--text-secondary)',
              border: 'none',
              boxShadow: 'none'
            }}
            onClick={() => setActiveTab('settings')}
          >
            <SettingsIcon size={18} /> Settings
          </button>
        </nav>

        {/* Quick Action floating Button */}
        <div style={{ padding: '1.5rem 1rem', borderTop: '1px solid var(--border-color)' }}>
          <button 
            className="btn btn-primary" 
            onClick={handleOpenAddModal}
            style={{ width: '100%', padding: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
          >
            <Plus size={16} /> New Transaction
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100vh', overflowY: 'auto' }}>
        <Navbar 
          user={user} 
          theme={theme} 
          onToggleTheme={toggleTheme} 
          onLogout={logout} 
        />

        <main className="main-content">
          {dbLoading ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '5rem 0',
              color: 'var(--text-secondary)',
              gap: '1rem'
            }}>
              <Loader2 className="animate-spin" size={28} style={{ animation: 'spin 1.5s linear infinite' }} />
              <span style={{ fontSize: '0.85rem' }}>Loading finance records...</span>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard 
                  expenses={expenses} 
                  categoryBudgets={categoryBudgets} 
                  onAddTransactionClick={handleOpenAddModal} 
                />
              )}

              {activeTab === 'transactions' && (
                <ExpenseList 
                  expenses={expenses} 
                  onDeleteExpense={deleteExpense} 
                  onEditExpense={handleEditExpense} 
                  onAddTransactionClick={handleOpenAddModal} 
                />
              )}

              {activeTab === 'settings' && (
                <Settings 
                  categoryBudgets={categoryBudgets} 
                  onUpdateBudget={updateBudget} 
                  userId={user.uid}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit modal */}
      <ExpenseForm 
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSaveExpense={addExpense}
        onUpdateExpense={updateExpense}
        editingExpense={editingExpense}
      />

      {/* CSS layout overrides for mobile responsiveness */}
      <style>{`
        @media (max-width: 768px) {
          .app-container {
            flex-direction: column-reverse !important;
          }
          aside {
            width: 100% !important;
            height: auto !important;
            position: fixed !important;
            bottom: 0 !important;
            top: auto !important;
            border-top: 1px solid var(--border-color) !important;
            border-right: none !important;
            box-shadow: 0 -10px 25px -5px rgba(0, 0, 0, 0.1) !important;
          }
          aside > div:first-child, aside > div:last-child {
            display: none !important;
          }
          aside > nav {
            flex-direction: row !important;
            justify-content: space-around !important;
            padding: 0.5rem !important;
            gap: 0 !important;
          }
          aside > nav > button {
            flex-direction: column !important;
            align-items: center !important;
            font-size: 0.75rem !important;
            padding: 0.5rem !important;
            gap: 0.25rem !important;
          }
          main {
            padding-bottom: 80px !important;
          }
        }
      `}</style>
    </div>
  );
}
