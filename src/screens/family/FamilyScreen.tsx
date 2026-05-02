// FamilyScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
export const FamilyScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Family</Text>
        <TouchableOpacity onPress={() => navigation.navigate('InviteMember')}>
          <MaterialCommunityIcons name="account-plus" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <Text style={{ fontSize: 48 }}>👨‍👩‍👧‍👦</Text>
        <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary }}>Family Hub</Text>
        <Text style={{ color: colors.textSecondary, textAlign: 'center', paddingHorizontal: 32 }}>
          Create or join a family group to track shared expenses together.
        </Text>
        <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => navigation.navigate('InviteMember')}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Create / Join Family</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20 },
  title: { fontSize: 20, fontWeight: '800', color: '#fff' },
  btn: { paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14 },
});
