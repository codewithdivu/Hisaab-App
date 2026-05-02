import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  isPassword = false,
  style,
  ...props
}) => {
  const { colors, borderRadius, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={[{ marginBottom: 4 }, containerStyle]}>
      {label && (
        <Text style={{
          fontSize: 13,
          fontWeight: '500',
          color: colors.textSecondary,
          marginBottom: 6,
        }}>
          {label}
        </Text>
      )}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surface,
        paddingHorizontal: 14,
        minHeight: 52,
      }}>
        {leftIcon && (
          <MaterialCommunityIcons
            name={leftIcon as keyof typeof MaterialCommunityIcons.glyphMap}
            size={20}
            color={focused ? colors.primary : colors.textMuted}
            style={{ marginRight: 10 }}
          />
        )}
        <TextInput
          {...props}
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => { setFocused(true); props.onFocus?.({} as never); }}
          onBlur={() => { setFocused(false); props.onBlur?.({} as never); }}
          style={[{
            flex: 1,
            fontSize: 15,
            color: colors.textPrimary,
            paddingVertical: 0,
          }, style]}
          placeholderTextColor={colors.textMuted}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <MaterialCommunityIcons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        )}
        {rightIcon && !isPassword && (
          <TouchableOpacity onPress={onRightIconPress}>
            <MaterialCommunityIcons
              name={rightIcon as keyof typeof MaterialCommunityIcons.glyphMap}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text style={{ fontSize: 12, color: colors.danger, marginTop: 4, marginLeft: 4 }}>
          {error}
        </Text>
      )}
      {hint && !error && (
        <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 4, marginLeft: 4 }}>
          {hint}
        </Text>
      )}
    </View>
  );
};
