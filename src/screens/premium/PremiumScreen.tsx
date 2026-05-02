import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../theme';
import { getOfferings, purchasePackage, restorePurchases, SubscriptionPackage } from '../../api/revenuecat';
import { useAuthStore } from '../../store/authStore';

const FEATURES = [
  { icon: 'infinity', label: 'Unlimited expenses per month' },
  { icon: 'robot', label: 'Unlimited AI Chat & Insights' },
  { icon: 'account-group', label: 'Up to 10 family members' },
  { icon: 'wallet', label: 'All budget categories' },
  { icon: 'chart-bar', label: 'Advanced reports & analytics' },
  { icon: 'message-text', label: 'SMS auto-import' },
  { icon: 'bell', label: 'Smart budget alerts' },
  { icon: 'export', label: 'CSV & PDF export' },
];

export const PremiumScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { user, updateProfile } = useAuthStore();
  const [packages, setPackages] = useState<SubscriptionPackage[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingPackages, setFetchingPackages] = useState(true);

  useEffect(() => {
    getOfferings().then(pkgs => {
      setPackages(pkgs);
      if (pkgs.length > 0) setSelected(pkgs.find(p => !p.isMonthly)?.identifier || pkgs[0].identifier);
      setFetchingPackages(false);
    });
  }, []);

  const handlePurchase = async () => {
    const pkg = packages.find(p => p.identifier === selected);
    if (!pkg) return;
    setLoading(true);
    try {
      const success = await purchasePackage(pkg);
      if (success) {
        await updateProfile({ isPremium: true });
        Alert.alert('🎉 Welcome to Premium!', 'You now have full access to all Hisaab features.', [
          { text: 'Awesome!', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err: unknown) {
      Alert.alert('Purchase Failed', (err as Error).message || 'Please try again.');
    }
    setLoading(false);
  };

  const handleRestore = async () => {
    setLoading(true);
    const restored = await restorePurchases();
    if (restored) {
      await updateProfile({ isPremium: true });
      Alert.alert('Purchases Restored', 'Your premium access has been restored.');
    } else {
      Alert.alert('No Purchases Found', 'No previous purchases found for this account.');
    }
    setLoading(false);
  };

  const selectedPkg = packages.find(p => p.identifier === selected);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#F59E0B', '#D97706', '#B45309']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: 'absolute', top: 56, right: 20, zIndex: 1 }}>
          <MaterialCommunityIcons name="close" size={24} color="#fff" />
        </TouchableOpacity>
        <MaterialCommunityIcons name="crown" size={52} color="#fff" style={{ marginTop: 56 }} />
        <Text style={styles.title}>Hisaab Premium</Text>
        <Text style={styles.subtitle}>Take control of your family's finances</Text>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, gap: 20 }}>
        {/* Features */}
        <View style={[styles.featuresCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Everything in Premium</Text>
          {FEATURES.map(f => (
            <View key={f.label} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: '#FEF3C7' }]}>
                <MaterialCommunityIcons name={f.icon as any} size={18} color="#D97706" />
              </View>
              <Text style={[styles.featureText, { color: colors.textPrimary }]}>{f.label}</Text>
            </View>
          ))}
        </View>

        {/* Pricing */}
        {fetchingPackages ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <View style={{ gap: 12 }}>
            {packages.length === 0 ? (
              // Fallback pricing display
              [
                { id: 'monthly', label: 'Monthly', price: '₹99', period: '/month', savings: null, isMonthly: true },
                { id: 'yearly', label: 'Yearly', price: '₹799', period: '/year', savings: 'Save 33%', isMonthly: false },
              ].map(pkg => (
                <TouchableOpacity
                  key={pkg.id}
                  onPress={() => setSelected(pkg.id)}
                  style={[styles.priceCard, {
                    backgroundColor: selected === pkg.id ? '#FEF3C7' : colors.surface,
                    borderColor: selected === pkg.id ? '#F59E0B' : colors.border,
                    borderWidth: selected === pkg.id ? 2 : 1,
                  }]}
                >
                  <View>
                    <Text style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary }}>{pkg.label}</Text>
                    {pkg.savings && <Text style={{ fontSize: 11, color: '#D97706', fontWeight: '700' }}>{pkg.savings}</Text>}
                  </View>
                  <Text style={{ fontSize: 20, fontWeight: '800', color: colors.textPrimary }}>{pkg.price}<Text style={{ fontSize: 13, fontWeight: '500', color: colors.textMuted }}>{pkg.period}</Text></Text>
                </TouchableOpacity>
              ))
            ) : (
              packages.map(pkg => (
                <TouchableOpacity
                  key={pkg.identifier}
                  onPress={() => setSelected(pkg.identifier)}
                  style={[styles.priceCard, {
                    backgroundColor: selected === pkg.identifier ? '#FEF3C7' : colors.surface,
                    borderColor: selected === pkg.identifier ? '#F59E0B' : colors.border,
                    borderWidth: selected === pkg.identifier ? 2 : 1,
                  }]}
                >
                  <Text style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary }}>
                    {pkg.isMonthly ? 'Monthly' : 'Yearly'}
                  </Text>
                  <Text style={{ fontSize: 20, fontWeight: '800', color: colors.textPrimary }}>{pkg.priceString}</Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        <TouchableOpacity
          onPress={handlePurchase}
          disabled={loading}
          style={[styles.buyBtn, { opacity: loading ? 0.7 : 1 }]}
        >
          <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.buyGradient}>
            {loading ? <ActivityIndicator color="#fff" /> : (
              <>
                <MaterialCommunityIcons name="crown" size={20} color="#fff" />
                <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>
                  Upgrade Now
                </Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleRestore} style={{ alignItems: 'center' }}>
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>Restore Purchases</Text>
        </TouchableOpacity>

        <Text style={{ color: colors.textMuted, fontSize: 11, textAlign: 'center', lineHeight: 18 }}>
          Subscription auto-renews. Cancel anytime from App Store / Play Store settings.
          Payment charged to your account on confirmation.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { alignItems: 'center', paddingBottom: 32, paddingHorizontal: 20, gap: 8 },
  title: { fontSize: 28, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.85)', textAlign: 'center' },
  featuresCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  featureText: { fontSize: 14, flex: 1 },
  priceCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 14 },
  buyBtn: { borderRadius: 16, overflow: 'hidden', shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 },
  buyGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56 },
});
