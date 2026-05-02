import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { differenceInHours } from 'date-fns';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useExpenseStore } from '../../store/expenseStore';
import { useBudgetStore } from '../../store/budgetStore';
import { generateInsights } from '../../api/claude';
import { saveAIInsights, getAIInsights } from '../../api/firebase';
import { AIInsight } from '../../types/budget';
import { AIInsightCard } from '../../components/ai/AIInsightCard';
import { INSIGHT_REFRESH_HOURS } from '../../utils/constants';

export const AIInsightsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { expenses } = useExpenseStore();
  const { budget } = useBudgetStore();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(false);

  const loadInsights = useCallback(async (forceRefresh = false) => {
    if (!user) return;
    setLoading(true);
    try {
      const cached = await getAIInsights(user.uid);
      const shouldRefresh = forceRefresh || !cached ||
        differenceInHours(new Date(), cached.lastGenerated) >= INSIGHT_REFRESH_HOURS;

      if (!shouldRefresh && cached) {
        setInsights(cached.insights);
      } else {
        const fresh = await generateInsights(expenses, budget ? [budget] : []);
        setInsights(fresh);
        await saveAIInsights(user.uid, fresh);
      }
    } catch {
      setInsights([]);
    }
    setLoading(false);
  }, [user, expenses, budget]);

  useFocusEffect(useCallback(() => { loadInsights(); }, [loadInsights]));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>AI Insights</Text>
          <Text style={styles.headerSub}>Powered by Claude AI</Text>
        </View>
        <TouchableOpacity onPress={() => loadInsights(true)} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" size="small" /> : <MaterialCommunityIcons name="refresh" size={22} color="#fff" />}
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, gap: 14 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadInsights(true)} tintColor={colors.primary} />}
      >
        {/* Ask AI banner */}
        <TouchableOpacity onPress={() => navigation.navigate('AIChat')}>
          <LinearGradient
            colors={['#1A1A2E', '#252538']}
            style={styles.chatBanner}
          >
            <MaterialCommunityIcons name="robot" size={28} color="#7C73FF" />
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>Ask AI Anything</Text>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>Chat about your spending, savings & budgets</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(255,255,255,0.5)" />
          </LinearGradient>
        </TouchableOpacity>

        {loading && insights.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Analyzing your finances...</Text>
          </View>
        ) : insights.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
            <Text style={{ fontSize: 48 }}>🤖</Text>
            <Text style={{ color: colors.textPrimary, fontSize: 16, fontWeight: '700' }}>No insights yet</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 14, textAlign: 'center' }}>
              Add some expenses first, then tap refresh to generate AI insights.
            </Text>
          </View>
        ) : (
          insights.map((insight, i) => (
            <AIInsightCard
              key={insight.id}
              insight={insight}
              onAskAI={i === 0 ? () => navigation.navigate('AIChat') : undefined}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  chatBanner: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16 },
});
