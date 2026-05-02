import { ExpenseCategory } from '../types/expense';

export interface CategoryConfig {
  icon: string;
  label: string;
  color: string;
  lightBg: string;
}

export const CATEGORY_CONFIG: Record<ExpenseCategory, CategoryConfig> = {
  food_dining: { icon: 'food', label: 'Food & Dining', color: '#F97316', lightBg: '#FFF7ED' },
  groceries: { icon: 'cart', label: 'Groceries', color: '#10B981', lightBg: '#ECFDF5' },
  transport: { icon: 'bus', label: 'Transport', color: '#3B82F6', lightBg: '#EFF6FF' },
  fuel: { icon: 'gas-station', label: 'Fuel', color: '#8B5CF6', lightBg: '#F5F3FF' },
  rent: { icon: 'home', label: 'Rent', color: '#EC4899', lightBg: '#FDF2F8' },
  emi_loan: { icon: 'bank', label: 'EMI / Loan', color: '#EF4444', lightBg: '#FEF2F2' },
  utilities: { icon: 'lightning-bolt', label: 'Utilities', color: '#06B6D4', lightBg: '#ECFEFF' },
  medical: { icon: 'medical-bag', label: 'Medical', color: '#14B8A6', lightBg: '#F0FDFA' },
  education: { icon: 'school', label: 'Education', color: '#6366F1', lightBg: '#EEF2FF' },
  shopping: { icon: 'shopping', label: 'Shopping', color: '#F43F5E', lightBg: '#FFF1F2' },
  entertainment: { icon: 'television-play', label: 'Entertainment', color: '#A855F7', lightBg: '#FAF5FF' },
  travel: { icon: 'airplane', label: 'Travel', color: '#0EA5E9', lightBg: '#F0F9FF' },
  personal_care: { icon: 'face-man', label: 'Personal Care', color: '#FB923C', lightBg: '#FFF7ED' },
  investment: { icon: 'chart-line', label: 'Investment', color: '#22C55E', lightBg: '#F0FDF4' },
  insurance: { icon: 'shield-check', label: 'Insurance', color: '#64748B', lightBg: '#F8FAFC' },
  religious: { icon: 'hands-pray', label: 'Religious', color: '#FBBF24', lightBg: '#FFFBEB' },
  gifts_donations: { icon: 'gift', label: 'Gifts', color: '#E879F9', lightBg: '#FDF4FF' },
  other: { icon: 'dots-horizontal', label: 'Other', color: '#9CA3AF', lightBg: '#F9FAFB' },
};

export const ALL_CATEGORIES: ExpenseCategory[] = Object.keys(CATEGORY_CONFIG) as ExpenseCategory[];

export const POPULAR_CATEGORIES: ExpenseCategory[] = [
  'food_dining',
  'groceries',
  'transport',
  'shopping',
  'utilities',
];

export function getCategoryConfig(category: ExpenseCategory): CategoryConfig {
  return CATEGORY_CONFIG[category] || CATEGORY_CONFIG.other;
}
