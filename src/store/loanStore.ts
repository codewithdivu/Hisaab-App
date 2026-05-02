import { create } from 'zustand';
import { Loan, LoanPayment } from '../types/loan';
import { getLoans, addLoan, updateLoan, deleteLoan } from '../api/firebase';

interface LoanState {
  loans: Loan[];
  isLoading: boolean;
  error: string | null;

  loadLoans: (userId: string) => Promise<void>;
  addLoan: (loan: Omit<Loan, 'id'>) => Promise<string>;
  recordPayment: (loanId: string, payment: LoanPayment) => Promise<void>;
  markSettled: (loanId: string) => Promise<void>;
  deleteLoan: (loanId: string) => Promise<void>;
  getTotalOwed: (userId: string) => number;
  getTotalLent: (userId: string) => number;
  clearError: () => void;
}

export const useLoanStore = create<LoanState>((set, get) => ({
  loans: [],
  isLoading: false,
  error: null,

  loadLoans: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const loans = await getLoans(userId);
      set({ loans, isLoading: false });
    } catch {
      set({ error: 'Failed to load loan data.', isLoading: false });
    }
  },

  addLoan: async (loanData) => {
    set({ isLoading: true });
    try {
      const id = await addLoan(loanData);
      const newLoan: Loan = { ...loanData, id };
      set(state => ({ loans: [newLoan, ...state.loans], isLoading: false }));
      return id;
    } catch (err: unknown) {
      set({ error: (err as Error).message, isLoading: false });
      throw err;
    }
  },

  recordPayment: async (loanId, payment) => {
    const { loans } = get();
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return;
    const updatedPayments = [...loan.payments, payment];
    const newRemaining = loan.remainingAmount - payment.amount;
    const newStatus: Loan['status'] = newRemaining <= 0 ? 'settled' : 'partially_paid';
    const updated: Partial<Loan> = {
      payments: updatedPayments,
      remainingAmount: Math.max(0, newRemaining),
      status: newStatus,
    };
    set(state => ({
      loans: state.loans.map(l => l.id === loanId ? { ...l, ...updated } : l),
    }));
    await updateLoan(loanId, updated);
  },

  markSettled: async (loanId) => {
    set(state => ({
      loans: state.loans.map(l => l.id === loanId ? { ...l, status: 'settled', remainingAmount: 0 } : l),
    }));
    await updateLoan(loanId, { status: 'settled', remainingAmount: 0 });
  },

  deleteLoan: async (loanId) => {
    set(state => ({ loans: state.loans.filter(l => l.id !== loanId) }));
    await deleteLoan(loanId);
  },

  getTotalOwed: (userId) => {
    return get().loans
      .filter(l => l.borrowerId === userId && l.status !== 'settled')
      .reduce((sum, l) => sum + l.remainingAmount, 0);
  },

  getTotalLent: (userId) => {
    return get().loans
      .filter(l => l.lenderId === userId && l.status !== 'settled')
      .reduce((sum, l) => sum + l.remainingAmount, 0);
  },

  clearError: () => set({ error: null }),
}));
