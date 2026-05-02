// ExpensesScreen.tsx
import React, { useCallback, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useExpenseStore } from '../../store/expenseStore';
import { ExpenseCard } from '../../components/expense/ExpenseCard';
import { EmptyState, LoadingSpinner } from '../../components/common/CommonComponents';
import { formatGroupDate } from '../../utils/date';
import { Expense } from '../../types/expense';
import { LinearGradient } from 'expo-linear-gradient';
import { format, isToday, isThisWeek, isThisMonth } from 'date-fns';
import { formatINR } from '../../utils/currency';

const FILTERS = ['All', 'Today', 'This Week', 'This Month'];

export const ExpensesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { expenses, loadExpenses, isLoading } = useExpenseStore();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useFocusEffect(useCallback(() => {
    if (user) loadExpenses(user.uid);
  }, [user]));

  const filtered = expenses.filter(e => {
    const matchesSearch = e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.category.includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'Today') return isToday(e.date);
    if (activeFilter === 'This Week') return isThisWeek(e.date);
    if (activeFilter === 'This Month') return isThisMonth(e.date);
    return true;
  });

  // Group by date
  const grouped: Record<string, Expense[]> = {};
  filtered.forEach(e => {
    const key = format(e.date, 'yyyy-MM-dd');
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(e);
  });
  const sections = Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Expenses</Text>
        <View style={[styles.searchBar, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <MaterialCommunityIcons name="magnify" size={18} color="rgba(255,255,255,0.8)" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search expenses..."
            placeholderTextColor="rgba(255,255,255,0.6)"
            style={styles.searchInput}
          />
        </View>
        <View style={styles.filters}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter(f)}
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      {isLoading && expenses.length === 0 ? (
        <LoadingSpinner fullScreen message="Loading expenses..." />
      ) : sections.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="No expenses found"
          description={search ? `No results for "${search}"` : 'Start tracking your expenses!'}
          action={{ label: '+ Add Expense', onPress: () => navigation.navigate('AddExpense') }}
        />
      ) : (
        <FlatList
          data={sections}
          keyExtractor={([date]) => date}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => user && loadExpenses(user.uid)} tintColor={colors.primary} />}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item: [dateKey, items] }) => {
            const dayTotal = items.reduce((s, e) => s + e.amount, 0);
            return (
              <View style={{ marginBottom: 16 }}>
                <View style={styles.dateHeader}>
                  <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                    {formatGroupDate(new Date(dateKey))}
                  </Text>
                  <Text style={[styles.dateTotalText, { color: colors.danger }]}>
                    -{formatINR(dayTotal)}
                  </Text>
                </View>
                {items.map((expense, i) => (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    animationIndex={i}
                    onPress={() => navigation.navigate('ExpenseDetail', { expense })}
                  />
                ))}
              </View>
            );
          }}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={() => navigation.navigate('AddExpense')}
        style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20, gap: 12 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  searchInput: { flex: 1, color: '#fff', fontSize: 14 },
  filters: { flexDirection: 'row', gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)' },
  filterChipActive: { backgroundColor: '#fff' },
  filterText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  filterTextActive: { color: '#6C63FF' },
  dateHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  dateText: { fontSize: 13, fontWeight: '600' },
  dateTotalText: { fontSize: 13, fontWeight: '700' },
  fab: {
    position: 'absolute', bottom: 100, right: 20,
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
});
