// LoadingSpinner
import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';

export const LoadingSpinner: React.FC<{ message?: string; fullScreen?: boolean }> = ({
  message,
  fullScreen = false,
}) => {
  const { colors } = useTheme();
  return (
    <View style={[
      { alignItems: 'center', justifyContent: 'center', gap: 12 },
      fullScreen && { flex: 1, backgroundColor: colors.background },
    ]}>
      <ActivityIndicator size="large" color={colors.primary} />
      {message && <Text style={{ color: colors.textSecondary, fontSize: 14 }}>{message}</Text>}
    </View>
  );
};

// EmptyState
interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: { label: string; onPress: () => void };
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 32 }}>
      {icon && (
        <Text style={{ fontSize: 56, marginBottom: 16 }}>{icon}</Text>
      )}
      <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary, textAlign: 'center', marginBottom: 8 }}>
        {title}
      </Text>
      {description && (
        <Text style={{ fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 }}>
          {description}
        </Text>
      )}
      {action && (
        <View style={{ marginTop: 20 }}>
          <Text
            onPress={action.onPress}
            style={{ fontSize: 15, color: colors.primary, fontWeight: '600' }}
          >
            {action.label}
          </Text>
        </View>
      )}
    </View>
  );
};

// Badge
interface BadgeProps {
  label: string;
  color?: string;
  bgColor?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ label, color, bgColor, size = 'md' }) => {
  const { colors, borderRadius } = useTheme();
  const bg = bgColor || colors.primaryLight;
  const txt = color || colors.primary;
  return (
    <View style={{
      backgroundColor: bg,
      borderRadius: borderRadius.full,
      paddingHorizontal: size === 'sm' ? 8 : 12,
      paddingVertical: size === 'sm' ? 2 : 4,
      alignSelf: 'flex-start',
    }}>
      <Text style={{ fontSize: size === 'sm' ? 10 : 12, fontWeight: '600', color: txt }}>
        {label}
      </Text>
    </View>
  );
};

// Avatar
interface AvatarProps {
  name: string;
  photoURL?: string;
  size?: number;
  color?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name, photoURL, size = 40, color }) => {
  const { colors, borderRadius } = useTheme();
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0]?.toUpperCase() || '')
    .join('');
  const bg = color || colors.primary;
  return (
    <View style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: bg,
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <Text style={{ fontSize: size * 0.38, fontWeight: '700', color: '#fff' }}>{initials}</Text>
    </View>
  );
};
