import React, { useEffect, useRef, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl,
  Dimensions, StatusBar,
} from 'react-native';
import Animated, {
  FadeInDown, FadeInRight, useSharedValue, useAnimatedStyle,
  withSpring, withTiming, withDelay,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useExpenseStore } from '../../store/expenseStore';
import { useBudgetStore } from '../../store/budgetStore';
import { ExpenseCard } from '../../components/expense/ExpenseCard';
import { AIInsightCard } from '../../components/ai/AIInsightCard';
import { formatINR, formatCompact } from '../../utils/currency';
import { CATEGORY_CONFIG, POPULAR_CATEGORIES } from '../../utils/categories';
import { CategoryIcon } from '../../components/expense/ExpenseCard';
import { getDaysRemainingInMonth } from '../../utils/date';
import { LoadingSpinner } from '../../components/common/CommonComponents';

const { width } = Dimensions.get('window');

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors, isDark } = useTheme();
  const { user } = useAuthStore();
  const { expenses, loadExpenses, isLoading } = useExpenseStore();
  const { budget, loadBudget, updateSpent } = useBudgetStore();

  const progressAnim = useSharedValue(0);
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const budgetTotal = budget?.totalBudget || 0;
  const budgetUsedPct = budgetTotal > 0 ? Math.min(totalSpent / budgetTotal, 1) : 0;
  const daysLeft = getDaysRemainingInMonth();

  useFocusEffect(
    useCallback(() => {
      if (user) {
        loadExpenses(user.uid);
        loadBudget(user.uid);
      }
    }, [user])
  );

  useEffect(() => {
    progressAnim.value = withDelay(400, withTiming(budgetUsedPct, { duration: 1000 }));
  }, [budgetUsedPct]);

  useEffect(() => {
    if (budget && expenses.length > 0) {
      const catSpent: Record<string, number> = {};
      expenses.forEach(e => {
        catSpent[e.category] = (catSpent[e.category] || 0) + e.amount;
      });
      updateSpent(catSpent as any, totalSpent);
    }
  }, [expenses]);

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${progressAnim.value * 100}%`,
  }));

  const progressColor = budgetUsedPct > 0.9 ? colors.danger : budgetUsedPct > 0.6 ? colors.warning : colors.secondary;
  const recentExpenses = expenses.slice(0, 5);

  if (isLoading && expenses.length === 0) {
    return <LoadingSpinner fullScreen message="Loading your finances..." />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => user && loadExpenses(user.uid)}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <LinearGradient
          colors={isDark ? ['#1A1A2E', '#252538'] : ['#6C63FF', '#4F46E5']}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}, {user?.displayName?.split(' ')[0]} 👋</Text>
              <Text style={styles.month}>{format(new Date(), 'MMMM yyyy')}</Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('AIChat')}
              style={styles.aiButton}
            >
              <MaterialCommunityIcons name="robot" size={22} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Summary Card */}
          <Animated.View entering={FadeInDown.delay(200).springify()} style={[styles.summaryCard, { backgroundColor: isDark ? '#252538' : 'rgba(255,255,255,0.15)' }]}>
            <Text style={styles.spentLabel}>Spent this month</Text>
            <Text style={styles.spentAmount}>{formatINR(totalSpent)}</Text>

            {budgetTotal > 0 && (
              <>
                <View style={styles.progressBg}>
                  <Animated.View
                    style={[styles.progressFill, progressBarStyle, { backgroundColor: progressColor }]}
                  />
                </View>
                <View style={styles.progressRow}>
                  <Text style={styles.progressText}>
                    {formatINR(Math.max(0, budgetTotal - totalSpent))} remaining
                  </Text>
                  <Text style={styles.progressPct}>{Math.round(budgetUsedPct * 100)}% used</Text>
                </View>
              </>
            )}

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statVal}>{expenses.length}</Text>
                <Text style={styles.statLabel}>transactions</Text>
              </View>
              <View style={[styles.statDivider]} />
              <View style={styles.stat}>
                <Text style={styles.statVal}>{daysLeft}</Text>
                <Text style={styles.statLabel}>days left</Text>
              </View>
              <View style={[styles.statDivider]} />
              <View style={styles.stat}>
                <Text style={styles.statVal}>
                  {totalSpent > 0 ? formatCompact(Math.round(totalSpent / Math.max(1, new Date().getDate()))) : '—'}
                </Text>
                <Text style={styles.statLabel}>daily avg</Text>
              </View>
            </View>
          </Animated.View>
        </LinearGradient>

        <View style={{ padding: 16, gap: 20 }}>
          {/* Quick Add Bar */}
          <Animated.View entering={FadeInDown.delay(300).springify()}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Quick Add</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 10, paddingVertical: 8 }}>
                {POPULAR_CATEGORIES.map((cat) => {
                  const cfg = CATEGORY_CONFIG[cat];
                  return (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => navigation.navigate('AddExpense', { category: cat })}
                      style={[styles.quickBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                    >
                      <CategoryIcon category={cat} size={36} />
                      <Text style={[styles.quickBtnLabel, { color: colors.textSecondary }]}>
                        {cfg.label.split(' ')[0]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                <TouchableOpacity
                  onPress={() => navigation.navigate('AddExpense')}
                  style={[styles.quickBtn, { backgroundColor: colors.primary }]}
                >
                  <MaterialCommunityIcons name="plus" size={28} color="#fff" />
                  <Text style={[styles.quickBtnLabel, { color: '#fff' }]}>More</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Animated.View>

          {/* AI Insight Card */}
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>AI Insight</Text>
            <TouchableOpacity onPress={() => navigation.navigate('AIInsights')}>
              <LinearGradient
                colors={['#6C63FF', '#4F46E5']}
                style={styles.insightBanner}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={styles.aiIcon}>
                    <MaterialCommunityIcons name="robot" size={24} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 4 }}>
                      Hisaab AI
                    </Text>
                    <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 20 }}>
                      {expenses.length > 0
                        ? `You've made ${expenses.length} transactions this month. Tap to see personalized insights.`
                        : 'Start adding expenses to get AI-powered spending insights!'}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(255,255,255,0.7)" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Recent Transactions */}
          <Animated.View entering={FadeInDown.delay(500).springify()}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Transactions</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Expenses')}>
                <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>View All</Text>
              </TouchableOpacity>
            </View>

            {recentExpenses.length === 0 ? (
              <TouchableOpacity
                onPress={() => navigation.navigate('AddExpense')}
                style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🧾</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 14, textAlign: 'center' }}>
                  No expenses yet. Tap to add your first one!
                </Text>
              </TouchableOpacity>
            ) : (
              recentExpenses.map((expense, i) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  animationIndex={i}
                  onPress={() => navigation.navigate('ExpenseDetail', { expense })}
                />
              ))
            )}
          </Animated.View>

          {/* Quick Actions */}
          <Animated.View entering={FadeInDown.delay(600).springify()}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
              {[
                // { icon: 'bank', label: 'Loan Tracker', screen: 'LoanTracker', color: '#EF4444' },
                // { icon: 'account-group', label: 'Family', screen: 'Family', color: '#3B82F6' },
                { icon: 'robot', label: 'AI Chat', screen: 'AIChat', color: '#6C63FF' },
                { icon: 'crown', label: 'Premium', screen: 'Premium', color: '#F59E0B' },
              ].map(({ icon, label, screen, color }) => (
                <TouchableOpacity
                  key={screen}
                  onPress={() => navigation.navigate(screen as any)}
                  style={[styles.actionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <View style={[styles.actionIcon, { backgroundColor: color + '20' }]}>
                    <MaterialCommunityIcons name={icon as any} size={24} color={color} />
                  </View>
                  <Text style={[styles.actionLabel, { color: colors.textSecondary }]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        onPress={() => navigation.navigate('AddExpense')}
        style={[styles.fab, { shadowColor: colors.primary }]}
      >
        <LinearGradient colors={['#7C73FF', '#6C63FF']} style={styles.fabGradient}>
          <MaterialCommunityIcons name="plus" size={28} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 24, paddingHorizontal: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting: { fontSize: 22, fontWeight: '800', color: '#fff' },
  month: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  aiButton: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  summaryCard: { borderRadius: 20, padding: 18 },
  spentLabel: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  spentAmount: { fontSize: 36, fontWeight: '800', color: '#fff', marginBottom: 16 },
  progressBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', borderRadius: 3 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  progressText: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  progressPct: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.15)', paddingTop: 14 },
  stat: { alignItems: 'center' },
  statVal: { fontSize: 17, fontWeight: '700', color: '#fff' },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  quickBtn: { alignItems: 'center', padding: 12, borderRadius: 14, borderWidth: 1, gap: 6, minWidth: 72 },
  quickBtnLabel: { fontSize: 11, fontWeight: '600' },
  insightBanner: { borderRadius: 16, padding: 16 },
  aiIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  emptyCard: { borderRadius: 16, padding: 24, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: '47%', padding: 16, borderRadius: 14, borderWidth: 1, alignItems: 'center', gap: 8 },
  actionIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 13, fontWeight: '600' },
  fab: {
    position: 'absolute', bottom: 100, right: 20,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  fabGradient: {
    width: 60, height: 60, borderRadius: 30,
    alignItems: 'center', justifyContent: 'center',
  },
});
