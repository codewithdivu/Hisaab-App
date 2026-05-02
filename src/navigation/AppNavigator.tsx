import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme';
import { useAuthStore } from '../store/authStore';
import { LoadingSpinner } from '../components/common/CommonComponents';

// Auth Screens
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { SignupScreen } from '../screens/auth/SignupScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';

// Main
import { MainTabNavigator } from './MainTabNavigator';

// Feature Screens
import { AddExpenseScreen } from '../screens/expense/AddExpenseScreen';
import { EditExpenseScreen } from '../screens/expense/EditExpenseScreen';
import { ExpenseDetailScreen } from '../screens/expense/ExpenseDetailScreen';
import { FamilyScreen } from '../screens/family/FamilyScreen';
import { InviteMemberScreen } from '../screens/family/InviteMemberScreen';
import { MemberDetailScreen } from '../screens/family/MemberDetailScreen';
import { LoanTrackerScreen } from '../screens/loan/LoanTrackerScreen';
import { AddLoanScreen } from '../screens/loan/AddLoanScreen';
import { LoanDetailScreen } from '../screens/loan/LoanDetailScreen';
import { AIInsightsScreen } from '../screens/ai/AIInsightsScreen';
import { AIChatScreen } from '../screens/ai/AIChatScreen';
import { PremiumScreen } from '../screens/premium/PremiumScreen';

const Stack = createNativeStackNavigator();

export const AppNavigator: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { user, isInitialized } = useAuthStore();

  // Show spinner until Firebase auth state is known
  if (!isInitialized) {
    return <LoadingSpinner fullScreen message="Loading..." />;
  }

  return (
    <NavigationContainer
      theme={{
        dark: isDark,
        colors: {
          primary: colors.primary,
          background: colors.background,
          card: colors.surface,
          text: colors.textPrimary,
          border: colors.border,
          notification: colors.danger,
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {user ? (
          // ── Authenticated ──
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="AddExpense"
              component={AddExpenseScreen}
              options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
            />
            <Stack.Screen name="EditExpense" component={EditExpenseScreen} />
            <Stack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} />
            <Stack.Screen name="Family" component={FamilyScreen} />
            <Stack.Screen name="InviteMember" component={InviteMemberScreen} />
            <Stack.Screen name="MemberDetail" component={MemberDetailScreen} />
            <Stack.Screen name="LoanTracker" component={LoanTrackerScreen} />
            <Stack.Screen name="AddLoan" component={AddLoanScreen} />
            <Stack.Screen name="LoanDetail" component={LoanDetailScreen} />
            <Stack.Screen name="AIInsights" component={AIInsightsScreen} />
            <Stack.Screen
              name="AIChat"
              component={AIChatScreen}
              options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
            />
            <Stack.Screen
              name="Premium"
              component={PremiumScreen}
              options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
            />
          </>
        ) : (
          // ── Unauthenticated ──
          <>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
