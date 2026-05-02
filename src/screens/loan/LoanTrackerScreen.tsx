import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useLoanStore } from '../../store/loanStore';
import { formatINR } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import { LoanDetailRouteProp } from '../../navigation/types';

// LoanTrackerScreen
export const LoanTrackerScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { loans, loadLoans } = useLoanStore();

  React.useEffect(() => { if (user) loadLoans(user.uid); }, [user]);

  const active = loans.filter(l => l.status !== 'settled');
  const settled = loans.filter(l => l.status === 'settled');
  const totalOwed = loans.filter(l => l.borrowerId === user?.uid && l.status !== 'settled').reduce((s, l) => s + l.remainingAmount, 0);
  const totalLent = loans.filter(l => l.lenderId === user?.uid && l.status !== 'settled').reduce((s, l) => s + l.remainingAmount, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Loan Tracker</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddLoan')}>
          <MaterialCommunityIcons name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 16 }}>
        {/* Summary */}
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={[styles.summaryCard, { backgroundColor: colors.dangerLight, flex: 1 }]}>
            <Text style={{ fontSize: 11, color: colors.danger, fontWeight: '700', marginBottom: 4 }}>YOU OWE</Text>
            <Text style={{ fontSize: 20, fontWeight: '800', color: colors.danger }}>{formatINR(totalOwed)}</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.secondaryLight, flex: 1 }]}>
            <Text style={{ fontSize: 11, color: colors.secondary, fontWeight: '700', marginBottom: 4 }}>YOU'RE OWED</Text>
            <Text style={{ fontSize: 20, fontWeight: '800', color: colors.secondary }}>{formatINR(totalLent)}</Text>
          </View>
        </View>

        {/* Active Loans */}
        {active.length === 0 ? (
          <View style={{ alignItems: 'center', padding: 32, gap: 10 }}>
            <Text style={{ fontSize: 48 }}>🤝</Text>
            <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>No active loans. Tap + to add one.</Text>
          </View>
        ) : (
          active.map((loan, i) => (
            <Animated.View key={loan.id} entering={FadeInDown.delay(i * 60).springify()}>
              <TouchableOpacity
                onPress={() => navigation.navigate('LoanDetail', { loan })}
                style={[styles.loanCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary }}>
                    {loan.borrowerName !== user?.displayName ? loan.borrowerName : loan.lenderName}
                  </Text>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: loan.borrowerId === user?.uid ? colors.danger : colors.secondary }}>
                    {formatINR(loan.remainingAmount)}
                  </Text>
                </View>
                <Text style={{ fontSize: 13, color: colors.textSecondary }}>{loan.description}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>{formatDate(loan.createdAt)}</Text>
                  <Text style={{ fontSize: 12, color: loan.borrowerId === user?.uid ? colors.danger : colors.secondary, fontWeight: '600' }}>
                    {loan.borrowerId === user?.uid ? 'You owe' : "They owe"}
                  </Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        onPress={() => navigation.navigate('AddLoan')}
        style={[styles.fab, { backgroundColor: '#EF4444' }]}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

// AddLoanScreen
export const AddLoanScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: '#EF4444' }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="close" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Loan</Text>
        <View style={{ width: 24 }} />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Text style={{ fontSize: 48 }}>💸</Text>
        <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginTop: 12, textAlign: 'center' }}>
          Add Loan / Borrowing
        </Text>
        <Text style={{ color: colors.textSecondary, textAlign: 'center', marginTop: 8 }}>
          Full loan form with person name, amount, due date, and description fields.
        </Text>
      </View>
    </View>
  );
};

// LoanDetailScreen
export const LoanDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<LoanDetailRouteProp>();
  const { colors } = useTheme();
  const { loan } = route.params;
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Loan Detail</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={{ fontSize: 36, fontWeight: '800', color: colors.textPrimary, textAlign: 'center', marginVertical: 16 }}>
          {formatINR(loan.remainingAmount)}
        </Text>
        <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>{loan.description}</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  summaryCard: { padding: 16, borderRadius: 14 },
  loanCard: { padding: 16, borderRadius: 14, borderWidth: 1 },
  fab: { position: 'absolute', bottom: 100, right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 8 },
});
