// EditExpenseScreen.tsx
import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { EditExpenseRouteProp } from '../../navigation/types';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useExpenseStore } from '../../store/expenseStore';
import { AddExpenseScreen } from './AddExpenseScreen';

// EditExpenseScreen reuses AddExpenseScreen logic
export const EditExpenseScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<EditExpenseRouteProp>();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { updateExpense, deleteExpense } = useExpenseStore();
  const { expense } = route.params;

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteExpense(expense.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  // For full implementation, EditExpense would have same form as AddExpense pre-filled
  return <AddExpenseScreen />;
};
