# Hisaab — गृहस्थ का हिसाब 💰

> **Ghar ka hisaab, ab phone pe**  
> A premium AI-powered family expense tracker built with React Native (Expo)

---

## 🚀 Features

| Feature | Free | Premium |
|---|---|---|
| Expense tracking | 50/month | Unlimited |
| Family members | 2 | 10 |
| AI Insights | 3/month | Unlimited |
| Budget categories | 5 | All |
| SMS auto-import | ❌ | ✅ |
| AI Chat | ❌ | ✅ |
| Reports | Basic | Advanced |
| CSV/PDF Export | ❌ | ✅ |

---

## 📁 Project Structure

```
hisaab/
├── App.tsx                        # Root entry point
├── app.json                       # Expo config
├── package.json
├── tsconfig.json
├── src/
│   ├── api/
│   │   ├── firebase.ts            # Firebase auth, Firestore, Storage
│   │   ├── claude.ts              # Claude AI (insights + chat)
│   │   └── revenuecat.ts          # In-app subscriptions
│   ├── components/
│   │   ├── common/                # Button, Card, Input, Badge, Avatar, etc.
│   │   ├── expense/               # ExpenseCard, CategoryIcon
│   │   └── ai/                    # AIInsightCard
│   ├── navigation/
│   │   ├── AppNavigator.tsx       # Root stack navigator
│   │   ├── MainTabNavigator.tsx   # Bottom tabs
│   │   └── types.ts               # Navigation type definitions
│   ├── screens/
│   │   ├── auth/                  # Splash, Onboarding, Login, Signup, ForgotPassword
│   │   ├── main/                  # Dashboard, Expenses, Budget, Reports, Profile
│   │   ├── expense/               # AddExpense, EditExpense, ExpenseDetail
│   │   ├── family/                # Family, InviteMember, MemberDetail
│   │   ├── loan/                  # LoanTracker, AddLoan, LoanDetail
│   │   ├── ai/                    # AIInsights, AIChat
│   │   └── premium/               # Premium (paywall)
│   ├── store/                     # Zustand stores
│   │   ├── authStore.ts
│   │   ├── expenseStore.ts
│   │   ├── budgetStore.ts
│   │   ├── familyStore.ts
│   │   ├── loanStore.ts
│   │   └── settingsStore.ts
│   ├── theme/                     # Colors, Typography, Spacing + ThemeProvider
│   ├── types/                     # TypeScript interfaces
│   └── utils/                     # currency, date, categories, smsParser, validators
```

---

## ⚙️ Setup & Installation

### 1. Clone & Install

```bash
git clone <your-repo>
cd hisaab
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project → Enable **Authentication** (Email/Password + Google)
3. Enable **Firestore Database** (start in test mode)
4. Enable **Storage**
5. Download `google-services.json` → place in project root
6. Copy `.env.example` → `.env` and fill in your Firebase config values

### 3. Claude AI Setup

1. Get your API key from [console.anthropic.com](https://console.anthropic.com)
2. Add to `.env`:
   ```
   EXPO_PUBLIC_CLAUDE_API_KEY=sk-ant-...
   ```

### 4. RevenueCat Setup (Optional for subscriptions)

1. Sign up at [revenuecat.com](https://www.revenuecat.com)
2. Create products in App Store Connect / Google Play Console
3. Add API keys to `.env`

### 5. Run the App

```bash
# Start Expo dev server
npm start

# iOS Simulator
npm run ios

# Android Emulator
npm run android
```

---

## 🔥 Firestore Data Structure

```
users/{uid}
  ├── displayName, email, phone
  ├── monthlyIncome (paise)
  ├── isPremium, familyId, familyRole

expenses/{expenseId}
  ├── userId, amount (paise), category
  ├── description, date, paymentMethod
  ├── isAutoImported, upiRef, tags

budgets/{userId_YYYY-MM}
  ├── totalBudget, categoryBudgets (paise)
  ├── totalSpent, categorySpent

families/{familyId}
  ├── name, ownerId, members[], inviteCode

loans/{loanId}
  ├── borrowerId, lenderId, amount, remainingAmount
  ├── payments[], status, dueDate

ai_insights/{userId}
  ├── insights[], lastGenerated
```

---

## 💰 Monetary Values

All amounts are stored as **integers in paise** (₹1 = 100 paise) to avoid floating point errors.

```typescript
import { rupeesToPaise, paiseToRupees, formatINR } from './src/utils/currency';

rupeesToPaise(99.50)  // → 9950
formatINR(9950)       // → "₹100"
formatCompact(100000) // → "₹1K"
```

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Framework | React Native + Expo ~51 |
| Language | TypeScript (strict) |
| Navigation | React Navigation v6 |
| State | Zustand + MMKV |
| Backend | Firebase (Auth + Firestore + Storage) |
| AI | Anthropic Claude Sonnet |
| Payments | RevenueCat |
| Animations | Reanimated 3 + Lottie |
| Forms | React Hook Form + Zod |
| Charts | Victory Native |

---

## 📱 Supported Platforms

- ✅ Android 8.0+ (API 26+)
- ✅ iOS 14+

---

## 🧪 Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

---

## 📝 License

MIT — Build and ship freely.
