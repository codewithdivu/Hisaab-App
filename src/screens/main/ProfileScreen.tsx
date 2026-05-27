import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, useThemeContext } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { Avatar, Badge } from '../../components/common/CommonComponents';
import { formatINR } from '../../utils/currency';

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { setThemeMode, themeMode } = useThemeContext();
  const { user, signOut } = useAuthStore();
  // const {  signOut } = useAuthStore();
  const { settings, updateSettings } = useSettingsStore();

  // // ✅ Static Mock Data
  // const user = {
  //   displayName: "Divyesh Mavadiya",
  //   email: "divu0017@gmail.com",
  //   photoURL: "https://avatars.githubusercontent.com/u/74129812?v=4&size=64",
  //   isPremium: false,
  //   monthlyIncome: 85000,
  // };

  if (!user) return null;

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <View style={{ marginBottom: 24 }}>
      <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{title.toUpperCase()}</Text>
      <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {children}
      </View>
    </View>
  );

  const Row: React.FC<{ icon: string; iconColor?: string; label: string; value?: string; onPress?: () => void; rightEl?: React.ReactNode }> = ({
    icon, iconColor, label, value, onPress, rightEl,
  }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress && !rightEl}
      style={[styles.row, { borderBottomColor: colors.border }]}
    >
      <View style={[styles.rowIcon, { backgroundColor: (iconColor || colors.primary) + '20' }]}>
        <MaterialCommunityIcons name={icon as any} size={18} color={iconColor || colors.primary} />
      </View>
      <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{label}</Text>
      <View style={styles.rowRight}>
        {value && <Text style={{ color: colors.textMuted, fontSize: 13 }}>{value}</Text>}
        {rightEl}
        {onPress && <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textMuted} />}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.header}>
        <View style={styles.avatarRow}>
          <Avatar name={user.displayName} photoURL={user.photoURL} size={72} />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.userName}>{user.displayName}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            <View style={{ marginTop: 6 }}>
              {user.isPremium ? (
                <Badge label="✦ Premium" bgColor="#FDE68A" color="#92400E" />
              ) : (
                <Badge label="Free Plan" bgColor="rgba(255,255,255,0.2)" color="#fff" />
              )}
            </View>
          </View>
        </View>
        {user.monthlyIncome && (
          <View style={styles.incomeChip}>
            <MaterialCommunityIcons name="currency-inr" size={14} color="rgba(255,255,255,0.8)" />
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
              Income: {formatINR(user.monthlyIncome)}/month
            </Text>
          </View>
        )}
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* {!user.isPremium && (
          <TouchableOpacity
            onPress={() => navigation.navigate('Premium')}
            style={[styles.premiumBanner, { shadowColor: '#F59E0B' }]}
          >
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.premiumGradient}>
              <MaterialCommunityIcons name="crown" size={24} color="#fff" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>Upgrade to Premium</Text>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>Unlimited expenses, AI Chat & more</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        )} */}

        {/* <Section title="Account">
          <Row icon="account-edit" label="Edit Profile" onPress={() => {}} />
          <Row icon="account-group" label="Family" onPress={() => navigation.navigate('Family')} />
          <Row icon="bank" label="Loan Tracker" onPress={() => navigation.navigate('LoanTracker')} />
        </Section> */}

        <Section title="Preferences">
          {/* <Row
            icon="bell-outline"
            label="Notifications"
            rightEl={
              <Switch
                value={settings.notificationsEnabled}
                onValueChange={v => updateSettings({ notificationsEnabled: v })}
                trackColor={{ true: colors.primary }}
              />
            }
          />
          <Row
            icon="message-text-outline"
            label="SMS Auto-Import"
            rightEl={
              <Switch
                value={settings.smsAutoImport}
                onValueChange={v => updateSettings({ smsAutoImport: v })}
                trackColor={{ true: colors.primary }}
              />
            }
          />
          <Row
            icon="fingerprint"
            label="Biometric Lock"
            rightEl={
              <Switch
                value={settings.biometricLock}
                onValueChange={v => updateSettings({ biometricLock: v })}
                trackColor={{ true: colors.primary }}
              />
            }
          /> */}
          <Row
            icon="theme-light-dark"
            label="Theme"
            value={themeMode === 'system' ? 'System' : themeMode === 'dark' ? 'Dark' : 'Light'}
            onPress={() => {
              const modes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
              const next = modes[(modes.indexOf(themeMode) + 1) % modes.length];
              setThemeMode(next);
            }}
          />
        </Section>

        <Section title="About">
          <Row icon="information-outline" label="Version" value="1.0.0" />
          <Row icon="shield-check-outline" label="Privacy Policy" onPress={() => {}} />
          <Row icon="file-document-outline" label="Terms of Service" onPress={() => {}} />
          <Row icon="star-outline" label="Rate Hisaab" onPress={() => {}} />
          <Row icon="headset" label="Contact Support" onPress={() => {}} />
        </Section>

        <TouchableOpacity
          onPress={handleSignOut}
          style={[styles.signOutBtn, { backgroundColor: colors.dangerLight, borderColor: colors.danger }]}
        >
          <MaterialCommunityIcons name="logout" size={20} color={colors.danger} />
          <Text style={{ color: colors.danger, fontSize: 15, fontWeight: '700' }}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 24, paddingHorizontal: 20, gap: 12 },
  avatarRow: { flexDirection: 'row', alignItems: 'center' },
  userName: { fontSize: 20, fontWeight: '800', color: '#fff' },
  userEmail: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  incomeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  premiumBanner: { marginBottom: 20, borderRadius: 16, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 6 },
  premiumGradient: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  sectionCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, gap: 12 },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontSize: 15 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  signOutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 40 },
});
