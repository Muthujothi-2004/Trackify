import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, RefreshCw } from 'lucide-react';

interface SettingsProps {
  categoryBudgets: Record<string, number>;
  onUpdateBudget: (category: string, amount: number) => Promise<void>;
  userId: string | null | undefined;
}

export function Settings({ categoryBudgets, onUpdateBudget, userId }: SettingsProps) {
  const [budgets, setBudgets] = useState<Record<string, string>>({});
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const categories = ['Food', 'Utilities', 'Entertainment', 'Housing', 'Health', 'Transportation', 'Shopping'];

  // Initialize budgets
  useEffect(() => {
    const budgetMap: Record<string, string> = {};
    categories.forEach(cat => {
      budgetMap[cat] = (categoryBudgets[cat] || 0).toString();
    });
    setBudgets(budgetMap);
  }, [categoryBudgets]);

  const handleBudgetChange = (cat: string, value: string) => {
    setBudgets(prev => ({ ...prev, [cat]: value }));
  };

  const handleSaveBudget = async (cat: string) => {
    const amount = parseFloat(budgets[cat]);
    if (isNaN(amount) || amount < 0) return;
    await onUpdateBudget(cat, amount);
  };

  const resetLocalSandbox = () => {
    if (window.confirm("WARNING: This will clear all locally saved transactions and budgets in the current browser. Do you want to proceed?")) {
      localStorage.removeItem(`expenses_${userId}`);
      localStorage.removeItem(`budgets_${userId}`);
      setSaveStatus({ type: 'success', message: 'Local sandbox successfully reset! Reloading...' });
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    }
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px', margin: '0 auto' }}>
      
      {/* Category Budgets Settings Card */}
      <div className="glass-panel" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <SettingsIcon size={20} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1.15rem' }}>Monthly Budgets</h3>
        </div>
        
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>
          Set monthly limit constraints for each category. Set to 0 to disable warnings.
        </p>

        {saveStatus && (
          <div className="animate-fade" style={{
            background: saveStatus.type === 'success' ? 'var(--success-glow)' : 'var(--danger-glow)',
            border: `1px solid ${saveStatus.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
            color: saveStatus.type === 'success' ? 'var(--success)' : 'var(--danger)',
            fontSize: '0.85rem',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '1.5rem'
          }}>
            {saveStatus.message}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {categories.map(cat => (
            <div key={cat} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              background: 'var(--bg-app)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)'
            }}>
              <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{cat}</span>
              
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{ position: 'relative', width: '120px' }}>
                  <span style={{ position: 'absolute', left: '0.5rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                    ₹
                  </span>
                  <input 
                    type="number" 
                    className="form-input"
                    value={budgets[cat] || '0'}
                    onChange={(e) => handleBudgetChange(cat, e.target.value)}
                    onBlur={() => handleSaveBudget(cat)}
                    style={{ paddingLeft: '1.25rem', height: '2rem', fontSize: '0.85rem', textAlign: 'right' }}
                  />
                </div>
                <button 
                  className="btn btn-primary"
                  onClick={() => handleSaveBudget(cat)}
                  style={{ padding: '0.35rem 0.5rem', height: '2rem', borderRadius: 'var(--radius-sm)' }}
                >
                  <Save size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '2.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <h4 style={{ fontSize: '0.95rem', color: 'var(--danger)', marginBottom: '0.5rem' }}>Reset Local Sandbox</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
            Clears all locally saved transactions and monthly budgets configured for the current account session in this browser.
          </p>
          <button className="btn btn-secondary" onClick={resetLocalSandbox} style={{ borderColor: 'var(--danger)', color: 'var(--danger)', fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
            <RefreshCw size={14} style={{ marginRight: '0.25rem' }} /> Clear Local Storage
          </button>
        </div>
      </div>

    </div>
  );
}
