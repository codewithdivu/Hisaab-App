import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, Modal, RefreshControl,
} from 'react-native';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useExpenseStore } from '../../store/expenseStore';
import { useBudgetStore } from '../../store/budgetStore';
import { ALL_CATEGORIES, CATEGORY_CONFIG } from '../../utils/categories';
import { formatINR, parseAmountInput, paiseToDisplayString } from '../../utils/currency';
import { CategoryIcon } from '../../components/expense/ExpenseCard';
import { ExpenseCategory } from '../../types/expense';

export const BudgetScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { user } = useAuthStore();
  const { expenses } = useExpenseStore();
  const { budget, loadBudget, setCategoryBudget, setTotalBudget } = useBudgetStore();
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);
  const [budgetInput, setBudgetInput] = useState('');
  const [totalInput, setTotalInput] = useState('');
  const [editingTotal, setEditingTotal] = useState(false);

  useFocusEffect(useCallback(() => {
    if (user) loadBudget(user.uid);
  }, [user]));

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const totalBudget = budget?.totalBudget || 0;
  const overallPct = totalBudget > 0 ? Math.min(totalSpent / totalBudget, 1) : 0;

  const categorySpent: Record<string, number> = {};
  expenses.forEach(e => { categorySpent[e.category] = (categorySpent[e.category] || 0) + e.amount; });

  const handleSaveCategoryBudget = async () => {
    if (!editingCategory || !user) return;
    const amt = parseAmountInput(budgetInput);
    await setCategoryBudget(user.uid, editingCategory, amt);
    setEditingCategory(null);
    setBudgetInput('');
  };

  const handleSaveTotalBudget = async () => {
    if (!user) return;
    const amt = parseAmountInput(totalInput);
    await setTotalBudget(user.uid, amt);
    setEditingTotal(false);
  };

  const progressColor = (pct: number) => {
    if (pct >= 1) return colors.danger;
    if (pct >= 0.8) return colors.warning;
    return colors.secondary;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Budget</Text>

        {/* Circular progress */}
        <View style={styles.circleCard}>
          <View style={styles.circleCenter}>
            <Text style={styles.circleAmount}>{formatINR(totalSpent)}</Text>
            <Text style={styles.circleLabel}>of {formatINR(totalBudget)} budget</Text>
            <Text style={[styles.circlePct, { color: progressColor(overallPct) }]}>
              {Math.round(overallPct * 100)}%
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => { setEditingTotal(true); setTotalInput(paiseToDisplayString(totalBudget)); }}
          style={styles.editTotalBtn}
        >
          <MaterialCommunityIcons name="pencil" size={14} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>
            {totalBudget ? 'Edit Total Budget' : 'Set Total Budget'}
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Category Budgets</Text>

        {ALL_CATEGORIES.map((cat, i) => {
          const cfg = CATEGORY_CONFIG[cat];
          const spent = categorySpent[cat] || 0;
          const budgeted = budget?.categoryBudgets?.[cat] || 0;
          const pct = budgeted > 0 ? Math.min(spent / budgeted, 1) : 0;
          const color = progressColor(pct);

          return (
            <Animated.View
              key={cat}
              entering={FadeInDown.delay(i * 40).springify()}
              style={[styles.categoryRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <CategoryIcon category={cat} size={40} />
              <View style={{ flex: 1 }}>
                <View style={styles.catHeader}>
                  <Text style={[styles.catName, { color: colors.textPrimary }]}>{cfg.label}</Text>
                  <Text style={[styles.catAmounts, { color: colors.textSecondary }]}>
                    {formatINR(spent)}{budgeted ? ` / ${formatINR(budgeted)}` : ''}
                  </Text>
                </View>
                {budgeted > 0 && (
                  <View style={[styles.progressBg, { backgroundColor: colors.borderLight }]}>
                    <Animated.View
                      style={[styles.progressFill, { width: `${pct * 100}%`, backgroundColor: color }]}
                    />
                  </View>
                )}
                {pct >= 1 && (
                  <Text style={{ fontSize: 11, color: colors.danger, marginTop: 3 }}>
                    Over budget by {formatINR(spent - budgeted)}!
                  </Text>
                )}
              </View>
              <TouchableOpacity
                onPress={() => {
                  setEditingCategory(cat);
                  setBudgetInput(paiseToDisplayString(budgeted));
                }}
                style={[styles.editBtn, { backgroundColor: colors.primaryLight }]}
              >
                <MaterialCommunityIcons name={budgeted ? 'pencil' : 'plus'} size={16} color={colors.primary} />
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </ScrollView>

      {/* Edit Category Budget Modal */}
      <Modal visible={!!editingCategory} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            {editingCategory && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                  <CategoryIcon category={editingCategory} size={40} />
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                    {CATEGORY_CONFIG[editingCategory].label} Budget
                  </Text>
                </View>
                <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Text style={{ color: colors.textMuted, fontSize: 20, fontWeight: '700' }}>₹</Text>
                  <TextInput
                    value={budgetInput}
                    onChangeText={setBudgetInput}
                    keyboardType="numeric"
                    placeholder="Enter budget amount"
                    placeholderTextColor={colors.textMuted}
                    style={{ flex: 1, fontSize: 22, fontWeight: '700', color: colors.textPrimary }}
                    autoFocus
                  />
                </View>
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
                  <TouchableOpacity
                    onPress={() => setEditingCategory(null)}
                    style={[styles.modalBtn, { backgroundColor: colors.background, flex: 1 }]}
                  >
                    <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSaveCategoryBudget}
                    style={[styles.modalBtn, { backgroundColor: colors.primary, flex: 1 }]}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700' }}>Save</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Edit Total Budget Modal */}
      <Modal visible={editingTotal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary, marginBottom: 20 }]}>
              Set Monthly Budget
            </Text>
            <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Text style={{ color: colors.textMuted, fontSize: 20, fontWeight: '700' }}>₹</Text>
              <TextInput
                value={totalInput}
                onChangeText={setTotalInput}
                keyboardType="numeric"
                placeholder="Enter total budget"
                placeholderTextColor={colors.textMuted}
                style={{ flex: 1, fontSize: 22, fontWeight: '700', color: colors.textPrimary }}
                autoFocus
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
              <TouchableOpacity
                onPress={() => setEditingTotal(false)}
                style={[styles.modalBtn, { backgroundColor: colors.background, flex: 1 }]}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveTotalBudget}
                style={[styles.modalBtn, { backgroundColor: colors.primary, flex: 1 }]}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 24, paddingHorizontal: 20, alignItems: 'center', gap: 12 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff', alignSelf: 'flex-start' },
  circleCard: {
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)',
  },
  circleCenter: { alignItems: 'center' },
  circleAmount: { fontSize: 22, fontWeight: '800', color: '#fff' },
  circleLabel: { fontSize: 11, color: 'rgba(255,255,255,0.75)', textAlign: 'center', marginTop: 4 },
  circlePct: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  editTotalBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catName: { fontSize: 14, fontWeight: '600' },
  catAmounts: { fontSize: 13 },
  progressBg: { height: 5, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  editBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 12 },
  modalBtn: { height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
