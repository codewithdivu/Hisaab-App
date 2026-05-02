import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
  haptic?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  fullWidth = false,
  haptic = true,
}) => {
  const { colors, borderRadius } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { stiffness: 400, damping: 20 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { stiffness: 400, damping: 20 });
  };

  const handlePress = () => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      borderRadius: borderRadius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8,
    };

    // Size
    const sizes = {
      sm: { paddingVertical: 8, paddingHorizontal: 16 },
      md: { paddingVertical: 14, paddingHorizontal: 24 },
      lg: { paddingVertical: 18, paddingHorizontal: 32 },
    };

    // Variant
    const variants: Record<string, ViewStyle> = {
      primary: { backgroundColor: disabled ? colors.border : colors.primary },
      secondary: { backgroundColor: disabled ? colors.border : colors.secondary },
      outline: { borderWidth: 1.5, borderColor: colors.primary, backgroundColor: 'transparent' },
      ghost: { backgroundColor: 'transparent' },
      danger: { backgroundColor: disabled ? colors.border : colors.danger },
    };

    return {
      ...base,
      ...sizes[size],
      ...variants[variant],
      ...(fullWidth ? { width: '100%' } : {}),
    };
  };

  const getTextStyle = (): TextStyle => {
    const sizes = { sm: 13, md: 15, lg: 17 };
    const colors_text: Record<string, string> = {
      primary: '#FFFFFF',
      secondary: '#FFFFFF',
      outline: colors.primary,
      ghost: colors.primary,
      danger: '#FFFFFF',
    };
    return {
      fontSize: sizes[size],
      fontWeight: '600',
      color: disabled ? colors.textMuted : colors_text[variant],
    };
  };

  return (
    <AnimatedTouchable
      style={[getContainerStyle(), animatedStyle, style]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || isLoading}
      activeOpacity={1}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'ghost' ? colors.primary : '#fff'} size="small" />
      ) : (
        <>
          {leftIcon}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          {rightIcon}
        </>
      )}
    </AnimatedTouchable>
  );
};
