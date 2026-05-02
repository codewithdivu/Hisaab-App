// ReportsScreen.tsx
import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { subMonths, addMonths, format } from 'date-fns';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useExpenseStore } from '../../store/expenseStore';
import { CATEGORY_CONFIG, ALL_CATEGORIES } from '../../utils/categories';
import { formatINR } from '../../utils/currency';
import { formatMonthYear, formatMonthKey, parseMonthKey } from '../../utils/date';
import { getExpensesForMonth } from '../../api/firebase';
import { Expense } from '../../types/expense';

const { width } = Dimensions.get('window');

export const ReportsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [monthExpenses, setMonthExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const exps = await getExpensesForMonth(user.uid, formatMonthKey(selectedDate));
      setMonthExpenses(exps);
    } catch {}
    setLoading(false);
  }, [user, selectedDate]);

  useFocusEffect(useCallback(() => { fetchReport(); }, [fetchReport]));

  const total = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const byCategory: Record<string, number> = {};
  monthExpenses.forEach(e => { byCategory[e.category] = (byCategory[e.category] || 0) + e.amount; });
  const topCategories = Object.entries(byCategory).sort(([, a], [, b]) => b - a).slice(0, 5);
  const monthlyIncome = (user?.monthlyIncome || 0);
  const savings = Math.max(0, monthlyIncome - total);
  const savingsRate = monthlyIncome > 0 ? Math.round((savings / monthlyIncome) * 100) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.header}>
        <Text style={styles.headerTitle}>Reports</Text>
        {/* Month Selector */}
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={() => setSelectedDate(d => subMonths(d, 1))}>
            <MaterialCommunityIcons name="chevron-left" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.monthText}>{formatMonthYear(selectedDate)}</Text>
          <TouchableOpacity
            onPress={() => setSelectedDate(d => addMonths(d, 1))}
            disabled={formatMonthKey(selectedDate) >= formatMonthKey(new Date())}
          >
            <MaterialCommunityIcons name="chevron-right" size={28} color={formatMonthKey(selectedDate) >= formatMonthKey(new Date()) ? 'rgba(255,255,255,0.3)' : '#fff'} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 16 }}>
        {/* Summary Cards */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={{ flexDirection: 'row', gap: 12 }}>
          {[
            { label: 'Total Spent', value: formatINR(total), color: colors.danger, icon: 'arrow-up-circle' },
            { label: 'Savings', value: formatINR(savings), color: colors.secondary, icon: 'piggy-bank' },
            { label: 'Savings Rate', value: `${savingsRate}%`, color: colors.primary, icon: 'percent' },
          ].map(item => (
            <View key={item.label} style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border, flex: 1 }]}>
              <MaterialCommunityIcons name={item.icon as any} size={20} color={item.color} />
              <Text style={{ fontSize: 16, fontWeight: '800', color: item.color, marginTop: 6 }}>{item.value}</Text>
              <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>{item.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Category Breakdown */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Category Breakdown</Text>
          {topCategories.length === 0 ? (
            <Text style={{ color: colors.textMuted, textAlign: 'center', padding: 20 }}>No expenses this month</Text>
          ) : (
            topCategories.map(([cat, amt]) => {
              const cfg = CATEGORY_CONFIG[cat as Expense['category']];
              const pct = total > 0 ? (amt / total) * 100 : 0;
              return (
                <View key={cat} style={{ marginBottom: 14 }}>
                  <View style={styles.catRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <View style={[styles.catDot, { backgroundColor: cfg.color }]} />
                      <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '500' }}>{cfg.label}</Text>
                    </View>
                    <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{formatINR(amt)} ({pct.toFixed(1)}%)</Text>
                  </View>
                  <View style={[styles.progressBg, { backgroundColor: colors.borderLight }]}>
                    <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: cfg.color }]} />
                  </View>
                </View>
              );
            })
          )}
        </Animated.View>

        {/* Monthly Stats */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Stats</Text>
          <View style={{ gap: 12 }}>
            {[
              { label: 'Total Transactions', value: monthExpenses.length.toString() },
              { label: 'Average Transaction', value: monthExpenses.length > 0 ? formatINR(Math.round(total / monthExpenses.length)) : '—' },
              { label: 'Biggest Expense', value: monthExpenses.length > 0 ? formatINR(Math.max(...monthExpenses.map(e => e.amount))) : '—' },
              { label: 'Daily Average', value: total > 0 ? formatINR(Math.round(total / new Date().getDate())) : '—' },
            ].map(({ label, value }) => (
              <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.textSecondary, fontSize: 14 }}>{label}</Text>
                <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '700' }}>{value}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 20, paddingHorizontal: 20, gap: 16 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  monthSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 14, paddingHorizontal: 8, paddingVertical: 6 },
  monthText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  summaryCard: { padding: 14, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
  card: { borderRadius: 16, borderWidth: 1, padding: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 14 },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  progressBg: { height: 5, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
});
