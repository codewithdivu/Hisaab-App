export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  monthlyIncome?: number; // in paise
  currency: 'INR';
  isPremium: boolean;
  premiumExpiryDate?: Date;
  familyId?: string;
  familyRole: 'owner' | 'member';
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSettings {
  themeMode: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  dailyReminderTime: string; // "HH:mm"
  smsAutoImport: boolean;
  biometricLock: boolean;
  defaultPaymentMethod: string;
  currency: 'INR';
}
