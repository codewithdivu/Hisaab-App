import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, ExpenseCategory, PaymentMethod } from '../types/expense';
import {
  addExpense as fbAddExpense,
  updateExpense as fbUpdateExpense,
  deleteExpense as fbDeleteExpense,
  getExpensesForMonth,
} from '../api/firebase';
import { getCurrentMonthKey, formatMonthKey } from '../utils/date';

const OFFLINE_QUEUE_KEY = 'offline_expense_queue';

interface OfflineExpense {
  action: 'add' | 'update' | 'delete';
  data: Partial<Expense> & { id?: string };
  timestamp: number;
}

interface ExpenseState {
  expenses: Expense[];
  currentMonth: string;
  isLoading: boolean;
  error: string | null;
  isOffline: boolean;
  lastSync: Date | null;

  loadExpenses: (userId: string, month?: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateExpense: (id: string, data: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  setCurrentMonth: (month: string) => void;
  getExpensesByCategory: (category: ExpenseCategory) => Expense[];
  getTotalForMonth: () => number;
  syncOfflineQueue: (userId: string) => Promise<void>;
  clearError: () => void;
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  currentMonth: getCurrentMonthKey(),
  isLoading: false,
  error: null,
  isOffline: false,
  lastSync: null,

  loadExpenses: async (userId, month) => {
    const targetMonth = month || get().currentMonth;
    set({ isLoading: true, error: null });
    try {
      const expenses = await getExpensesForMonth(userId, targetMonth);
      set({ expenses, isLoading: false, lastSync: new Date() });
    } catch (err: unknown) {
      if ((err as { code?: string }).code === 'unavailable') {
        set({ isLoading: false, isOffline: true });
      } else {
        set({ error: 'Failed to load expenses. Please try again.', isLoading: false });
      }
    }
  },

  addExpense: async (expenseData) => {
    try {
      const id = await fbAddExpense(expenseData);
      const newExpense: Expense = {
        ...expenseData,
        id,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      set(state => ({ expenses: [newExpense, ...state.expenses] }));
      return id;
    } catch (err: unknown) {
      // Offline: queue and add locally
      if ((err as { code?: string }).code === 'unavailable') {
        const tempId = `temp_${Date.now()}`;
        const newExpense: Expense = {
          ...expenseData,
          id: tempId,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set(state => ({ expenses: [newExpense, ...state.expenses], isOffline: true }));
        await queueOfflineAction({ action: 'add', data: newExpense, timestamp: Date.now() });
        return tempId;
      }
      throw err;
    }
  },

  updateExpense: async (id, data) => {
    set(state => ({
      expenses: state.expenses.map(e =>
        e.id === id ? { ...e, ...data, updatedAt: new Date() } : e
      ),
    }));
    try {
      await fbUpdateExpense(id, data);
    } catch {
      await queueOfflineAction({ action: 'update', data: { id, ...data }, timestamp: Date.now() });
    }
  },

  deleteExpense: async (id) => {
    set(state => ({ expenses: state.expenses.filter(e => e.id !== id) }));
    try {
      await fbDeleteExpense(id);
    } catch {
      await queueOfflineAction({ action: 'delete', data: { id }, timestamp: Date.now() });
    }
  },

  setCurrentMonth: (month) => set({ currentMonth: month }),

  getExpensesByCategory: (category) => {
    return get().expenses.filter(e => e.category === category);
  },

  getTotalForMonth: () => {
    return get().expenses.reduce((sum, e) => sum + e.amount, 0);
  },

  syncOfflineQueue: async (userId) => {
    const queueStr = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!queueStr) return;
    const queue: OfflineExpense[] = JSON.parse(queueStr);
    const remaining: OfflineExpense[] = [];

    for (const item of queue) {
      try {
        if (item.action === 'add' && item.data) {
          await fbAddExpense(item.data as Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>);
        } else if (item.action === 'update' && item.data.id) {
          await fbUpdateExpense(item.data.id, item.data);
        } else if (item.action === 'delete' && item.data.id) {
          await fbDeleteExpense(item.data.id);
        }
      } catch {
        remaining.push(item);
      }
    }

    if (remaining.length === 0) {
      await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
      set({ isOffline: false });
    } else {
      await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
    }
  },

  clearError: () => set({ error: null }),
}));

async function queueOfflineAction(action: OfflineExpense): Promise<void> {
  const existing = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
  const queue: OfflineExpense[] = existing ? JSON.parse(existing) : [];
  queue.push(action);
  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}
