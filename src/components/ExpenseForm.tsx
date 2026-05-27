import React, { useState, useEffect } from 'react';
import type { Transaction } from '../hooks/useExpenses';
import { X } from 'lucide-react';

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveExpense: (expense: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateExpense: (id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => Promise<void>;
  editingExpense: Transaction | null;
}

export function ExpenseForm({ isOpen, onClose, onSaveExpense, onUpdateExpense, editingExpense }: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [loading, setLoading] = useState(false);

  // Sync state if editing
  useEffect(() => {
    if (editingExpense) {
      setDescription(editingExpense.description);
      setAmount(editingExpense.amount.toString());
      setType(editingExpense.type);
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
      setPaymentMethod(editingExpense.paymentMethod);
    } else {
      setDescription('');
      setAmount('');
      setType('expense');
      setCategory('Food');
      setDate(new Date().toISOString().split('T')[0]);
      setPaymentMethod('Cash');
    }
  }, [editingExpense, isOpen]);

  // Adjust categories list based on type selection
  useEffect(() => {
    if (!editingExpense) {
      if (type === 'income') {
        setCategory('Salary');
      } else {
        setCategory('Food');
      }
    }
  }, [type, editingExpense]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || parseFloat(amount) <= 0) return;

    setLoading(true);
    const itemData = {
      description: description.trim(),
      amount: parseFloat(amount),
      type,
      category,
      date,
      paymentMethod
    };

    try {
      if (editingExpense) {
        await onUpdateExpense(editingExpense.id, itemData);
      } else {
        await onSaveExpense(itemData);
      }
      onClose();
    } catch (err) {
      console.error("Failed to save transaction", err);
    } finally {
      setLoading(false);
    }
  };

  const expenseCategories = ['Food', 'Utilities', 'Entertainment', 'Housing', 'Health', 'Transportation', 'Shopping', 'Others'];
  const incomeCategories = ['Salary', 'Investments', 'Others'];
  const paymentMethods = ['Cash', 'Card', 'UPI', 'Net Banking'];

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content" style={{ padding: '2rem', position: 'relative' }}>
        
        {/* Close Button */}
        <button 
          className="btn-icon" 
          onClick={onClose} 
          style={{ position: 'absolute', right: '1.25rem', top: '1.25rem' }}
        >
          <X size={18} />
        </button>

        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', letterSpacing: '-0.5px' }}>
          {editingExpense ? 'Modify Transaction' : 'New Transaction'}
        </h3>

        <form onSubmit={handleSubmit}>
          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Weekly Groceries"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Amount and Type */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input 
                type="number" 
                step="0.01"
                min="0.01"
                className="form-input" 
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Transaction Type</label>
              <select 
                className="form-select" 
                value={type} 
                onChange={(e) => setType(e.target.value as any)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>

          {/* Category and Payment Method */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select 
                className="form-select" 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
              >
                {type === 'expense' 
                  ? expenseCategories.map(c => <option key={c} value={c}>{c}</option>)
                  : incomeCategories.map(c => <option key={c} value={c}>{c}</option>)
                }
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select 
                className="form-select" 
                value={paymentMethod} 
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {paymentMethods.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label">Date</label>
            <input 
              type="date" 
              className="form-input" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={onClose} 
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
              style={{ minWidth: '120px' }}
            >
              {loading ? 'Saving...' : editingExpense ? 'Update' : 'Add Record'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
