import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  FlatList, NativeScrollEvent, NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../theme';
import { ONBOARDING_COMPLETE_KEY } from '../../utils/constants';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1', emoji: '💸',
    title: 'Track Every Rupee',
    subtitle: 'Log expenses instantly and never lose track of where your money goes.',
    gradient: ['#6C63FF', '#4F46E5'] as [string, string],
  },
  {
    id: '2', emoji: '👨‍👩‍👧‍👦',
    title: 'Family Accounts',
    subtitle: 'Invite family members and manage your household budget together.',
    gradient: ['#10B981', '#059669'] as [string, string],
  },
  {
    id: '3', emoji: '🤖',
    title: 'AI-Powered Insights',
    subtitle: 'Get personalized spending analysis and smart budget suggestions.',
    gradient: ['#F59E0B', '#D97706'] as [string, string],
  },
];

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      handleGetStarted();
    }
  };

  const handleGetStarted = async () => {
    await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
    navigation.replace('Login');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TouchableOpacity
        onPress={handleGetStarted}
        style={{ position: 'absolute', top: 56, right: 24, zIndex: 10 }}
      >
        <Text style={{ fontSize: 15, color: colors.textSecondary, fontWeight: '600' }}>Skip</Text>
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={{ width, alignItems: 'center', paddingTop: 120, paddingHorizontal: 32 }}>
            <LinearGradient colors={item.gradient} style={styles.emojiCircle}>
              <Text style={{ fontSize: 60 }}>{item.emoji}</Text>
            </LinearGradient>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={{ padding: 32, gap: 24 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[
              styles.dot,
              { backgroundColor: i === currentIndex ? colors.primary : colors.border },
              i === currentIndex && { width: 24 },
            ]} />
          ))}
        </View>
        <TouchableOpacity
          onPress={handleNext}
          style={[styles.btn, { backgroundColor: colors.primary }]}
        >
          <Text style={{ fontSize: 17, fontWeight: '700', color: '#fff' }}>
            {currentIndex === SLIDES.length - 1 ? 'Get Started 🚀' : 'Next →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  emojiCircle: {
    width: 140, height: 140, borderRadius: 70,
    alignItems: 'center', justifyContent: 'center', marginBottom: 40,
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3, shadowRadius: 20, elevation: 10,
  },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 16 },
  subtitle: { fontSize: 16, textAlign: 'center', lineHeight: 26 },
  dot: { height: 6, width: 6, borderRadius: 3 },
  btn: {
    height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
  },
});
