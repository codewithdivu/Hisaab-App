import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getReactNativePersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  QueryDocumentSnapshot,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { User } from '../types/user';
import { Expense } from '../types/expense';
import { Budget } from '../types/budget';
import { Loan } from '../types/loan';
import { Family, FamilyMember } from '../types/family';
import { AIInsight } from '../types/budget';

// ============ CONFIG — paste your Firebase values here ============
// OR set them in .env as EXPO_PUBLIC_FIREBASE_*
const firebaseConfig = {
  apiKey:            process.env.EXPO_PUBLIC_FIREBASE_API_KEY      || 'YOUR_API_KEY',
  authDomain:        process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN  || 'YOUR_AUTH_DOMAIN',
  projectId:         process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID   || 'YOUR_PROJECT_ID',
  storageBucket:     process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'YOUR_BUCKET',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_SENDER_ID',
  appId:             process.env.EXPO_PUBLIC_FIREBASE_APP_ID       || 'YOUR_APP_ID',
};

// Singleton — prevents duplicate app init on hot reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Auth with AsyncStorage persistence (fixes the warning)
export const auth = getApps().length === 1
  ? initializeAuth(app, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    })
  : (() => { try { return initializeAuth(app, { persistence: getReactNativePersistence(ReactNativeAsyncStorage) }); } catch { const { getAuth } = require('firebase/auth'); return getAuth(app); } })();

export const db   = getFirestore(app);
export const storage = getStorage(app);

// ============ HELPERS ============
function timestampToDate(ts: Timestamp | Date | undefined): Date {
  if (!ts) return new Date();
  if (ts instanceof Timestamp) return ts.toDate();
  return ts;
}

