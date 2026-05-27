import { useState } from 'react';
import type { Transaction } from '../hooks/useExpenses';
import { CATEGORY_META } from './Dashboard';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit2, 
  Calendar,
  CreditCard,
  Plus
} from 'lucide-react';

interface ExpenseListProps {
  expenses: Transaction[];
  onDeleteExpense: (id: string) => void;
  onEditExpense: (transaction: Transaction) => void;
  onAddTransactionClick: () => void;
}

export function ExpenseList({ expenses, onDeleteExpense, onEditExpense, onAddTransactionClick }: ExpenseListProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');
  const [showFilters, setShowFilters] = useState(false);

  // 1. Filter Transactions
  const filteredExpenses = expenses.filter(item => {
    const matchesSearch = item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesPayment = paymentFilter === 'all' || item.paymentMethod === paymentFilter;
    
    let matchesDate = true;
    if (startDate) {
      matchesDate = matchesDate && item.date >= startDate;
    }
    if (endDate) {
      matchesDate = matchesDate && item.date <= endDate;
    }

    return matchesSearch && matchesCategory && matchesType && matchesPayment && matchesDate;
  });

  // 2. Sort Transactions
  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    if (sortBy === 'date-desc') return b.createdAt - a.createdAt;
    if (sortBy === 'date-asc') return a.createdAt - b.createdAt;
    if (sortBy === 'amount-desc') return b.amount - a.amount;
    if (sortBy === 'amount-asc') return a.amount - b.amount;
    return 0;
  });

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setTypeFilter('all');
    setPaymentFilter('all');
    setStartDate('');
    setEndDate('');
  };

  const categories = ['Food', 'Utilities', 'Entertainment', 'Housing', 'Health', 'Transportation', 'Shopping', 'Salary', 'Investments', 'Others'];
  const paymentMethods = ['Cash', 'Card', 'UPI', 'Net Banking'];

  return (
    <div className="glass-panel animate-fade" style={{ padding: '1.75rem' }}>
      
      {/* List Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div>
          <h3 style={{ fontSize: '1.15rem' }}>Transaction History</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
            List of all incomes and expenditures recorded
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '0.75rem', width: '100%', maxWidth: '400px', flex: '1', justifyContent: 'flex-end' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
              <Search size={16} />
            </span>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search descriptions..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.25rem', height: '2.5rem' }}
            />
          </div>
          
          <button 
            className={`btn btn-secondary ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
            style={{ 
              height: '2.5rem', 
              padding: '0 1rem', 
              borderColor: showFilters ? 'var(--border-focus)' : 'var(--border-color)',
              color: showFilters ? 'var(--border-focus)' : 'var(--text-primary)',
              background: showFilters ? 'var(--primary-glow)' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <Filter size={16} /> Filters
          </button>
        </div>
      </div>

      {/* Advanced Filters Expandable Box */}
      {showFilters && (
        <div className="animate-fade" style={{ 
          background: 'var(--bg-app)', 
          padding: '1.25rem', 
          borderRadius: 'var(--radius-md)', 
          border: '1px solid var(--border-color)',
          marginBottom: '1.5rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem'
        }}>
          {/* Category */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select 
              className="form-select" 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ height: '2.25rem', padding: '0 0.75rem' }}
            >
              <option value="all">All Categories</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          {/* Type */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Type</label>
            <select 
              className="form-select" 
              value={typeFilter} 
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{ height: '2.25rem', padding: '0 0.75rem' }}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          {/* Payment Method */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Payment Method</label>
            <select 
              className="form-select" 
              value={paymentFilter} 
              onChange={(e) => setPaymentFilter(e.target.value)}
              style={{ height: '2.25rem', padding: '0 0.75rem' }}
            >
              <option value="all">All Methods</option>
              {paymentMethods.map(method => <option key={method} value={method}>{method}</option>)}
            </select>
          </div>

          {/* Start Date */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Start Date</label>
            <input 
              type="date" 
              className="form-input" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)}
              style={{ height: '2.25rem', padding: '0 0.75rem' }}
            />
          </div>

          {/* End Date */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">End Date</label>
            <input 
              type="date" 
              className="form-input" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)}
              style={{ height: '2.25rem', padding: '0 0.75rem' }}
            />
          </div>

          {/* Sorting */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Sort By</label>
            <select 
              className="form-select" 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{ height: '2.25rem', padding: '0 0.75rem' }}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Amount: High-Low</option>
              <option value="amount-asc">Amount: Low-High</option>
            </select>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', gap: '0.5rem', gridColumn: '1 / -1' }}>
            <button className="btn btn-secondary" onClick={clearFilters} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div style={{ overflowX: 'auto', width: '100%' }}>
        {sortedExpenses.length === 0 ? (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            padding: '4rem 1rem',
            gap: '1rem',
            color: 'var(--text-tertiary)'
          }}>
            <CreditCard size={48} strokeWidth={1} />
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-primary)' }}>No transactions found</span>
              <span style={{ fontSize: '0.8rem' }}>Try clearing filters or add your first transaction.</span>
            </div>
            <button className="btn btn-primary" onClick={onAddTransactionClick} style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={16} /> Add Transaction
            </button>
          </div>
        ) : (
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '0.9rem'
          }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Description</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Category</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Method</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600, textAlign: 'right' }}>Amount</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedExpenses.map((item) => {
                const meta = CATEGORY_META[item.category] || CATEGORY_META.Others;
                const IconComponent = meta.icon;
                const isIncome = item.type === 'income';

                return (
                  <tr 
                    key={item.id} 
                    style={{ 
                      borderBottom: '1px solid var(--border-color)', 
                      transition: 'background var(--transition-fast)'
                    }}
                    className="table-row-hover"
                  >
                    {/* Description */}
                    <td style={{ padding: '1rem', fontWeight: 500 }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>{item.description}</span>
                      </div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-sm)', background: meta.bg, color: meta.color, fontSize: '0.75rem', fontWeight: 600 }}>
                        <IconComponent size={12} />
                        <span>{item.category}</span>
                      </div>
                    </td>

                    {/* Date */}
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}>
                        <Calendar size={13} />
                        <span>{item.date}</span>
                      </div>
                    </td>

                    {/* Payment Method */}
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {item.paymentMethod}
                    </td>

                    {/* Amount */}
                    <td style={{ 
                      padding: '1rem', 
                      textAlign: 'right', 
                      fontWeight: 600,
                      color: isIncome ? 'var(--success)' : 'var(--text-primary)',
                      fontSize: '0.95rem'
                    }}>
                      {isIncome ? '+' : '-'}₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.25rem' }}>
                        <button 
                          className="btn-icon" 
                          onClick={() => onEditExpense(item)}
                          title="Edit transaction"
                          style={{ padding: '0.35rem' }}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          className="btn-icon" 
                          onClick={() => {
                            if(window.confirm(`Are you sure you want to delete "${item.description}"?`)) {
                              onDeleteExpense(item.id);
                            }
                          }}
                          title="Delete transaction"
                          style={{ padding: '0.35rem', color: 'var(--danger)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}
