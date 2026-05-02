import { ExpenseCategory } from './expense';

export interface BudgetAlert {
  category: ExpenseCategory;
  threshold: number; // percentage
  isTriggered: boolean;
}

export interface Budget {
  id: string;
  userId: string;
  familyId?: string;
  month: string; // "2025-01"
  totalBudget: number; // paise
  categoryBudgets: Partial<Record<ExpenseCategory, number>>;
  totalSpent: number; // paise
  categorySpent: Partial<Record<ExpenseCategory, number>>;
  alerts: BudgetAlert[];
}

export interface AIInsight {
  id: string;
  type: 'saving' | 'warning' | 'pattern' | 'comparison' | 'achievement';
  title: string;
  description: string;
  actionableTip: string;
  category?: ExpenseCategory;
  amount?: number;
  generatedAt: Date;
}
