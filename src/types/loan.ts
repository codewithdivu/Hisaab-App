export interface LoanPayment {
  id: string;
  amount: number; // paise
  date: Date;
  note?: string;
}

export interface Loan {
  id: string;
  familyId?: string;
  createdBy: string;
  borrowerId: string;
  lenderId: string;
  borrowerName: string;
  lenderName: string;
  amount: number; // paise
  remainingAmount: number; // paise
  description: string;
  dueDate?: Date;
  status: 'active' | 'partially_paid' | 'settled';
  payments: LoanPayment[];
  createdAt: Date;
}