// ============ AUTH ============
export async function signInEmail(email: string, password: string): Promise<FirebaseUser> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signUpEmail(email: string, password: string, displayName: string): Promise<FirebaseUser> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export function onAuthChange(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

// ============ USERS ============
function userFromDoc(data: Record<string, unknown>, uid: string): User {
  return {
    uid,
    email: data.email as string,
    displayName: data.displayName as string,
    photoURL: data.photoURL as string | undefined,
    phone: data.phone as string | undefined,
    monthlyIncome: data.monthlyIncome as number | undefined,
    currency: 'INR',
    isPremium: (data.isPremium as boolean) || false,
    premiumExpiryDate: data.premiumExpiryDate ? timestampToDate(data.premiumExpiryDate as Timestamp) : undefined,
    familyId: data.familyId as string | undefined,
    familyRole: (data.familyRole as 'owner' | 'member') || 'owner',
    createdAt: timestampToDate(data.createdAt as Timestamp),
    updatedAt: timestampToDate(data.updatedAt as Timestamp),
  };
}

export async function createUserProfile(uid: string, data: Partial<User>): Promise<void> {
  await setDoc(doc(db, 'users', uid), {
    ...data, uid, currency: 'INR', isPremium: false, familyRole: 'owner',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return userFromDoc(snap.data() as Record<string, unknown>, uid);
}

export async function updateUserProfile(uid: string, data: Partial<User>): Promise<void> {
  await updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() });
}

// ============ EXPENSES ============
function expenseFromDoc(data: Record<string, unknown>, id: string): Expense {
  return {
    id, userId: data.userId as string, familyId: data.familyId as string | undefined,
    amount: data.amount as number, category: data.category as Expense['category'],
    subcategory: data.subcategory as string | undefined, description: data.description as string,
    date: timestampToDate(data.date as Timestamp), paymentMethod: data.paymentMethod as Expense['paymentMethod'],
    upiRef: data.upiRef as string | undefined, isAutoImported: (data.isAutoImported as boolean) || false,
    receiptURL: data.receiptURL as string | undefined, notes: data.notes as string | undefined,
    tags: (data.tags as string[]) || [], createdAt: timestampToDate(data.createdAt as Timestamp),
    updatedAt: timestampToDate(data.updatedAt as Timestamp),
  };
}

export async function addExpense(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const ref = doc(collection(db, 'expenses'));
  await setDoc(ref, { ...expense, date: Timestamp.fromDate(expense.date), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return ref.id;
}

export async function updateExpense(id: string, data: Partial<Expense>): Promise<void> {
  const u: Record<string, unknown> = { ...data, updatedAt: serverTimestamp() };
  if (data.date) u.date = Timestamp.fromDate(data.date);
  await updateDoc(doc(db, 'expenses', id), u);
}

export async function deleteExpense(id: string): Promise<void> {
  await deleteDoc(doc(db, 'expenses', id));
}

export async function getExpensesForMonth(userId: string, month: string): Promise<Expense[]> {
  const [year, mon] = month.split('-').map(Number);
  const start = new Date(year, mon - 1, 1);
  const end   = new Date(year, mon, 0, 23, 59, 59);
  const q = query(
    collection(db, 'expenses'),
    where('userId', '==', userId),
    where('date', '>=', Timestamp.fromDate(start)),
    where('date', '<=', Timestamp.fromDate(end)),
    orderBy('date', 'desc'),
    limit(500),
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => expenseFromDoc(d.data() as Record<string, unknown>, d.id));
}

// ============ BUDGETS ============
export async function getBudget(userId: string, month: string): Promise<Budget | null> {
  const snap = await getDoc(doc(db, 'budgets', `${userId}_${month}`));
  if (!snap.exists()) return null;
  return snap.data() as Budget;
}

export async function saveBudget(userId: string, month: string, budget: Partial<Budget>): Promise<void> {
  await setDoc(doc(db, 'budgets', `${userId}_${month}`), { ...budget, id: `${userId}_${month}`, userId, month }, { merge: true });
}

// ============ LOANS ============
function loanFromDoc(data: Record<string, unknown>, id: string): Loan {
  const payments = ((data.payments as Array<Record<string, unknown>>) || []).map(p => ({
    id: p.id as string, amount: p.amount as number,
    date: timestampToDate(p.date as Timestamp), note: p.note as string | undefined,
  }));
  return {
    id, familyId: data.familyId as string | undefined, createdBy: data.createdBy as string,
    borrowerId: data.borrowerId as string, lenderId: data.lenderId as string,
    borrowerName: data.borrowerName as string, lenderName: data.lenderName as string,
    amount: data.amount as number, remainingAmount: data.remainingAmount as number,
    description: data.description as string,
    dueDate: data.dueDate ? timestampToDate(data.dueDate as Timestamp) : undefined,
    status: data.status as Loan['status'], payments,
    createdAt: timestampToDate(data.createdAt as Timestamp),
  };
}

export async function getLoans(userId: string): Promise<Loan[]> {
  const q = query(collection(db, 'loans'), where('createdBy', '==', userId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => loanFromDoc(d.data() as Record<string, unknown>, d.id));
}

export async function addLoan(loan: Omit<Loan, 'id'>): Promise<string> {
  const ref = doc(collection(db, 'loans'));
  await setDoc(ref, {
    ...loan, createdAt: serverTimestamp(),
    dueDate: loan.dueDate ? Timestamp.fromDate(loan.dueDate) : null,
    payments: loan.payments.map(p => ({ ...p, date: Timestamp.fromDate(p.date) })),
  });
  return ref.id;
}

export async function updateLoan(id: string, data: Partial<Loan>): Promise<void> {
  const u: Record<string, unknown> = { ...data };
  if (data.dueDate) u.dueDate = Timestamp.fromDate(data.dueDate);
  if (data.payments) u.payments = data.payments.map(p => ({ ...p, date: Timestamp.fromDate(p.date) }));
  await updateDoc(doc(db, 'loans', id), u);
}

export async function deleteLoan(id: string): Promise<void> {
  await deleteDoc(doc(db, 'loans', id));
}

// ============ FAMILY ============
export async function createFamily(family: Omit<Family, 'id'>): Promise<string> {
  const ref = doc(collection(db, 'families'));
  await setDoc(ref, { ...family, createdAt: serverTimestamp() });
  return ref.id;
}

export async function getFamily(familyId: string): Promise<Family | null> {
  const snap = await getDoc(doc(db, 'families', familyId));
  if (!snap.exists()) return null;
  const d = snap.data() as Record<string, unknown>;
  return { id: snap.id, name: d.name as string, ownerId: d.ownerId as string, members: d.members as FamilyMember[], inviteCode: d.inviteCode as string, monthlyBudget: d.monthlyBudget as number | undefined, createdAt: timestampToDate(d.createdAt as Timestamp) };
}

export async function getFamilyByInviteCode(code: string): Promise<Family | null> {
  const q = query(collection(db, 'families'), where('inviteCode', '==', code), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return getFamily(snap.docs[0].id);
}

export async function updateFamily(id: string, data: Partial<Family>): Promise<void> {
  await updateDoc(doc(db, 'families', id), data as Record<string, unknown>);
}

// ============ AI INSIGHTS ============
export async function saveAIInsights(userId: string, insights: AIInsight[]): Promise<void> {
  await setDoc(doc(db, 'ai_insights', userId), { insights, lastGenerated: serverTimestamp() });
}

export async function getAIInsights(userId: string): Promise<{ insights: AIInsight[]; lastGenerated: Date } | null> {
  const snap = await getDoc(doc(db, 'ai_insights', userId));
  if (!snap.exists()) return null;
  const d = snap.data() as Record<string, unknown>;
  return { insights: (d.insights as AIInsight[]) || [], lastGenerated: timestampToDate(d.lastGenerated as Timestamp) };
}

// ============ STORAGE ============
export async function uploadReceipt(userId: string, uri: string, expenseId: string): Promise<string> {
  const blob = await (await fetch(uri)).blob();
  const r = ref(storage, `receipts/${userId}/${expenseId}.jpg`);
  await uploadBytes(r, blob);
  return getDownloadURL(r);
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}
