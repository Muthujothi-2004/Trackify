import { useState } from 'react';
import type { Transaction } from '../hooks/useExpenses';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  AlertTriangle, 
  PiggyBank,
  HelpCircle,
  ShoppingBag,
  Car,
  Tv,
  Home,
  Flame,
  Activity,
  DollarSign
} from 'lucide-react';

interface DashboardProps {
  expenses: Transaction[];
  categoryBudgets: Record<string, number>;
  onAddTransactionClick: () => void;
}

// Category mappings with color & icon
export const CATEGORY_META: Record<string, { color: string; bg: string; icon: any }> = {
  // Expenses
  Food: { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', icon: Flame },
  Utilities: { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', icon: Activity },
  Entertainment: { color: '#ec4899', bg: 'rgba(236, 72, 153, 0.1)', icon: Tv },
  Housing: { color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)', icon: Home },
  Health: { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', icon: Activity },
  Transportation: { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', icon: Car },
  Shopping: { color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.1)', icon: ShoppingBag },
  
  // Income
  Salary: { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', icon: DollarSign },
  Investments: { color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)', icon: TrendingUp },
  
  // Others
  Others: { color: '#64748b', bg: 'rgba(100, 116, 139, 0.1)', icon: HelpCircle }
};

export function Dashboard({ expenses, categoryBudgets, onAddTransactionClick }: DashboardProps) {
  const [hoveredBar, setHoveredBar] = useState<{ day: string; amount: number; x: number; y: number } | null>(null);
  const [hoveredPieSlice, setHoveredPieSlice] = useState<string | null>(null);

  // 1. Calculations
  let totalIncome = 0;
  let totalExpense = 0;

  expenses.forEach(item => {
    if (item.type === 'income') {
      totalIncome += item.amount;
    } else {
      totalExpense += item.amount;
    }
  });

  const netBalance = totalIncome - totalExpense;

  // 2. Budget Alerts & category spending
  const spendingByCategory: Record<string, number> = {};
  expenses.forEach(item => {
    if (item.type === 'expense') {
      spendingByCategory[item.category] = (spendingByCategory[item.category] || 0) + item.amount;
    }
  });

  const budgetAlerts: { category: string; spent: number; budget: number }[] = [];
  Object.keys(categoryBudgets).forEach(cat => {
    const spent = spendingByCategory[cat] || 0;
    const budget = categoryBudgets[cat] || 0;
    if (budget > 0 && spent > budget) {
      budgetAlerts.push({ category: cat, spent, budget });
    }
  });

  // 3. Prepare Bar Chart Data (Last 7 Days)
  const getPastSevenDays = () => {
    const days = [];
    const dateNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split('T')[0];
      days.push({
        dateString,
        dayName: dateNames[d.getDay()],
        amount: 0
      });
    }
    return days;
  };

  const chartData = getPastSevenDays();
  expenses.forEach(item => {
    if (item.type === 'expense') {
      const match = chartData.find(d => d.dateString === item.date);
      if (match) {
        match.amount += item.amount;
      }
    }
  });

  const maxDailyExpense = Math.max(...chartData.map(d => d.amount), 50); // Fallback min height scale

  // 4. Prepare Doughnut Chart Data (Category Breakdown)
  const totalExpenseSum = Object.values(spendingByCategory).reduce((a, b) => a + b, 0);
  const pieData = Object.entries(spendingByCategory)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpenseSum > 0 ? (amount / totalExpenseSum) * 100 : 0
    }))
    .filter(item => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  // SVG Doughnut configuration
  const radius = 50;
  const strokeWidth = 14;
  const circ = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* 4 Cards Stats Grid */}
      <section className="grid-dashboard">
        {/* Net Balance */}
        <div className="glass-panel stat-card balance-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Net Balance
              </span>
              <h3 style={{ fontSize: '1.75rem', marginTop: '0.5rem', letterSpacing: '-0.5px' }}>
                ₹{netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
            </div>
            <div style={{
              padding: '0.5rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--primary-glow)',
              color: 'var(--primary)'
            }}>
              <Wallet size={20} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            Available balance for current cycle
          </div>
        </div>

        {/* Total Income */}
        <div className="glass-panel stat-card income-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Total Income
              </span>
              <h3 style={{ fontSize: '1.75rem', marginTop: '0.5rem', color: 'var(--success)', letterSpacing: '-0.5px' }}>
                +₹{totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
            </div>
            <div style={{
              padding: '0.5rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--success-glow)',
              color: 'var(--success)'
            }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            Earnings and deposits combined
          </div>
        </div>

        {/* Total Expenses */}
        <div className="glass-panel stat-card expense-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Total Expenses
              </span>
              <h3 style={{ fontSize: '1.75rem', marginTop: '0.5rem', color: 'var(--danger)', letterSpacing: '-0.5px' }}>
                -₹{totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
            </div>
            <div style={{
              padding: '0.5rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--danger-glow)',
              color: 'var(--danger)'
            }}>
              <TrendingDown size={20} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            Withdrawals, card bills, fees
          </div>
        </div>

        {/* Budget Limit Status */}
        <div className="glass-panel stat-card budget-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Budget Alerts
              </span>
              <h3 style={{ 
                fontSize: '1.75rem', 
                marginTop: '0.5rem', 
                color: budgetAlerts.length > 0 ? 'var(--warning)' : 'var(--success)',
                letterSpacing: '-0.5px' 
              }}>
                {budgetAlerts.length > 0 ? `${budgetAlerts.length} Active` : 'All Safe'}
              </h3>
            </div>
            <div style={{
              padding: '0.5rem',
              borderRadius: 'var(--radius-sm)',
              background: budgetAlerts.length > 0 ? 'var(--warning-glow)' : 'var(--success-glow)',
              color: budgetAlerts.length > 0 ? 'var(--warning)' : 'var(--success)'
            }}>
              {budgetAlerts.length > 0 ? <AlertTriangle size={20} /> : <PiggyBank size={20} />}
            </div>
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            {budgetAlerts.length > 0 ? 'Exceeded set category budgets' : 'Within budget boundaries'}
          </div>
        </div>
      </section>

      {/* Charts & Actions Section */}
      <section className="grid-charts">
        
        {/* Weekly Trend Bar Chart */}
        <div className="glass-panel" style={{ padding: '1.75rem', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>Weekly Expense Trend</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                Daily expense levels for the last 7 calendar days
              </p>
            </div>
            <button className="btn btn-primary" onClick={onAddTransactionClick} style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
              Add Transaction
            </button>
          </div>

          <div style={{ position: 'relative', height: '240px', width: '100%', marginTop: '1rem' }}>
            {/* Custom SVG Bar Chart */}
            <svg viewBox="0 0 500 200" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => (
                <line
                  key={i}
                  x1="20"
                  y1={20 + r * 130}
                  x2="480"
                  y2={20 + r * 130}
                  stroke="var(--border-color)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              ))}

              {/* Bars */}
              {chartData.map((d, index) => {
                const barWidth = 36;
                const barSpacing = (460 / chartData.length);
                const x = 30 + index * barSpacing;
                const height = (d.amount / maxDailyExpense) * 130;
                const y = 150 - height;

                return (
                  <g key={d.dateString}>
                    {/* Shadow / background hover track */}
                    <rect
                      x={x - 4}
                      y="15"
                      width={barWidth + 8}
                      height="145"
                      fill="transparent"
                      rx="6"
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const svgRect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                        if (svgRect) {
                          setHoveredBar({
                            day: d.dayName,
                            amount: d.amount,
                            x: rect.left - svgRect.left + (barWidth / 2) - 30,
                            y: rect.top - svgRect.top - 40
                          });
                        }
                      }}
                      onMouseLeave={() => setHoveredBar(null)}
                      style={{ cursor: 'pointer' }}
                    />
                    
                    {/* Visual Bar */}
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(height, 2)}
                      fill={d.amount > 0 ? "var(--primary)" : "var(--border-color)"}
                      rx="6"
                      style={{ 
                        transition: 'all 0.5s ease',
                        filter: hoveredBar?.day === d.dayName ? 'brightness(1.15)' : 'none'
                      }}
                    />

                    {/* X axis labels */}
                    <text
                      x={x + barWidth / 2}
                      y="172"
                      textAnchor="middle"
                      fill="var(--text-secondary)"
                      fontSize="10"
                      fontFamily="var(--font-heading)"
                      fontWeight="500"
                    >
                      {d.dayName}
                    </text>
                  </g>
                );
              })}

              {/* Y Axis line */}
              <line x1="20" y1="150" x2="480" y2="150" stroke="var(--border-color)" strokeWidth="1" />
            </svg>

            {/* Custom Tooltip */}
            {hoveredBar && (
              <div 
                className="chart-tooltip" 
                style={{ 
                  opacity: 1, 
                  left: `${hoveredBar.x}px`, 
                  top: `${hoveredBar.y}px`,
                  transform: 'translateX(8%)'
                }}
              >
                <strong>{hoveredBar.day}</strong>: ₹{hoveredBar.amount.toFixed(2)}
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown Doughnut Chart */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem' }}>Expenses by Category</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
              Breakdown of total monthly expenditure
            </p>
          </div>

          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            flex: 1,
            marginTop: '1.5rem'
          }}>
            {pieData.length === 0 ? (
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                gap: '1rem', 
                padding: '2.5rem 0',
                color: 'var(--text-tertiary)' 
              }}>
                <PiggyBank size={48} strokeWidth={1} />
                <span style={{ fontSize: '0.85rem' }}>No expenses recorded yet.</span>
              </div>
            ) : (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                
                {/* SVG Doughnut */}
                <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
                  <svg width="180" height="180" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
                    {pieData.map((d) => {
                      const color = CATEGORY_META[d.category]?.color || CATEGORY_META.Others.color;
                      const strokeDasharray = `${(d.percentage / 100) * circ} ${circ}`;
                      const strokeDashoffset = `${- (accumulatedPercent / 100) * circ}`;
                      accumulatedPercent += d.percentage;

                      return (
                        <circle
                          key={d.category}
                          cx="70"
                          cy="70"
                          r={radius}
                          fill="transparent"
                          stroke={color}
                          strokeWidth={strokeWidth}
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          style={{
                            transition: 'stroke-width 0.2s ease, filter 0.2s ease',
                            cursor: 'pointer',
                            filter: hoveredPieSlice === d.category ? 'drop-shadow(0px 0px 4px rgba(255,255,255,0.2))' : 'none',
                          }}
                          onMouseEnter={() => setHoveredPieSlice(d.category)}
                          onMouseLeave={() => setHoveredPieSlice(null)}
                        />
                      );
                    })}
                    {/* Inner cutout hole to complete doughnut */}
                    <circle cx="70" cy="70" r={radius - strokeWidth / 2 - 1} fill="var(--bg-app)" style={{ transition: 'fill var(--transition-normal)' }} />
                  </svg>

                  {/* Absolute Center Text */}
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    pointerEvents: 'none'
                  }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Spent</span>
                    <h4 style={{ fontSize: '1.1rem', marginTop: '0.1rem', letterSpacing: '-0.5px' }}>
                      ₹{totalExpenseSum.toFixed(0)}
                    </h4>
                  </div>
                </div>

                {/* Color Legends Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '0.75rem',
                  width: '100%',
                  fontSize: '0.8rem'
                }}>
                  {pieData.slice(0, 6).map(d => {
                    const meta = CATEGORY_META[d.category] || CATEGORY_META.Others;
                    return (
                      <div 
                        key={d.category} 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between',
                          padding: '0.35rem 0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          background: hoveredPieSlice === d.category ? 'var(--border-color)' : 'transparent',
                          transition: 'background var(--transition-fast)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ 
                            width: '8px', 
                            height: '8px', 
                            borderRadius: '50%', 
                            backgroundColor: meta.color 
                          }} />
                          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{d.category}</span>
                        </div>
                        <span style={{ fontWeight: 600 }}>{d.percentage.toFixed(0)}%</span>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}
          </div>
        </div>

      </section>

      {/* Budget Alerts Listing */}
      {budgetAlerts.length > 0 && (
        <section className="glass-panel animate-fade" style={{ padding: '1.5rem', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--warning)', marginBottom: '1rem' }}>
            <AlertTriangle size={20} />
            <h3 style={{ fontSize: '1.15rem' }}>Budget Warnings</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {budgetAlerts.map(alert => {
              const meta = CATEGORY_META[alert.category] || CATEGORY_META.Others;
              const percent = (alert.spent / alert.budget) * 100;
              return (
                <div key={alert.category} style={{ 
                  padding: '1rem', 
                  borderRadius: 'var(--radius-md)', 
                  background: 'rgba(245, 158, 11, 0.04)',
                  border: '1px solid rgba(245, 158, 11, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: meta.color }} />
                      <strong style={{ fontWeight: 600 }}>{alert.category} Budget Exceeded!</strong>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Spent: <strong style={{ color: 'var(--danger)' }}>₹{alert.spent.toFixed(2)}</strong> / ₹{alert.budget.toFixed(0)}
                    </span>
                  </div>

                  {/* Progress Meter Bar */}
                  <div style={{ 
                    height: '6px', 
                    width: '100%', 
                    borderRadius: '3px', 
                    background: 'var(--border-color)', 
                    overflow: 'hidden' 
                  }}>
                    <div style={{ 
                      height: '100%', 
                      width: '100%', 
                      background: 'var(--danger)', 
                      borderRadius: '3px',
                      transform: 'translateX(0)',
                      transition: 'width 0.4s ease'
                    }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textAlign: 'right' }}>
                    {(percent - 100).toFixed(0)}% over budget limit
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
}
