import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { signupSchema, SignupFormData } from '../../utils/validators';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { rupeesToPaise } from '../../utils/currency';

export const SignupScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { signUp, isLoading, error, clearError } = useAuthStore();

  const { control, handleSubmit, formState: { errors } } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { acceptTerms: false },
  });

  const onSubmit = async (data: SignupFormData) => {
    try {
      const income = data.monthlyIncome ? parseFloat(data.monthlyIncome) : undefined;
      await signUp(data.email, data.password, data.displayName, income);
    } catch { }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: 48 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.springify()}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 24 }}>
            <Text style={{ color: colors.primary, fontSize: 15, fontWeight: '600' }}>← Back</Text>
          </TouchableOpacity>

          <Text style={[styles.title, { color: colors.textPrimary }]}>Create Account</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Join thousands of Indian families managing finances smarter.
          </Text>

          {error && (
            <View style={[styles.errorBox, { backgroundColor: colors.dangerLight, borderColor: colors.danger }]}>
              <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text>
            </View>
          )}

          <View style={{ gap: 12, marginTop: 16 }}>
            <Controller
              control={control}
              name="displayName"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Full Name"
                  placeholder="Rahul Sharma"
                  value={value}
                  onChangeText={onChange}
                  leftIcon="account-outline"
                  error={errors.displayName?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Email"
                  placeholder="rahul@example.com"
                  value={value}
                  onChangeText={t => { onChange(t); clearError(); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon="email-outline"
                  error={errors.email?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Phone (optional)"
                  placeholder="+91 98765 43210"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="phone-pad"
                  leftIcon="phone-outline"
                  error={errors.phone?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="monthlyIncome"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Monthly Income (optional)"
                  placeholder="e.g. 50000"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="numeric"
                  leftIcon="currency-inr"
                  hint="Helps AI give better savings insights"
                  error={errors.monthlyIncome?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Password"
                  placeholder="Min 8 characters"
                  value={value}
                  onChangeText={t => { onChange(t); clearError(); }}
                  isPassword
                  leftIcon="lock-outline"
                  error={errors.password?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Confirm Password"
                  placeholder="Repeat password"
                  value={value}
                  onChangeText={onChange}
                  isPassword
                  leftIcon="lock-check-outline"
                  error={errors.confirmPassword?.message}
                />
              )}
            />
          </View>

          <Controller
            control={control}
            name="acceptTerms"
            render={({ field: { onChange, value } }) => (
              <TouchableOpacity
                onPress={() => onChange(!value)}
                style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 10 }}
              >
                <View style={{
                  width: 22, height: 22, borderRadius: 6,
                  backgroundColor: value ? colors.primary : 'transparent',
                  borderWidth: 2, borderColor: value ? colors.primary : colors.border,
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  {value && <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>✓</Text>}
                </View>
                <Text style={{ flex: 1, color: colors.textSecondary, fontSize: 13 }}>
                  I agree to the{' '}
                  <Text style={{ color: colors.primary }}>Terms of Service</Text>
                  {' '}and{' '}
                  <Text style={{ color: colors.primary }}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>
            )}
          />
          {errors.acceptTerms && (
            <Text style={{ color: colors.danger, fontSize: 12, marginTop: 4 }}>{errors.acceptTerms.message}</Text>
          )}

          <Button
            title="Create Account"
            onPress={handleSubmit(onSubmit)}
            isLoading={isLoading}
            fullWidth
            size="lg"
            style={{ marginTop: 24 }}
          />

          <View style={styles.footer}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '700' }}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 14, lineHeight: 22, marginBottom: 8 },
  errorBox: { padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
});
