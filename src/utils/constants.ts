export const APP_NAME = 'Hisaab';
export const APP_TAGLINE = 'Ghar ka hisaab, ab phone pe';

export const FREE_TIER_LIMITS = {
  EXPENSES_PER_MONTH: 50,
  FAMILY_MEMBERS: 2,
  AI_INSIGHTS_PER_MONTH: 3,
  BUDGET_CATEGORIES: 5,
};

export const PREMIUM_PRICING = {
  MONTHLY_PAISE: 9900, // ₹99
  YEARLY_PAISE: 79900, // ₹799
  MONTHLY_DISPLAY: '₹99/month',
  YEARLY_DISPLAY: '₹799/year',
};

export const QUICK_AMOUNTS = [50, 100, 200, 500, 1000]; // in rupees

export const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', icon: 'cash' },
  { id: 'upi', label: 'UPI', icon: 'cellphone-nfc' },
  { id: 'card', label: 'Card', icon: 'credit-card' },
  { id: 'netbanking', label: 'Net Banking', icon: 'bank-transfer' },
  { id: 'other', label: 'Other', icon: 'dots-horizontal' },
] as const;

export const INSIGHT_REFRESH_HOURS = 24;
export const EXPENSES_PAGE_SIZE = 20;

export const QUICK_CHAT_QUESTIONS = [
  'This month summary',
  'Saving tips',
  'Budget check',
  'Top expenses',
  'Comparison with last month',
];

export const ONBOARDING_COMPLETE_KEY = 'onboarding_complete';
export const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';
export const DAILY_REMINDER_KEY = 'daily_reminder';

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  FAMILIES: 'families',
  EXPENSES: 'expenses',
  BUDGETS: 'budgets',
  LOANS: 'loans',
  AI_INSIGHTS: 'ai_insights',
} as const;
