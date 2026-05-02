import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInRight,
} from 'react-native-reanimated';
import { Expense } from '../../types/expense';
import { useTheme } from '../../theme';
import { CATEGORY_CONFIG } from '../../utils/categories';
import { formatINR } from '../../utils/currency';
import { formatTime } from '../../utils/date';
import { Badge } from '../common/CommonComponents';

interface CategoryIconProps {
  category: Expense['category'];
  size?: number;
  showBg?: boolean;
}

export const CategoryIcon: React.FC<CategoryIconProps> = React.memo(({ category, size = 40, showBg = true }) => {
  const { colors, borderRadius } = useTheme();
  const config = CATEGORY_CONFIG[category];
  return (
    <View style={{
      width: size,
      height: size,
      borderRadius: showBg ? size / 2 : 0,
      backgroundColor: showBg ? config.lightBg : 'transparent',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <MaterialCommunityIcons
        name={config.icon as keyof typeof MaterialCommunityIcons.glyphMap}
        size={size * 0.5}
        color={config.color}
      />
    </View>
  );
});

interface ExpenseCardProps {
  expense: Expense;
  onPress?: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
  animationIndex?: number;
}

export const ExpenseCard: React.FC<ExpenseCardProps> = React.memo(({
  expense,
  onPress,
  animationIndex = 0,
}) => {
  const { colors, borderRadius, shadows } = useTheme();
  const config = CATEGORY_CONFIG[expense.category];
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInRight.delay(animationIndex * 50).springify()}
      style={animatedStyle}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.98); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 12,
          paddingHorizontal: 16,
          backgroundColor: colors.surface,
          borderRadius: borderRadius.lg,
          marginBottom: 8,
          borderWidth: 1,
          borderColor: colors.border,
          gap: 12,
        }}
        activeOpacity={1}
      >
        <CategoryIcon category={expense.category} size={44} />
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: 3 }}
          >
            {expense.description}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>
              {config.label}
            </Text>
            {expense.isAutoImported && (
              <Badge label="SMS" size="sm" bgColor={colors.secondaryLight} color={colors.secondary} />
            )}
            <Text style={{ fontSize: 12, color: colors.textMuted }}>
              • {formatTime(expense.date)}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: colors.danger }}>
            -{formatINR(expense.amount)}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <MaterialCommunityIcons
              name={
                expense.paymentMethod === 'upi' ? 'cellphone-nfc' :
                expense.paymentMethod === 'card' ? 'credit-card' :
                expense.paymentMethod === 'cash' ? 'cash' : 'bank-transfer'
              }
              size={12}
              color={colors.textMuted}
            />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});
