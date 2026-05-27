import { useState, useEffect } from 'react';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string; // YYYY-MM-DD
  paymentMethod: string;
  createdAt: number;
  userId?: string;
}

export function useExpenses(userId: string | null | undefined) {
  const [expenses, setExpenses] = useState<Transaction[]>([]);
  const [categoryBudgets, setCategoryBudgets] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Load budgets and transactions
  useEffect(() => {
    setLoading(true);

    if (!userId) {
      setExpenses([]);
      setCategoryBudgets({});
      setLoading(false);
      return;
    }

    // Demo / LocalStorage Mode
    // Load expenses
    const localExpenses = localStorage.getItem(`expenses_${userId}`);
    if (localExpenses) {
      try {
        const parsed = JSON.parse(localExpenses) as Transaction[];
        // Sort descending by date/createdAt
        parsed.sort((a, b) => b.createdAt - a.createdAt);
        setExpenses(parsed);
      } catch (e) {
        console.error("Error loading local expenses", e);
      }
    } else {
      // Seed mock data for first-time user to make it look stunning
      const seedData: Transaction[] = [
        {
          id: 'seed-1',
          description: 'Monthly Salary',
          amount: 3200,
          type: 'income',
          category: 'Salary',
          date: new Date().toISOString().split('T')[0],
          paymentMethod: 'Net Banking',
          createdAt: Date.now() - 500000000
        },
        {
          id: 'seed-2',
          description: 'Organic Groceries',
          amount: 145.50,
          type: 'expense',
          category: 'Food',
          date: new Date().toISOString().split('T')[0],
          paymentMethod: 'UPI',
          createdAt: Date.now() - 400000000
        },
        {
          id: 'seed-3',
          description: 'Netflix Subscription',
          amount: 15.99,
          type: 'expense',
          category: 'Entertainment',
          date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
          paymentMethod: 'Card',
          createdAt: Date.now() - 300000000
        },
        {
          id: 'seed-4',
          description: 'Electric Bill',
          amount: 85.20,
          type: 'expense',
          category: 'Utilities',
          date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
          paymentMethod: 'Card',
          createdAt: Date.now() - 200000000
        },
        {
          id: 'seed-5',
          description: 'Freelance Design',
          amount: 450.00,
          type: 'income',
          category: 'Investments',
          date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
          paymentMethod: 'Net Banking',
          createdAt: Date.now() - 100000000
        }
      ];
      localStorage.setItem(`expenses_${userId}`, JSON.stringify(seedData));
      setExpenses(seedData);
    }

    // Load budgets
    const localBudgets = localStorage.getItem(`budgets_${userId}`);
    if (localBudgets) {
      try {
        setCategoryBudgets(JSON.parse(localBudgets));
      } catch (e) {
        console.error("Error loading local budgets", e);
      }
    } else {
      const seedBudgets = {
        Food: 300,
        Utilities: 150,
        Entertainment: 100,
        Housing: 1000,
        Transportation: 200,
        Shopping: 250,
      };
      localStorage.setItem(`budgets_${userId}`, JSON.stringify(seedBudgets));
      setCategoryBudgets(seedBudgets);
    }

    setLoading(false);
  }, [userId]);

  // Add Expense
  const addExpense = async (item: Omit<Transaction, 'id' | 'createdAt'>) => {
    if (!userId) return;

    const newItem: Omit<Transaction, 'id'> = {
      ...item,
      userId,
      createdAt: Date.now()
    };

    const newTransaction: Transaction = {
      ...newItem,
      id: Math.random().toString(36).substring(2, 9)
    };
    const updated = [newTransaction, ...expenses];
    localStorage.setItem(`expenses_${userId}`, JSON.stringify(updated));
    setExpenses(updated);
  };

  // Update Expense
  const updateExpense = async (id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt' | 'userId'>>) => {
    if (!userId) return;

    const updated = expenses.map(item => {
      if (item.id === id) {
        return { ...item, ...updates };
      }
      return item;
    });
    localStorage.setItem(`expenses_${userId}`, JSON.stringify(updated));
    setExpenses(updated);
  };

  // Delete Expense
  const deleteExpense = async (id: string) => {
    if (!userId) return;

    const updated = expenses.filter(item => item.id !== id);
    localStorage.setItem(`expenses_${userId}`, JSON.stringify(updated));
    setExpenses(updated);
  };

  // Update Budget
  const updateBudget = async (category: string, amount: number) => {
    if (!userId) return;

    const updatedBudgets = { ...categoryBudgets, [category]: amount };
    localStorage.setItem(`budgets_${userId}`, JSON.stringify(updatedBudgets));
    setCategoryBudgets(updatedBudgets);
  };

  return {
    expenses,
    categoryBudgets,
    loading,
    addExpense,
    updateExpense,
    deleteExpense,
    updateBudget
  };
}
