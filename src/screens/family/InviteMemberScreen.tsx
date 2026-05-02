import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme';

const BackHeader: React.FC<{ title: string }> = ({ title }) => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  return (
    <View style={[hStyles.header, { backgroundColor: colors.primary }]}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
      </TouchableOpacity>
      <Text style={hStyles.title}>{title}</Text>
      <View style={{ width: 24 }} />
    </View>
  );
};

const hStyles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20 },
  title: { fontSize: 20, fontWeight: '800', color: '#fff' },
});

export const InviteMemberScreen: React.FC = () => {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <BackHeader title="Invite Member" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 }}>
        <Text style={{ fontSize: 48 }}>🔗</Text>
        <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary }}>Invite Family Member</Text>
        <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>Share your invite code with family members to let them join your group.</Text>
        <View style={{ backgroundColor: colors.primaryLight, borderRadius: 14, padding: 20, width: '100%', alignItems: 'center' }}>
          <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: 6 }}>Your Invite Code</Text>
          <Text style={{ fontSize: 32, fontWeight: '800', color: colors.primary, letterSpacing: 6 }}>HSAB01</Text>
        </View>
      </View>
    </View>
  );
};

export const MemberDetailScreen: React.FC = () => {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <BackHeader title="Member Details" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 48 }}>👤</Text>
        <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginTop: 12 }}>Member Details</Text>
      </View>
    </View>
  );
};
