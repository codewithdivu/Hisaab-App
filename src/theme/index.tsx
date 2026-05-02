import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { Colors, ColorScheme, ThemeColors } from './colors';
import { Typography, textStyles } from './typography';
import { Spacing, BorderRadius, Shadows } from './spacing';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Theme {
  colors: ThemeColors;
  typography: typeof Typography;
  textStyles: typeof textStyles;
  spacing: typeof Spacing;
  borderRadius: typeof BorderRadius;
  shadows: typeof Shadows;
  isDark: boolean;
  colorScheme: ColorScheme;
}

const ThemeContext = createContext<{
  theme: Theme;
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  themeMode: 'light' | 'dark' | 'system';
} | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    AsyncStorage.getItem('themeMode').then(stored => {
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        setThemeModeState(stored);
      }
    });
  }, []);

  const setThemeMode = async (mode: 'light' | 'dark' | 'system') => {
    setThemeModeState(mode);
    await AsyncStorage.setItem('themeMode', mode);
  };

  const resolvedScheme: ColorScheme =
    themeMode === 'system' ? (systemColorScheme === 'dark' ? 'dark' : 'light') : themeMode;

  const theme: Theme = {
    colors: Colors[resolvedScheme],
    typography: Typography,
    textStyles,
    spacing: Spacing,
    borderRadius: BorderRadius,
    shadows: Shadows,
    isDark: resolvedScheme === 'dark',
    colorScheme: resolvedScheme,
  };

  return (
    <ThemeContext.Provider value={{ theme, setThemeMode, themeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): Theme => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx.theme;
};

export const useThemeContext = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeContext must be used within ThemeProvider');
  return ctx;
};

export { Colors, Typography, textStyles, Spacing, BorderRadius, Shadows };
export type { Theme, ThemeColors, ColorScheme };
