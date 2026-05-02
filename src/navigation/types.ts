import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RouteProp } from '@react-navigation/native';
import { Expense } from '../types/expense';
import { Loan } from '../types/loan';
import { FamilyMember } from '../types/family';

export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Expenses: undefined;
  Budget: undefined;
  Reports: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  AddExpense: { category?: Expense['category']; prefillAmount?: number } | undefined;
  EditExpense: { expense: Expense };
  ExpenseDetail: { expense: Expense };
  Family: undefined;
  InviteMember: undefined;
  MemberDetail: { member: FamilyMember };
  LoanTracker: undefined;
  AddLoan: undefined;
  LoanDetail: { loan: Loan };
  AIInsights: undefined;
  AIChat: { initialMessage?: string };
  Premium: undefined;
};

export type AuthNavigationProp = NativeStackNavigationProp<AuthStackParamList>;
export type MainTabNavigationProp = BottomTabNavigationProp<MainTabParamList>;
export type RootNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export type EditExpenseRouteProp = RouteProp<RootStackParamList, 'EditExpense'>;
export type ExpenseDetailRouteProp = RouteProp<RootStackParamList, 'ExpenseDetail'>;
export type MemberDetailRouteProp = RouteProp<RootStackParamList, 'MemberDetail'>;
export type LoanDetailRouteProp = RouteProp<RootStackParamList, 'LoanDetail'>;
export type AIChatRouteProp = RouteProp<RootStackParamList, 'AIChat'>;
export type AddExpenseRouteProp = RouteProp<RootStackParamList, 'AddExpense'>;
