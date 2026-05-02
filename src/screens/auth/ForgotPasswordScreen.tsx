import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { forgotPasswordSchema, ForgotPasswordFormData } from '../../utils/validators';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export const ForgotPasswordScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { sendPasswordReset, isLoading } = useAuthStore();
  const [success, setSuccess] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await sendPasswordReset(data.email);
      setSuccess(true);
    } catch { }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Animated.View entering={FadeInDown.springify()} style={{ flex: 1, justifyContent: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 32 }}>
          <Text style={{ color: colors.primary, fontSize: 15, fontWeight: '600' }}>← Back</Text>
        </TouchableOpacity>

        <Text style={[styles.emoji]}>🔐</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Reset Password</Text>

        {success ? (
          <View style={{ alignItems: 'center', gap: 16 }}>
            <Text style={{ fontSize: 56, textAlign: 'center' }}>📧</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Email Sent!</Text>
            <Text style={{ color: colors.textSecondary, textAlign: 'center', lineHeight: 22, fontSize: 15 }}>
              We've sent password reset instructions to your email. Check your inbox and follow the link.
            </Text>
            <Button title="Back to Login" onPress={() => navigation.navigate('Login')} fullWidth style={{ marginTop: 16 }} />
          </View>
        ) : (
          <>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Enter your email address and we'll send you a link to reset your password.
            </Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Email Address"
                  placeholder="you@example.com"
                  value={value}
                  onChangeText={onChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon="email-outline"
                  error={errors.email?.message}
                  containerStyle={{ marginBottom: 24 }}
                />
              )}
            />
            <Button
              title="Send Reset Email"
              onPress={handleSubmit(onSubmit)}
              isLoading={isLoading}
              fullWidth
              size="lg"
            />
          </>
        )}
      </Animated.View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  emoji: { fontSize: 52, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 14, lineHeight: 22, marginBottom: 24 },
});
