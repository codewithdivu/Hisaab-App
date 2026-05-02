import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { ONBOARDING_COMPLETE_KEY } from '../../utils/constants';

const { width } = Dimensions.get('window');

export const SplashScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user, initialize } = useAuthStore();
  const logoScale = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const textStyle = useAnimatedStyle(() => ({ opacity: textOpacity.value }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.value }));

  useEffect(() => {
    const unsubscribe = initialize();

    logoScale.value = withSpring(1, { stiffness: 200, damping: 15 });
    logoOpacity.value = withTiming(1, { duration: 600 });
    textOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
    taglineOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));

    const navigate = async () => {
      await new Promise(r => setTimeout(r, 2200));
      const onboardingDone = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
      if (!onboardingDone) {
        navigation.replace('Onboarding');
      } else {
        navigation.replace('Login');
      }
    };

    navigate();
    return unsubscribe;
  }, []);

  return (
    <LinearGradient
      colors={['#4F46E5', '#6C63FF', '#8B5CF6']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>₹</Text>
        </View>
      </Animated.View>

      <Animated.View style={[styles.textContainer, textStyle]}>
        <Text style={styles.appName}>Hisaab</Text>
        <Text style={styles.devanagari}>हिसाब</Text>
      </Animated.View>

      <Animated.View style={[styles.taglineContainer, taglineStyle]}>
        <Text style={styles.tagline}>Ghar ka hisaab, ab phone pe</Text>
      </Animated.View>

      <View style={styles.dots}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.dot, i === 1 && styles.dotActive]} />
        ))}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoContainer: { marginBottom: 24 },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  logoEmoji: { fontSize: 48, color: '#fff' },
  textContainer: { alignItems: 'center', marginBottom: 8 },
  appName: { fontSize: 44, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  devanagari: { fontSize: 22, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  taglineContainer: { marginTop: 8 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.75)', fontStyle: 'italic' },
  dots: { position: 'absolute', bottom: 60, flexDirection: 'row', gap: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { width: 20, backgroundColor: '#fff' },
});
