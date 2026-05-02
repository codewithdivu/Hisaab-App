import { create } from 'zustand';
import { Budget, BudgetAlert } from '../types/budget';
import { ExpenseCategory } from '../types/expense';
import { getBudget, saveBudget } from '../api/firebase';
import { getCurrentMonthKey } from '../utils/date';

interface BudgetState {
  budget: Budget | null;
  isLoading: boolean;
  error: string | null;

  loadBudget: (userId: string, month?: string) => Promise<void>;
  setCategoryBudget: (userId: string, category: ExpenseCategory, amount: number) => Promise<void>;
  setTotalBudget: (userId: string, amount: number) => Promise<void>;
  updateSpent: (categorySpent: Partial<Record<ExpenseCategory, number>>, totalSpent: number) => void;
  checkAlerts: () => BudgetAlert[];
  clearError: () => void;
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  budget: null,
  isLoading: false,
  error: null,

  loadBudget: async (userId, month) => {
    const targetMonth = month || getCurrentMonthKey();
    set({ isLoading: true, error: null });
    try {
      const budget = await getBudget(userId, targetMonth);
      if (budget) {
        set({ budget, isLoading: false });
      } else {
        // Create empty budget
        const emptyBudget: Budget = {
          id: `${userId}_${targetMonth}`,
          userId,
          month: targetMonth,
          totalBudget: 0,
          categoryBudgets: {},
          totalSpent: 0,
          categorySpent: {},
          alerts: [],
        };
        set({ budget: emptyBudget, isLoading: false });
      }
    } catch {
      set({ error: 'Failed to load budget.', isLoading: false });
    }
  },

  setCategoryBudget: async (userId, category, amount) => {
    const { budget } = get();
    const month = getCurrentMonthKey();
    const updated: Budget = budget
      ? {
          ...budget,
          categoryBudgets: { ...budget.categoryBudgets, [category]: amount },
        }
      : {
          id: `${userId}_${month}`,
          userId,
          month,
          totalBudget: 0,
          categoryBudgets: { [category]: amount },
          totalSpent: 0,
          categorySpent: {},
          alerts: [],
        };
    set({ budget: updated });
    await saveBudget(userId, month, updated);
  },

  setTotalBudget: async (userId, amount) => {
    const { budget } = get();
    const month = getCurrentMonthKey();
    const updated: Budget = budget
      ? { ...budget, totalBudget: amount }
      : {
          id: `${userId}_${month}`,
          userId,
          month,
          totalBudget: amount,
          categoryBudgets: {},
          totalSpent: 0,
          categorySpent: {},
          alerts: [],
        };
    set({ budget: updated });
    await saveBudget(userId, month, updated);
  },

  updateSpent: (categorySpent, totalSpent) => {
    const { budget } = get();
    if (!budget) return;
    set({ budget: { ...budget, categorySpent, totalSpent } });
  },

  checkAlerts: () => {
    const { budget } = get();
    if (!budget) return [];
    const alerts: BudgetAlert[] = [];
    Object.entries(budget.categoryBudgets).forEach(([cat, budgeted]) => {
      if (!budgeted) return;
      const spent = budget.categorySpent[cat as ExpenseCategory] || 0;
      const pct = (spent / budgeted) * 100;
      if (pct >= 100) {
        alerts.push({ category: cat as ExpenseCategory, threshold: 100, isTriggered: true });
      } else if (pct >= 80) {
        alerts.push({ category: cat as ExpenseCategory, threshold: 80, isTriggered: true });
      }
    });
    return alerts;
  },

  clearError: () => set({ error: null }),
}));
