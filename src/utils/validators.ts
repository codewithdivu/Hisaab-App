import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signupSchema = z.object({
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  phone: z.string().optional(),
  monthlyIncome: z.string().optional(),
  acceptTerms: z.boolean().refine(v => v === true, 'You must accept the terms'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const expenseSchema = z.object({
  amount: z.string().min(1, 'Amount is required').refine(v => {
    const n = parseFloat(v.replace(/[₹,\s]/g, ''));
    return !isNaN(n) && n > 0;
  }, 'Please enter a valid amount'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(1, 'Description is required'),
  date: z.date(),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  upiRef: z.string().optional(),
  notes: z.string().optional(),
  tags: z.string().optional(),
});

export const budgetSchema = z.object({
  amount: z.string().min(1, 'Budget amount is required').refine(v => {
    const n = parseFloat(v.replace(/[₹,\s]/g, ''));
    return !isNaN(n) && n >= 0;
  }, 'Please enter a valid budget amount'),
});

export const loanSchema = z.object({
  personName: z.string().min(2, 'Name must be at least 2 characters'),
  amount: z.string().min(1, 'Amount is required').refine(v => {
    const n = parseFloat(v.replace(/[₹,\s]/g, ''));
    return !isNaN(n) && n > 0;
  }, 'Please enter a valid amount'),
  description: z.string().min(1, 'Description is required'),
  dueDate: z.date().optional(),
  notes: z.string().optional(),
});

export const profileSchema = z.object({
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  monthlyIncome: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignupFormData = z.infer<typeof signupSchema>;
export type ExpenseFormData = z.infer<typeof expenseSchema>;
export type BudgetFormData = z.infer<typeof budgetSchema>;
export type LoanFormData = z.infer<typeof loanSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
