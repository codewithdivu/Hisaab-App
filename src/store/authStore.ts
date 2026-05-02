import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types/user';
import {
  signInEmail,
  signUpEmail,
  signOutUser,
  resetPassword,
  createUserProfile,
  getUserProfile,
  updateUserProfile,
  onAuthChange,
} from '../api/firebase';
import { identifyUser, resetUser } from '../api/revenuecat';

interface AuthState {
  user: User | null;
  firebaseUid: string | null;
  isLoading: boolean;
  isInitialized: boolean;  // true once Firebase has responded
  error: string | null;

  initialize: () => () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string, monthlyIncome?: number) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  firebaseUid: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: () => {
    const unsubscribe = onAuthChange(async (fbUser) => {
      if (fbUser) {
        try {
          let profile = await getUserProfile(fbUser.uid);
          if (!profile) {
            await createUserProfile(fbUser.uid, {
              email: fbUser.email || '',
              displayName: fbUser.displayName || 'User',
              photoURL: fbUser.photoURL || undefined,
            });
            profile = await getUserProfile(fbUser.uid);
          }
          set({ user: profile, firebaseUid: fbUser.uid, isInitialized: true, isLoading: false });
          identifyUser(fbUser.uid).catch(() => {});
        } catch (e) {
          // Even on error, mark initialized so the app doesn't hang
          set({ user: null, firebaseUid: null, isInitialized: true, isLoading: false });
        }
      } else {
        set({ user: null, firebaseUid: null, isInitialized: true, isLoading: false });
      }
    });
    return unsubscribe;
  },

  signIn: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      await signInEmail(email, password);
      // onAuthChange listener will update user state automatically
    } catch (err: unknown) {
      const message = getFirebaseErrorMessage((err as { code?: string }).code);
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  signUp: async (email, password, displayName, monthlyIncome) => {
    set({ isLoading: true, error: null });
    try {
      const fbUser = await signUpEmail(email, password, displayName);
      await createUserProfile(fbUser.uid, {
        email,
        displayName,
        monthlyIncome: monthlyIncome ? Math.round(monthlyIncome * 100) : undefined,
      });
      // onAuthChange listener will update user state automatically
    } catch (err: unknown) {
      const message = getFirebaseErrorMessage((err as { code?: string }).code);
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  signOut: async () => {
    set({ isLoading: true });
    try {
      await signOutUser();
      resetUser().catch(() => {});
      set({ user: null, firebaseUid: null, isLoading: false });
    } catch (err: unknown) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  sendPasswordReset: async (email) => {
    set({ isLoading: true, error: null });
    try {
      await resetPassword(email);
      set({ isLoading: false });
    } catch (err: unknown) {
      const message = getFirebaseErrorMessage((err as { code?: string }).code);
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  updateProfile: async (data) => {
    const { user } = get();
    if (!user) return;
    try {
      await updateUserProfile(user.uid, data);
      set({ user: { ...user, ...data } });
    } catch (err: unknown) {
      set({ error: (err as Error).message });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));

function getFirebaseErrorMessage(code?: string): string {
  switch (code) {
    case 'auth/user-not-found':        return 'No account found with this email.';
    case 'auth/wrong-password':        return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':    return 'Invalid email or password.';
    case 'auth/email-already-in-use':  return 'An account with this email already exists.';
    case 'auth/weak-password':         return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':         return 'Please enter a valid email address.';
    case 'auth/too-many-requests':     return 'Too many attempts. Please try again later.';
    case 'auth/network-request-failed':return 'Network error. Check your connection.';
    default:                           return 'Something went wrong. Please try again.';
  }
}
