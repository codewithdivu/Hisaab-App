// Card.tsx
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, style, elevated = false, noPadding = false }) => {
  const { colors, borderRadius, shadows } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: borderRadius.xl,
          padding: noPadding ? 0 : 16,
          borderWidth: 1,
          borderColor: colors.border,
          ...(elevated ? shadows.md : {}),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};
