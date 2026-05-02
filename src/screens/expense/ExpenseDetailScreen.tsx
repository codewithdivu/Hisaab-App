import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import { useExpenseStore } from '../../store/expenseStore';
import { CATEGORY_CONFIG } from '../../utils/categories';
import { formatINR } from '../../utils/currency';
import { formatDateTime } from '../../utils/date';
import { ExpenseDetailRouteProp } from '../../navigation/types';
import { Badge } from '../../components/common/CommonComponents';

export const ExpenseDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<ExpenseDetailRouteProp>();
  const { colors } = useTheme();
  const { deleteExpense } = useExpenseStore();
  const { expense } = route.params;
  const cfg = CATEGORY_CONFIG[expense.category];

  const handleDelete = () => {
    Alert.alert('Delete Expense', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => { await deleteExpense(expense.id); navigation.goBack(); },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={[cfg.color, cfg.color + 'DD']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 16 }}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.amountBox}>
          <Text style={styles.amountText}>{formatINR(expense.amount)}</Text>
          <Text style={styles.categoryText}>{cfg.label}</Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        {[
          { icon: 'text', label: 'Description', value: expense.description },
          { icon: 'calendar', label: 'Date', value: formatDateTime(expense.date) },
          { icon: 'credit-card', label: 'Payment Method', value: expense.paymentMethod.toUpperCase() },
          ...(expense.upiRef ? [{ icon: 'identifier', label: 'UPI Reference', value: expense.upiRef }] : []),
          ...(expense.notes ? [{ icon: 'note', label: 'Notes', value: expense.notes }] : []),
          { icon: 'clock-outline', label: 'Created', value: formatDateTime(expense.createdAt) },
        ].map(({ icon, label, value }) => (
          <View key={label} style={[styles.detailRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MaterialCommunityIcons name={icon as any} size={18} color={colors.textMuted} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: colors.textMuted, marginBottom: 2, fontWeight: '600', textTransform: 'uppercase' }}>{label}</Text>
              <Text style={{ fontSize: 15, color: colors.textPrimary, fontWeight: '500' }}>{value}</Text>
            </View>
          </View>
        ))}

        {expense.isAutoImported && (
          <Badge label="📱 Auto-imported from SMS" bgColor={colors.secondaryLight} color={colors.secondary} />
        )}

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
          <TouchableOpacity
            onPress={() => navigation.navigate('EditExpense', { expense })}
            style={[styles.actionBtn, { backgroundColor: colors.primaryLight, flex: 1 }]}
          >
            <MaterialCommunityIcons name="pencil" size={18} color={colors.primary} />
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            style={[styles.actionBtn, { backgroundColor: colors.dangerLight, flex: 1 }]}
          >
            <MaterialCommunityIcons name="trash-can" size={18} color={colors.danger} />
            <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 14 }}>Delete</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 32, paddingHorizontal: 20 },
  amountBox: { alignItems: 'center', gap: 6 },
  amountText: { fontSize: 44, fontWeight: '800', color: '#fff' },
  categoryText: { fontSize: 16, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, padding: 14, borderRadius: 12, borderWidth: 1 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 14 },
});
