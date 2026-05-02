// expense.ts
export type ExpenseCategory =
  | 'food_dining'
  | 'groceries'
  | 'transport'
  | 'fuel'
  | 'rent'
  | 'emi_loan'
  | 'utilities'
  | 'medical'
  | 'education'
  | 'shopping'
  | 'entertainment'
  | 'travel'
  | 'personal_care'
  | 'investment'
  | 'insurance'
  | 'religious'
  | 'gifts_donations'
  | 'other';

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'netbanking' | 'other';

export interface Expense {
  id: string;
  userId: string;
  familyId?: string;
  amount: number; // in paise
  category: ExpenseCategory;
  subcategory?: string;
  description: string;
  date: Date;
  paymentMethod: PaymentMethod;
  upiRef?: string;
  isAutoImported: boolean;
  receiptURL?: string;
  notes?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ParsedSMS {
  amount: number; // in paise
  merchant?: string;
  upiRef?: string;
  bank?: string;
  date: Date;
  type: 'debit' | 'credit';
  rawSMS: string;
}
