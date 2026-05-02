import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings } from '../types/user';

const DEFAULT_SETTINGS: UserSettings = {
  themeMode: 'system',
  notificationsEnabled: true,
  dailyReminderTime: '21:00',
  smsAutoImport: false,
  biometricLock: false,
  defaultPaymentMethod: 'upi',
  currency: 'INR',
};

interface SettingsState {
  settings: UserSettings;
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetSettings: () => void;
  loadSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: DEFAULT_SETTINGS,

  loadSettings: async () => {
    try {
      const saved = await AsyncStorage.getItem('settings');
      if (saved) set({ settings: { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } });
    } catch {}
  },

  updateSettings: (updates) => {
    set(state => {
      const newSettings = { ...state.settings, ...updates };
      AsyncStorage.setItem('settings', JSON.stringify(newSettings));
      return { settings: newSettings };
    });
  },

  resetSettings: () => {
    AsyncStorage.setItem('settings', JSON.stringify(DEFAULT_SETTINGS));
    set({ settings: DEFAULT_SETTINGS });
  },
}));
